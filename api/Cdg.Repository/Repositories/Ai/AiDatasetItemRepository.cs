using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface IAiDatasetItemRepository : IAsyncRepository<AiDatasetItem>
    {
    }
    public class AiDatasetItemRepository : RepositoryBase<AiDatasetItem>, IAiDatasetItemRepository
    {
        public AiDatasetItemRepository(CdgContext dbContext) : base(dbContext)
        {
        }

    }
}
