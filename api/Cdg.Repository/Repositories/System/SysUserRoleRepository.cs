using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface ISysUserRoleRepository : IAsyncRepository<SysUserRole>
    {
    }
    public class SysUserRoleRepository : RepositoryBase<SysUserRole>, ISysUserRoleRepository
    {
        public SysUserRoleRepository(CdgContext dbContext) : base(dbContext)
        {
        }

    }
}
