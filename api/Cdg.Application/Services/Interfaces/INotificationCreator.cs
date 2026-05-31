namespace Cdg.Application.Services.Interfaces
{
    public interface INotificationCreator
    {
        Task CreateAsync(
            Guid userId,
            string title,
            string content,
            string? path = null,
            string? module = null,
            Guid? createdBy = null
        );

        Task CreateForManyAsync(
            IEnumerable<Guid> userIds,
            string title,
            string content,
            string? path = null,
            string? module = null,
            Guid? createdBy = null
        );
    }
}
