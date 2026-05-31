using Cdg.Core;
using Cdg.Domain.Models;

namespace Cdg.Application.Services.Interfaces
{
    public interface IAiChatLimitService
    {
        ApiResponse? ValidateActor(Guid? currentUserId, Guid? guestKey);
        bool HasSessionAccess(AiChatSession session, Guid? currentUserId, Guid? guestKey);
        ApiResponse CreateSessionAccessDeniedResponse();
        Task<ApiResponse?> ValidateUploadAsync(Guid? currentUserId, Guid? guestKey, long fileSizeBytes, bool isAdmin = false);
        Task<ApiResponse?> ValidateTokenAsync(Guid? currentUserId, Guid? guestKey, bool isAdmin = false);
    }
}
