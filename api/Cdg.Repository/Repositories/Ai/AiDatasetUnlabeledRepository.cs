using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface IAiDatasetUnlabeledRepository : IAsyncRepository<AiDatasetUnlabeled>
    {
    }
    public class AiDatasetUnlabeledRepository : RepositoryBase<AiDatasetUnlabeled>, IAiDatasetUnlabeledRepository
    {
        public AiDatasetUnlabeledRepository(CdgContext dbContext) : base(dbContext)
        {
        }

    }
}
