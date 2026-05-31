using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface ISysMenuRepository : IAsyncRepository<SysMenu>
    {
    }
    public class SysMenuRepository : RepositoryBase<SysMenu>, ISysMenuRepository
    {
        public SysMenuRepository(CdgContext dbContext) : base(dbContext)
        {
        }

    }
}
