using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface ISysPermissionRepository : IAsyncRepository<SysPermission>
    {
    }
    public class SysPermissionRepository : RepositoryBase<SysPermission>, ISysPermissionRepository
    {
        public SysPermissionRepository(CdgContext dbContext) : base(dbContext)
        {
        }

    }
}
