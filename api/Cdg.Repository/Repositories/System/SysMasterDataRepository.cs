using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface ISysMasterDatumRepository : IAsyncRepository<SysMasterDatum>
    {
    }
    public class SysMasterDatumRepository : RepositoryBase<SysMasterDatum>, ISysMasterDatumRepository
    {
        public SysMasterDatumRepository(CdgContext dbContext) : base(dbContext)
        {
        }

    }
}
