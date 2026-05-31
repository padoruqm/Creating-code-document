using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface IActionLogRepository : IAsyncRepository<ActionLog>
    {
    }
    public class ActionLogRepository : RepositoryBase<ActionLog>, IActionLogRepository
    {
        public ActionLogRepository(CdgContext dbContext) : base(dbContext)
        {
        }

    }
}
