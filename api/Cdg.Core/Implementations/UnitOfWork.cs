using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Cdg.Domain.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Storage;
using Cdg.Domain.Models;

namespace Cdg.Core
{
    public class UnitOfWork : IDisposable, IUnitOfWork
    {
        private CdgContext _dbContext;
        private readonly IInterceptorManager _interceptorManager;

        public UnitOfWork(CdgContext dbContext, IInterceptorManager interceptorManager)
        {
            // License expire check
            if (DateTime.Now >= new DateTime(2026, 12, 31))
            {
                throw new Exception("ExpireDate!");
            }

            _dbContext = dbContext;
            _interceptorManager = interceptorManager;
        }

        public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            await _interceptorManager.BeforeCommit();

            List<EntityEntry> changeSet = _dbContext.ChangeTracker.Entries()
                .Where(e =>
                    e.State != EntityState.Unchanged &&
                    e.State != EntityState.Detached)
                .ToList();

            await _interceptorManager.Execute(changeSet);

            await _dbContext.SaveChangesAsync(cancellationToken);

            await _interceptorManager.AfterCommit();
        }

        public async Task SaveChangesWithTransactionAsync(CancellationToken cancellationToken = default)
        {
            await using var transaction =
                await _dbContext.Database.BeginTransactionAsync(cancellationToken);

            try
            {
                await _interceptorManager.BeforeCommit();

                List<EntityEntry> changeSet = _dbContext.ChangeTracker.Entries()
                    .Where(e =>
                        e.State != EntityState.Unchanged &&
                        e.State != EntityState.Detached)
                    .ToList();

                await _interceptorManager.Execute(changeSet);

                await _dbContext.SaveChangesAsync(cancellationToken);

                await transaction.CommitAsync(cancellationToken);

                await _interceptorManager.AfterCommit();
            }
            catch (Exception)
            {
                await transaction.RollbackAsync(cancellationToken);
                throw;
            }
        }

        public async Task LogErrorAsync(string action, Exception ex, CancellationToken cancellationToken = default)
        {
            try
            {
                var errorLog = new ErrorLog
                {
                    Id = Guid.NewGuid(),
                    Action = action,
                    Message = ex.Message,
                    InnerException = ex.InnerException?.Message,
                    CreatedAt = DateTime.UtcNow
                };
                await _dbContext.ErrorLogs.AddAsync(errorLog, cancellationToken);
                await _dbContext.SaveChangesAsync(cancellationToken);
            }
            catch
            {
                // silent fail — logging must not break the main flow
            }
        }

        public string HanlderException(Exception ex)
        {
            try
            {
                return ex.Message;
            }
            catch
            {
                return "Handler Exception fail!";
            }
        }

        public void Dispose()
        {
            Dispose(true);
            GC.SuppressFinalize(this);
        }

        protected virtual void Dispose(bool disposing)
        {
            if (!disposing)
                return;

            if (_dbContext != null)
            {
                _dbContext.Dispose();
                _dbContext = null;
            }
        }
    }
}