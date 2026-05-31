using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface ISysFunctionRepository : IAsyncRepository<SysFunction>
    {
    }
    public class SysFunctionRepository : RepositoryBase<SysFunction>, ISysFunctionRepository
    {
        public SysFunctionRepository(CdgContext dbContext) : base(dbContext)
        {
        }

    }
}
