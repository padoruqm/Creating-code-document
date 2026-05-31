using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Cdg.Repository
{
    public interface IAiChatSessionRepository : IAsyncRepository<AiChatSession>
    {
        Task<List<(DateTime Date, int Count)>> GetSessionCountsPerDayAsync(DateTime from, CancellationToken ct = default);
        Task<List<(int DayOfWeek, int Count)>> GetFileCountsPerDayOfWeekAsync(CancellationToken ct = default);
        Task<List<(string Name, int Count)>> GetTopUsersBySessionCountAsync(int top, CancellationToken ct = default);
    }

    public class AiChatSessionRepository : RepositoryBase<AiChatSession>, IAiChatSessionRepository
    {
        public AiChatSessionRepository(CdgContext dbContext) : base(dbContext) { }

        public async Task<List<(DateTime Date, int Count)>> GetSessionCountsPerDayAsync(DateTime from, CancellationToken ct = default)
        {
            var rows = await _dbContext.AiChatSessions
                .Where(s => s.CreatedAt.Date >= from)
                .GroupBy(s => s.CreatedAt.Date)
                .Select(g => new { Date = g.Key, Count = g.Count() })
                .OrderBy(x => x.Date)
                .ToListAsync(ct);

            return rows.Select(x => (x.Date, x.Count)).ToList();
        }

        public async Task<List<(int DayOfWeek, int Count)>> GetFileCountsPerDayOfWeekAsync(CancellationToken ct = default)
        {
            var rows = await _dbContext.AiChatMessages
                .Where(m => m.FileName != null)
                .GroupBy(m => (int)m.CreatedAt.DayOfWeek)
                .Select(g => new { Dow = g.Key, Count = g.Count() })
                .ToListAsync(ct);

            return rows.Select(x => (x.Dow, x.Count)).ToList();
        }

        public async Task<List<(string Name, int Count)>> GetTopUsersBySessionCountAsync(int top, CancellationToken ct = default)
        {
            return await _dbContext.AiChatSessions
                .Where(s => s.UserId != null)
                .GroupBy(s => s.UserId)
                .Select(g => new { UserId = g.Key, Count = g.Count() })
                .OrderByDescending(x => x.Count)
                .Take(top)
                .Join(_dbContext.SysUsers,
                    s => s.UserId,
                    u => (Guid?)u.Id,
                    (s, u) => new { Name = u.FullName ?? u.UserName, s.Count })
                .Select(x => new { x.Name, x.Count })
                .ToListAsync(ct)
                .ContinueWith(t => t.Result.Select(x => (x.Name, x.Count)).ToList(), ct);
        }
    }

    public interface IAiChatMessageRepository : IAsyncRepository<AiChatMessage> { }
    public class AiChatMessageRepository : RepositoryBase<AiChatMessage>, IAiChatMessageRepository
    {
        public AiChatMessageRepository(CdgContext dbContext) : base(dbContext) { }
    }
}
