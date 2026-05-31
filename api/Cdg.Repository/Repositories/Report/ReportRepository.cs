using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Cdg.Repository
{
    public interface IReportRepository : IAsyncRepository<Report>
    {
        Task<(int TotalSessions, int NewSessions, int GuestSessions, int LoggedInSessions,
              int TotalMessages, int TotalFiles,
              int TotalUsers, int NewUsers,
              int TotalContacts, int TotalDatasets)>
            GetSynthesizeStatsAsync(DateTime from, DateTime to, CancellationToken cancellationToken = default);
    }

    public class ReportRepository : RepositoryBase<Report>, IReportRepository
    {
        public ReportRepository(CdgContext dbContext) : base(dbContext) { }

        public async Task<(int TotalSessions, int NewSessions, int GuestSessions, int LoggedInSessions,
                           int TotalMessages, int TotalFiles,
                           int TotalUsers, int NewUsers,
                           int TotalContacts, int TotalDatasets)>
            GetSynthesizeStatsAsync(DateTime from, DateTime to, CancellationToken cancellationToken = default)
        {
            var sessionStats = await _dbContext.AiChatSessions
                .GroupBy(_ => 1)
                .Select(g => new
                {
                    TotalAll      = g.Count(),
                    NewInPeriod   = g.Count(s => s.CreatedAt >= from && s.CreatedAt <= to),
                    GuestInPeriod = g.Count(s => s.UserId == null && s.CreatedAt >= from && s.CreatedAt <= to),
                })
                .FirstOrDefaultAsync(cancellationToken);

            var messageStats = await _dbContext.AiChatMessages
                .Where(m => m.CreatedAt >= from && m.CreatedAt <= to)
                .GroupBy(_ => 1)
                .Select(g => new { Total = g.Count(), Files = g.Count(m => m.FileName != null) })
                .FirstOrDefaultAsync(cancellationToken);

            var userStats = await _dbContext.SysUsers
                .GroupBy(_ => 1)
                .Select(g => new
                {
                    TotalAll    = g.Count(),
                    NewInPeriod = g.Count(u => u.CreatedAt >= from && u.CreatedAt <= to),
                })
                .FirstOrDefaultAsync(cancellationToken);

            var totalContacts = await _dbContext.SysContacts.CountAsync(c => c.CreatedAt >= from && c.CreatedAt <= to, cancellationToken);
            var totalDatasets = await _dbContext.AiDatasets.CountAsync(cancellationToken);

            var newSessions   = sessionStats?.NewInPeriod   ?? 0;
            var guestSessions = sessionStats?.GuestInPeriod ?? 0;

            return (
                TotalSessions:    sessionStats?.TotalAll  ?? 0,
                NewSessions:      newSessions,
                GuestSessions:    guestSessions,
                LoggedInSessions: newSessions - guestSessions,
                TotalMessages:    messageStats?.Total ?? 0,
                TotalFiles:       messageStats?.Files ?? 0,
                TotalUsers:       userStats?.TotalAll    ?? 0,
                NewUsers:         userStats?.NewInPeriod ?? 0,
                TotalContacts:    totalContacts,
                TotalDatasets:    totalDatasets
            );
        }
    }

    public interface IReportDetailRepository : IAsyncRepository<ReportDetail> { }
    public class ReportDetailRepository : RepositoryBase<ReportDetail>, IReportDetailRepository
    {
        public ReportDetailRepository(CdgContext dbContext) : base(dbContext) { }
    }
}
