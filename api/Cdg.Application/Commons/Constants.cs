// Constants.cs
using System;

namespace Cdg.Application
{
    public static class Constants
    {
        public static class Pagination
        {
            public const int DefaultPage = 1;
            public const int DefaultPageSize = 20;
            public const int MaxPageSize = 100;
        }

        public static class CacheKeys
        {
            public const string UserPrefix = "user:";
            public const string RolePrefix = "role:";
            public const string SettingPrefix = "setting:";
        }

        public static class CacheDuration
        {
            public const int ShortSeconds = 60;
            public const int MediumSeconds = 300;
            public const int LongSeconds = 3600;
        }

        public static class DateTimeFormat
        {
            public const string Date = "dd/MM/yyyy";
            public const string DateTime = "dd/MM/yyyy HH:mm:ss";
            public const string Time = "HH:mm:ss";
            public const string Iso8601 = "yyyy-MM-ddTHH:mm:ssZ";
        }

        public static class Roles
        {
            public const string Admin = "Admin";
            public const string User = "User";
            public const string SuperAdmin = "SuperAdmin";
        }

        public static class Policies
        {
            public const string RequireAdmin = "RequireAdmin";
            public const string RequireUser = "RequireUser";
        }

        public static class Claims
        {
            public const string UserId = "uid";
            public const string Email = "email";
            public const string Role = "role";
            public const string FullName = "fullname";
        }

        public static class HttpHeaders
        {
            public const string Authorization = "Authorization";
            public const string ContentType = "Content-Type";
            public const string AcceptLanguage = "Accept-Language";
            public const string XRequestId = "X-Request-Id";
        }

        public static class Messages
        {
            public const string NotFound = "Không tìm thấy dữ liệu.";
            public const string Created = "Tạo mới thành công.";
            public const string Updated = "Cập nhật thành công.";
            public const string Deleted = "Xóa thành công.";
            public const string Unauthorized = "Không có quyền truy cập.";
            public const string BadRequest = "Dữ liệu không hợp lệ.";
            public const string ServerError = "Lỗi hệ thống, vui lòng thử lại.";
            public const string DuplicateEntry = "Dữ liệu đã tồn tại.";
        }

        public static class Regex
        {
            public const string Email = @"^[^@\s]+@[^@\s]+\.[^@\s]+$";
            public const string PhoneVN = @"^(0|\+84)[3|5|7|8|9][0-9]{8}$";
            public const string Password = @"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$";
            public const string Slug = @"^[a-z0-9]+(?:-[a-z0-9]+)*$";
        }

        public static class FileExtensions
        {
            public static readonly string[] Images = { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
            public static readonly string[] Documents = { ".pdf", ".doc", ".docx", ".xls", ".xlsx" };
            public const long MaxFileSizeBytes = 10 * 1024 * 1024; // 10MB
        }

        public static class SysParams
        {
            public const string AiChatLimitEnabled = "AI_CHAT_LIMIT_ENABLED";
            public const string AiChatMaxUploadFileSizeMb = "AI_CHAT_MAX_UPLOAD_FILE_SIZE_MB";
            public const string AiChatGuestUploadLimit = "AI_CHAT_GUEST_UPLOAD_LIMIT";
            public const string AiChatGuestUploadWindowHours = "AI_CHAT_GUEST_UPLOAD_WINDOW_HOURS";
            public const string AiChatGuestTokenLimit = "AI_CHAT_GUEST_TOKEN_LIMIT";
            public const string AiChatGuestTokenWindowHours = "AI_CHAT_GUEST_TOKEN_WINDOW_HOURS";
            public const string AiChatUserUploadLimit = "AI_CHAT_USER_UPLOAD_LIMIT";
            public const string AiChatUserUploadWindowHours = "AI_CHAT_USER_UPLOAD_WINDOW_HOURS";
            public const string AiChatUserTokenLimit = "AI_CHAT_USER_TOKEN_LIMIT";
            public const string AiChatUserTokenWindowHours = "AI_CHAT_USER_TOKEN_WINDOW_HOURS";
        }

        public static class Environment
        {
            public const string Development = "Development";
            public const string Staging = "Staging";
            public const string Production = "Production";
        }
    }
}
