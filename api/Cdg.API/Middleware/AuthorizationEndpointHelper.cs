using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.Filters;
using System.Text.RegularExpressions;

namespace Cdg.API.Middleware
{
    internal static class AuthorizationEndpointHelper
    {
        private static readonly (string Method, string Api)[] AuthenticatedPermissionBypassEndpoints =
        [
            ("GET", "/api/system/SysMenu/GetMenuByRole"),
            ("GET", "/api/system/Notifycation"),
            ("PUT", "/api/system/Notifycation/IsRead/*"),
            ("PUT", "/api/system/Notifycation/IsReadAll/*"),
            ("DELETE", "/api/system/Notifycation/*"),
            ("GET", "/api/system/Notifycation/Count"),
            ("PUT", "/api/system/SysUser/ChangePass"),
            ("PUT", "/api/system/SysUser/SaveAccount"),
            ("POST", "/api/system/SysUser/UploadAvatar"),
            ("POST", "/api/bi/superset/guest-token"),
        ];

        public static bool IsPublicEndpoint(ActionExecutingContext context) =>
            IsFrameworkPublicPath(context.HttpContext.Request.Path)
            || HasAllowAnonymous(context);

        public static bool IsPermissionBypassEndpoint(string? method, string? path)
        {
            if (string.IsNullOrWhiteSpace(method) || string.IsNullOrWhiteSpace(path))
            {
                return false;
            }

            string normalizedMethod = method.Trim().ToUpperInvariant();
            string normalizedPath = NormalizePath(path);

            return AuthenticatedPermissionBypassEndpoints.Any(x =>
                string.Equals(x.Method, normalizedMethod, StringComparison.OrdinalIgnoreCase)
                && IsApiMatch(x.Api, normalizedPath));
        }

        public static string NormalizePath(string? path)
        {
            if (string.IsNullOrWhiteSpace(path))
            {
                return "/";
            }

            string normalized = path.Trim();
            if (!normalized.StartsWith('/'))
            {
                normalized = "/" + normalized;
            }

            return normalized.TrimEnd('/');
        }

        public static bool IsApiMatch(string operationApi, string requestPath)
        {
            string normalizedOperationApi = NormalizePath(operationApi);
            string normalizedRequestPath = NormalizePath(requestPath);

            if (!normalizedOperationApi.Contains('*'))
            {
                return string.Equals(normalizedOperationApi, normalizedRequestPath, StringComparison.OrdinalIgnoreCase);
            }

            string pattern = "^" + Regex.Escape(normalizedOperationApi).Replace("\\*", ".*") + "$";
            return Regex.IsMatch(normalizedRequestPath, pattern, RegexOptions.IgnoreCase);
        }

        private static bool HasAllowAnonymous(ActionExecutingContext context) =>
            context.ActionDescriptor.EndpointMetadata?.Any(metadata => metadata is IAllowAnonymous) == true;

        private static bool IsFrameworkPublicPath(PathString path) =>
            path.Value == "/"
            || path.StartsWithSegments("/api/auth")
            || path.StartsWithSegments("/swagger");
    }
}
