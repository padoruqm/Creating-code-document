using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface ISysRoleRepository : IAsyncRepository<SysRole>
    {
    }
    public class SysRoleRepository : RepositoryBase<SysRole>, ISysRoleRepository
    {
        public SysRoleRepository(CdgContext dbContext) : base(dbContext)
        {
        }

    }
}
