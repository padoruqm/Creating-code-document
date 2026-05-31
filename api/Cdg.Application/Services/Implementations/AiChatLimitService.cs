using Cdg.Application.Services.Interfaces;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using Microsoft.EntityFrameworkCore;

namespace Cdg.Application.Services.Implementations
{
    public class AiChatLimitService : IAiChatLimitService
    {
        private readonly ISysParamRepository _sysParamRepository;
        private readonly IAiChatSessionRepository _sessionRepository;
        private readonly IAiChatMessageRepository _messageRepository;

        public AiChatLimitService(
            ISysParamRepository sysParamRepository,
            IAiChatSessionRepository sessionRepository,
            IAiChatMessageRepository messageRepository)
        {
            _sysParamRepository = sysParamRepository ?? throw new ArgumentNullException(nameof(sysParamRepository));
            _sessionRepository = sessionRepository ?? throw new ArgumentNullException(nameof(sessionRepository));
            _messageRepository = messageRepository ?? throw new ArgumentNullException(nameof(messageRepository));
        }

        public ApiResponse? ValidateActor(Guid? currentUserId, Guid? guestKey)
        {
            if (currentUserId.HasValue)
                return null;

            if (guestKey.HasValue && guestKey.Value != Guid.Empty)
                return null;

            return new ApiResponse(true, 400, "Thiếu GuestKey cho người dùng chưa đăng nhập.");
        }

        public bool HasSessionAccess(AiChatSession session, Guid? currentUserId, Guid? guestKey)
        {
            if (session == null)
                return false;

            if (currentUserId.HasValue)
                return session.UserId == currentUserId;

            return guestKey.HasValue
                && guestKey.Value != Guid.Empty
                && session.UserId == null
                && session.GuestKey == guestKey;
        }

        public ApiResponse CreateSessionAccessDeniedResponse()
            => new(true, 403, "Bạn không có quyền truy cập phiên chat này.");

        public async Task<ApiResponse?> ValidateUploadAsync(Guid? currentUserId, Guid? guestKey, long fileSizeBytes, bool isAdmin = false)
        {
            if (isAdmin)
                return null;

            var actorValidation = ValidateActor(currentUserId, guestKey);
            if (actorValidation != null)
                return actorValidation;

            var config = await GetQuotaConfigAsync(currentUserId.HasValue);

            if (config.MaxUploadFileSizeMb > 0)
            {
                var maxFileSizeBytes = config.MaxUploadFileSizeMb * 1024L * 1024L;
                if (fileSizeBytes > maxFileSizeBytes)
                {
                    return new ApiResponse(
                        true,
                        400,
                        $"Dung lượng file vượt quá giới hạn {config.MaxUploadFileSizeMb} MB.",
                        new
                        {
                            LimitType = "file_size",
                            MaxFileSizeMb = config.MaxUploadFileSizeMb,
                            ActualFileSizeBytes = fileSizeBytes,
                        });
                }
            }

            if (!config.LimitEnabled || config.UploadLimit <= 0 || config.UploadWindowHours <= 0)
                return null;

            var utcNow = DateTime.UtcNow;
            var since = utcNow.AddHours(-config.UploadWindowHours);
            var usedCount = await CountUploadsAsync(currentUserId, guestKey, since);

            if (usedCount < config.UploadLimit)
                return null;

            var retryAt = await GetRetryAtAsync(currentUserId, guestKey, since, isUpload: true, utcNow, config.UploadWindowHours);
            return CreateLimitResponse("upload", currentUserId.HasValue, retryAt, config.UploadLimit, config.UploadWindowHours);
        }

        public async Task<ApiResponse?> ValidateTokenAsync(Guid? currentUserId, Guid? guestKey, bool isAdmin = false)
        {
            if (isAdmin)
                return null;

            var actorValidation = ValidateActor(currentUserId, guestKey);
            if (actorValidation != null)
                return actorValidation;

            var config = await GetQuotaConfigAsync(currentUserId.HasValue);
            if (!config.LimitEnabled || config.TokenLimit <= 0 || config.TokenWindowHours <= 0)
                return null;

            var utcNow = DateTime.UtcNow;
            var since = utcNow.AddHours(-config.TokenWindowHours);
            var usedTokens = await SumTotalTokensAsync(currentUserId, guestKey, since);

            if (usedTokens < config.TokenLimit)
                return null;

            var retryAt = await GetTokenRetryAtAsync(currentUserId, guestKey, since, config.TokenLimit, config.TokenWindowHours, usedTokens, utcNow);
            return CreateLimitResponse("token", currentUserId.HasValue, retryAt, config.TokenLimit, config.TokenWindowHours, usedTokens);
        }

        private async Task<int> CountUploadsAsync(Guid? currentUserId, Guid? guestKey, DateTime since)
        {
            return await BuildScopedMessagesQuery(currentUserId, guestKey)
                .Where(x => x.Message.CreatedAt >= since
                    && x.Message.Role == "user"
                    && !string.IsNullOrWhiteSpace(x.Message.FileName))
                .CountAsync();
        }

        private async Task<int> SumTotalTokensAsync(Guid? currentUserId, Guid? guestKey, DateTime since)
        {
            return await BuildScopedMessagesQuery(currentUserId, guestKey)
                .Where(x => x.Message.CreatedAt >= since
                    && x.Message.Role == "assistant"
                    && (x.Message.TotalTokens ?? 0) > 0)
                .SumAsync(x => x.Message.TotalTokens ?? 0);
        }

        private async Task<DateTime> GetRetryAtAsync(
            Guid? currentUserId,
            Guid? guestKey,
            DateTime since,
            bool isUpload,
            DateTime fallbackUtc,
            int windowHours)
        {
            var query = BuildScopedMessagesQuery(currentUserId, guestKey)
                .Where(x => x.Message.CreatedAt >= since
                    && x.Message.Role == "user");

            query = isUpload
                ? query.Where(x => !string.IsNullOrWhiteSpace(x.Message.FileName))
                : query.Where(x => string.IsNullOrWhiteSpace(x.Message.FileName));

            var oldestCreatedAt = await query
                .OrderBy(x => x.Message.CreatedAt)
                .Select(x => (DateTime?)x.Message.CreatedAt)
                .FirstOrDefaultAsync();

            return oldestCreatedAt?.AddHours(windowHours) ?? fallbackUtc.AddHours(windowHours);
        }

        private async Task<DateTime> GetTokenRetryAtAsync(
            Guid? currentUserId,
            Guid? guestKey,
            DateTime since,
            int tokenLimit,
            int windowHours,
            int usedTokens,
            DateTime fallbackUtc)
        {
            var tokenRows = await BuildScopedMessagesQuery(currentUserId, guestKey)
                .Where(x => x.Message.CreatedAt >= since
                    && x.Message.Role == "assistant"
                    && (x.Message.TotalTokens ?? 0) > 0)
                .OrderBy(x => x.Message.CreatedAt)
                .Select(x => new
                {
                    x.Message.CreatedAt,
                    TotalTokens = x.Message.TotalTokens ?? 0,
                })
                .ToListAsync();

            var runningTokens = usedTokens;
            foreach (var row in tokenRows)
            {
                runningTokens -= row.TotalTokens;
                if (runningTokens < tokenLimit)
                    return row.CreatedAt.AddHours(windowHours);
            }

            return fallbackUtc.AddHours(windowHours);
        }

        private IQueryable<ScopedMessageRow> BuildScopedMessagesQuery(Guid? currentUserId, Guid? guestKey)
        {
            var messages = _messageRepository.Queryable(null);
            var sessions = _sessionRepository.Queryable(null);

            var query = messages.Join(
                sessions,
                message => message.SessionId,
                session => session.Id,
                (message, session) => new ScopedMessageRow
                {
                    Message = message,
                    Session = session,
                });

            if (currentUserId.HasValue)
                return query.Where(x => x.Session.UserId == currentUserId);

            return query.Where(x => x.Session.UserId == null && x.Session.GuestKey == guestKey);
        }

        private async Task<AiChatQuotaConfig> GetQuotaConfigAsync(bool isAuthenticated)
        {
            var codes = new[]
            {
                Constants.SysParams.AiChatLimitEnabled,
                Constants.SysParams.AiChatMaxUploadFileSizeMb,
                isAuthenticated ? Constants.SysParams.AiChatUserUploadLimit : Constants.SysParams.AiChatGuestUploadLimit,
                isAuthenticated ? Constants.SysParams.AiChatUserUploadWindowHours : Constants.SysParams.AiChatGuestUploadWindowHours,
                isAuthenticated ? Constants.SysParams.AiChatUserTokenLimit : Constants.SysParams.AiChatGuestTokenLimit,
                isAuthenticated ? Constants.SysParams.AiChatUserTokenWindowHours : Constants.SysParams.AiChatGuestTokenWindowHours,
            };

            var paramMap = (await _sysParamRepository.GetListByQuery(x => codes.Contains(x.Code)))
                .GroupBy(x => x.Code)
                .ToDictionary(x => x.Key, x => x.FirstOrDefault()?.Value);

            return new AiChatQuotaConfig
            {
                LimitEnabled = GetBoolean(paramMap, Constants.SysParams.AiChatLimitEnabled, true),
                MaxUploadFileSizeMb = GetInt(paramMap, Constants.SysParams.AiChatMaxUploadFileSizeMb, 10),
                UploadLimit = GetInt(
                    paramMap,
                    isAuthenticated ? Constants.SysParams.AiChatUserUploadLimit : Constants.SysParams.AiChatGuestUploadLimit,
                    isAuthenticated ? 50 : 5),
                UploadWindowHours = GetInt(
                    paramMap,
                    isAuthenticated ? Constants.SysParams.AiChatUserUploadWindowHours : Constants.SysParams.AiChatGuestUploadWindowHours,
                    isAuthenticated ? 24 : 5),
                TokenLimit = GetInt(
                    paramMap,
                    isAuthenticated ? Constants.SysParams.AiChatUserTokenLimit : Constants.SysParams.AiChatGuestTokenLimit,
                    isAuthenticated ? 25000 : 5000),
                TokenWindowHours = GetInt(
                    paramMap,
                    isAuthenticated ? Constants.SysParams.AiChatUserTokenWindowHours : Constants.SysParams.AiChatGuestTokenWindowHours,
                    isAuthenticated ? 24 : 5),
            };
        }

        private static int GetInt(IReadOnlyDictionary<string, string?> values, string code, int defaultValue)
        {
            if (values.TryGetValue(code, out var rawValue)
                && int.TryParse(rawValue, out var parsedValue))
                return parsedValue;

            return defaultValue;
        }

        private static bool GetBoolean(IReadOnlyDictionary<string, string?> values, string code, bool defaultValue)
        {
            if (!values.TryGetValue(code, out var rawValue) || string.IsNullOrWhiteSpace(rawValue))
                return defaultValue;

            if (bool.TryParse(rawValue, out var parsedBool))
                return parsedBool;

            if (int.TryParse(rawValue, out var parsedInt))
                return parsedInt != 0;

            return defaultValue;
        }

        private static ApiResponse CreateLimitResponse(
            string limitType,
            bool isAuthenticated,
            DateTime retryAt,
            int limit,
            int windowHours,
            int? used = null)
        {
            var retryAtUtc = DateTime.SpecifyKind(retryAt, DateTimeKind.Utc);
            var retryAfterSeconds = Math.Max(0, (int)Math.Ceiling((retryAtUtc - DateTime.UtcNow).TotalSeconds));
            var message = isAuthenticated
                ? $"Bạn đã đạt giới hạn {limitType}. Vui lòng thử lại sau hoặc chờ hết {windowHours} giờ."
                : $"Bạn đã đạt giới hạn {limitType} cho khách chưa đăng nhập. Vui lòng thử lại sau hoặc đăng nhập để dùng thêm.";

            return new ApiResponse(true, 429, message, new
            {
                LimitType = limitType,
                Limit = limit,
                Used = used,
                Remaining = used.HasValue ? Math.Max(0, limit - used.Value) : (int?)null,
                WindowHours = windowHours,
                RetryAfterSeconds = retryAfterSeconds,
                RetryAtUtc = retryAtUtc,
                RequiresLogin = !isAuthenticated,
            });
        }

        private sealed class ScopedMessageRow
        {
            public AiChatMessage Message { get; set; } = null!;
            public AiChatSession Session { get; set; } = null!;
        }

        private sealed class AiChatQuotaConfig
        {
            public bool LimitEnabled { get; set; }
            public int MaxUploadFileSizeMb { get; set; }
            public int UploadLimit { get; set; }
            public int UploadWindowHours { get; set; }
            public int TokenLimit { get; set; }
            public int TokenWindowHours { get; set; }
        }
    }
}
