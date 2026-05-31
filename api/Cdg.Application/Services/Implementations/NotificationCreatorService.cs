using Cdg.Application.Services.Interfaces;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;

namespace Cdg.Application.Services.Implementations
{
    public class NotificationCreatorService : INotificationCreator
    {
        private readonly INotifycationRepository _repository;
        private readonly INotificationPusher _pusher;
        private readonly IUnitOfWork _unitOfWork;

        public NotificationCreatorService(
            INotifycationRepository repository,
            INotificationPusher pusher,
            IUnitOfWork unitOfWork)
        {
            _repository = repository;
            _pusher     = pusher;
            _unitOfWork = unitOfWork;
        }

        public async Task CreateAsync(
            Guid userId,
            string title,
            string content,
            string? path = null,
            string? module = null,
            Guid? createdBy = null)
        {
            var notif = BuildEntity(userId, title, content, path, module, createdBy);
            _repository.Add(notif);
            await _unitOfWork.SaveChangesAsync();
            await PushAsync(notif);
        }

        public async Task CreateForManyAsync(
            IEnumerable<Guid> userIds,
            string title,
            string content,
            string? path = null,
            string? module = null,
            Guid? createdBy = null)
        {
            var entities = userIds.Select(uid =>
                BuildEntity(uid, title, content, path, module, createdBy)).ToList();

            foreach (var e in entities) _repository.Add(e);
            await _unitOfWork.SaveChangesAsync();

            var tasks = entities.Select(e => PushAsync(e));
            await Task.WhenAll(tasks);
        }

        private static Notifycation BuildEntity(
            Guid userId, string title, string content,
            string? path, string? module, Guid? createdBy) => new()
        {
            Id        = Guid.NewGuid(),
            UserId    = userId,
            Title     = title,
            Content   = content,
            Path      = path,
            Module    = module,
            IsRead    = false,
            CreatedBy = createdBy ?? userId,
            CreatedAt = DateTime.UtcNow,
        };

        private Task PushAsync(Notifycation n) =>
            _pusher.PushAsync(n.UserId, new
            {
                n.Id,
                n.UserId,
                n.Title,
                n.Content,
                n.Path,
                n.Module,
                n.IsRead,
                n.CreatedAt,
            });
    }
}
