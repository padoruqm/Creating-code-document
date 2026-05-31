using System;

namespace Cdg.Core
{
    public interface IUnitOfWork : IDisposable
    {
        Task SaveChangesAsync(CancellationToken cancellationToken = default);

        // Dùng khi cần atomic nhiều bảng (vd: tạo order + items cùng lúc)
        Task SaveChangesWithTransactionAsync(CancellationToken cancellationToken = default);

        Task LogErrorAsync(string action, Exception ex, CancellationToken cancellationToken = default);
    }
}
