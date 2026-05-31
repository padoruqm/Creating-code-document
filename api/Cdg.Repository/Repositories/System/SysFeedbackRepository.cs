using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface ISysFeedbackRepository : IAsyncRepository<SysFeedback>
    {
    }

    public class SysFeedbackRepository : RepositoryBase<SysFeedback>, ISysFeedbackRepository
    {
        public SysFeedbackRepository(CdgContext dbContext) : base(dbContext)
        {
        }
    }
}
