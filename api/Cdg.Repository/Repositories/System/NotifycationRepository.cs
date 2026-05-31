using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;

namespace Cdg.Repository
{
    public interface INotifycationRepository : IAsyncRepository<Notifycation>
    {
    }
    public class NotifycationRepository : RepositoryBase<Notifycation>, INotifycationRepository
    {
        public NotifycationRepository(CdgContext dbContext) : base(dbContext)
        {
        }

    }
}
