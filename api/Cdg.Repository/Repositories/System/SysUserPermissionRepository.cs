using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface ISysUserPermissionRepository : IAsyncRepository<SysUserPermission>
    {
    }
    public class SysUserPermissionRepository : RepositoryBase<SysUserPermission>, ISysUserPermissionRepository
    {
        public SysUserPermissionRepository(CdgContext dbContext) : base(dbContext)
        {
        }

    }
}
