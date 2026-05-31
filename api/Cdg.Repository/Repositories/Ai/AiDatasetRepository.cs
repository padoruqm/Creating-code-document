using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface IAiDatasetRepository : IAsyncRepository<AiDataset>
    {
    }
    public class AiDatasetRepository : RepositoryBase<AiDataset>, IAiDatasetRepository
    {
        public AiDatasetRepository(CdgContext dbContext) : base(dbContext)
        {
        }

    }
}
