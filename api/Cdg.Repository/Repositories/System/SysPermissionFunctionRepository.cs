using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface ISysPermissionFunctionRepository : IAsyncRepository<SysPermissionFunction>
    {
    }
    public class SysPermissionFunctionRepository : RepositoryBase<SysPermissionFunction>, ISysPermissionFunctionRepository
    {
        public SysPermissionFunctionRepository(CdgContext dbContext) : base(dbContext)
        {
        }

    }
}
