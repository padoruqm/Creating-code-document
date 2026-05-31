using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface ISysRoleMenuRepository : IAsyncRepository<SysRoleMenu>
    {
    }
    public class SysRoleMenuRepository : RepositoryBase<SysRoleMenu>, ISysRoleMenuRepository
    {
        public SysRoleMenuRepository(CdgContext dbContext) : base(dbContext)
        {
        }

    }
}
