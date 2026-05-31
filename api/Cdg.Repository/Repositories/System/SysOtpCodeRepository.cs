using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface ISysOtpCodeRepository : IAsyncRepository<SysOtpCode>
    {
    }

    public class SysOtpCodeRepository : RepositoryBase<SysOtpCode>, ISysOtpCodeRepository
    {
        public SysOtpCodeRepository(CdgContext dbContext) : base(dbContext)
        {
        }
    }
}
