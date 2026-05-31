using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface ISysNewRepository : IAsyncRepository<SysNew>
    {
    }
    public class SysNewRepository : RepositoryBase<SysNew>, ISysNewRepository
    {
        public SysNewRepository(CdgContext dbContext) : base(dbContext)
        {
        }
    }
}
