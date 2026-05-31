using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface ISysParamRepository : IAsyncRepository<SysParam>
    {
    }
    public class SysParamRepository : RepositoryBase<SysParam>, ISysParamRepository
    {
        public SysParamRepository(CdgContext dbContext) : base(dbContext)
        {
        }

    }
}
