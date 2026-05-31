using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface IErrorLogRepository : IAsyncRepository<ErrorLog>
    {
    }
    public class ErrorLogRepository : RepositoryBase<ErrorLog>, IErrorLogRepository
    {
        public ErrorLogRepository(CdgContext dbContext) : base(dbContext)
        {
        }

    }
}
