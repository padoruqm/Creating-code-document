using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Threading.Tasks;
using Cdg.Domain.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Query;

namespace Cdg.Core
{
    public class RepositoryBase<T> : IAsyncRepository<T> where T : class
    {
        protected readonly CdgContext _dbContext;

        public RepositoryBase(CdgContext dbContext)
        {
            _dbContext = dbContext ?? throw new ArgumentNullException(nameof(dbContext));

            _dbContext.ChangeTracker.LazyLoadingEnabled = false;
            _dbContext.ChangeTracker.AutoDetectChangesEnabled = false;
        }

        // GET LIST

        public async Task<IReadOnlyList<T>> GetAsync(
            Expression<Func<T, bool>>? predicate,
            Func<IQueryable<T>, IOrderedQueryable<object>>? orderBy,
            Func<IQueryable<T>, IIncludableQueryable<T, object>>? include,
            int? skip = 0,
            int? take = int.MaxValue,
            bool disableTracking = true)
        {
            IQueryable<T> query = _dbContext.Set<T>();

            if (disableTracking)
                query = query.AsNoTracking();

            if (include != null)
                query = include(query);

            if (predicate != null)
                query = query.Where(predicate);

            if (orderBy != null)
                query = (IQueryable<T>)orderBy(query);

            if (skip.HasValue)
                query = query.Skip(skip.Value);

            if (take.HasValue)
                query = query.Take(take.Value);

            return await query.ToListAsync();
        }

        // COUNT

        public async Task<int> CountAllAsync()
        {
            return await _dbContext.Set<T>().CountAsync();
        }

        public async Task<int> CountAsync(Expression<Func<T, bool>>? predicate)
        {
            if (predicate == null)
                return await _dbContext.Set<T>().CountAsync();

            return await _dbContext.Set<T>().CountAsync(predicate);
        }

        public async Task<int> GetCountAsync(
            Expression<Func<T, bool>>? predicate,
            Func<IQueryable<T>, IIncludableQueryable<T, object>>? include,
            bool disableTracking = true)
        {
            IQueryable<T> query = _dbContext.Set<T>();

            if (disableTracking)
                query = query.AsNoTracking();

            if (include != null)
                query = include(query);

            if (predicate != null)
                query = query.Where(predicate);

            return await query.CountAsync();
        }


        // GET BY ID

        public async Task<T?> GetByIdAsync(Guid entityId)
        {
            return await _dbContext.Set<T>().FindAsync(entityId);
        }

        public T? GetById<TKey>(TKey entityId)
        {
            return _dbContext.Set<T>().Find(entityId);
        }

        public async Task<T?> GetByIdAsync<TKey>(TKey entityId)
        {
            return await _dbContext.Set<T>().FindAsync(entityId);
        }


        // EXISTS

        public async Task<bool> ExistsAsync(Expression<Func<T, bool>>? predicate)
        {
            if (predicate == null)
                return await _dbContext.Set<T>().AnyAsync();

            return await _dbContext.Set<T>().AnyAsync(predicate);
        }


        // CRUD

        public virtual void Add(T entity)
        {
            _dbContext.Set<T>().Add(entity);
        }

        public virtual void AddRange(IEnumerable<T> entities)
        {
            _dbContext.Set<T>().AddRange(entities);
        }

        public void Update(T entity)
        {
            _dbContext.Entry(entity).State = EntityState.Modified;
        }

        public void UpdateRange(IEnumerable<T> entities)
        {
            foreach (var entity in entities)
            {
                _dbContext.Entry(entity).State = EntityState.Modified;
            }
        }

        public void Delete(T entity)
        {
            _dbContext.Entry(entity).State = EntityState.Deleted;
        }

        public void Delete(Guid entityId)
        {
            var entity = _dbContext.Find<T>(entityId);
            if (entity != null)
                _dbContext.Entry(entity).State = EntityState.Deleted;
        }

        public virtual void DeleteMany(IEnumerable<T> entities)
        {
            _dbContext.Set<T>().RemoveRange(entities);
        }


        // QUERY

        public IQueryable<T> Queryable(Expression<Func<T, bool>>? predicate)
        {
            if (predicate != null)
                return _dbContext.Set<T>().Where(predicate);

            return _dbContext.Set<T>();
        }

        public async Task<T?> GetByQuery(
            Expression<Func<T, bool>>? predicate,
            Func<IQueryable<T>, IIncludableQueryable<T, object>>? include = null)
        {
            IQueryable<T> query = _dbContext.Set<T>();

            if (predicate != null)
                query = query.Where(predicate);

            if (include != null)
                query = include(query);

            return await query.AsNoTracking().FirstOrDefaultAsync();
        }

        public async Task<List<T>> GetListByQuery(
            Expression<Func<T, bool>>? predicate,
            Func<IQueryable<T>, IIncludableQueryable<T, object>>? include = null,
            Func<IQueryable<T>, IOrderedQueryable<object>>? orderBy = null)
        {
            IQueryable<T> query = _dbContext.Set<T>();

            if (predicate != null)
                query = query.Where(predicate);

            if (include != null)
                query = include(query);

            if (orderBy != null)
                query = (IQueryable<T>)orderBy(query);

            return await query.AsNoTracking().ToListAsync();
        }

        public void DeleteByQuery(Expression<Func<T, bool>>? predicate)
        {
            IQueryable<T> query = _dbContext.Set<T>();

            if (predicate != null)
                query = query.Where(predicate);

            _dbContext.Set<T>().RemoveRange(query.AsNoTracking());
        }
    }
}