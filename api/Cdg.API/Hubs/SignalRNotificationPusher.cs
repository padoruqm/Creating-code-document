using Cdg.Application.Services.Interfaces;
using Microsoft.AspNetCore.SignalR;

namespace Cdg.API.Hubs
{
    public class SignalRNotificationPusher : INotificationPusher
    {
        private readonly IHubContext<NotificationHub> _hub;

        public SignalRNotificationPusher(IHubContext<NotificationHub> hub) => _hub = hub;

        public Task PushAsync(Guid userId, object payload) =>
            _hub.Clients.Group(userId.ToString()).SendAsync("ReceiveNotification", payload);
    }
}
