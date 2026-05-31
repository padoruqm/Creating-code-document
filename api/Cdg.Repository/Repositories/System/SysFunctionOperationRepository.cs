using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface ISysFunctionOperationRepository : IAsyncRepository<SysFunctionOperation>
    {
    }
    public class SysFunctionOperationRepository : RepositoryBase<SysFunctionOperation>, ISysFunctionOperationRepository
    {
        public SysFunctionOperationRepository(CdgContext dbContext) : base(dbContext)
        {
        }

    }
}
