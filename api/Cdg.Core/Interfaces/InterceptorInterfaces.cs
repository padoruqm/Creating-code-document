using System.Threading.Tasks;

namespace Cdg.Core
{
    public interface IOnAdd<T>
    {
        Task OnAdd(T entity);
    }

    public interface IOnUpdate<T>
    {
        Task OnUpdate(T entity);
    }

    public interface IOnDelete<T>
    {
        Task OnDelete(T entity);
    }

    public interface IOnBeforeCommit
    {
        Task OnBeforeCommit();
    }

    public interface IOnAfterCommit
    {
        Task OnAfterCommit();
    }
}