using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface ISysOperationRepository : IAsyncRepository<SysOperation>
    {
    }
    public class SysOperationRepository : RepositoryBase<SysOperation>, ISysOperationRepository
    {
        public SysOperationRepository(CdgContext dbContext) : base(dbContext)
        {
        }

    }
}
