using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore.ChangeTracking;

namespace Cdg.Core
{
    public interface IInterceptorManager
    {
        Task Execute(IEnumerable<EntityEntry> changeSet);

        Task BeforeCommit();

        Task AfterCommit();
    }
}
