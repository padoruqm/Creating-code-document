using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface ISysContactRepository : IAsyncRepository<SysContact>
    {
    }
    public class SysContactRepository : RepositoryBase<SysContact>, ISysContactRepository
    {
        public SysContactRepository(CdgContext dbContext) : base(dbContext)
        {
        }
    }
}
