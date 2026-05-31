namespace Cdg.Application.Services.Interfaces
{
    public interface INotificationPusher
    {
        Task PushAsync(Guid userId, object payload);
    }
}
