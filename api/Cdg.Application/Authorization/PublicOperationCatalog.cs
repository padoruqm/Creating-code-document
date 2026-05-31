using System;
using System.Collections.Generic;
using System.Linq;

namespace Cdg.Application.Authorization
{
    public static class PublicOperationCatalog
    {
        private static readonly string[] PublicOperationCodeValues =
        [
            "SysMasterData01",
            "SysParam03",
            "SysContact03",
            "AiChat01",
            "AiChat02",
            "AiChat03",
            "AiChat04",
            "AiChat05",
            "AiChat06",
            "AiChat07",
            "SsoAuth01",
            "SsoAuth02",
            "SysFeedback03",
            "SysFeedback04",
            "SysNew01",
            "SysNew05",
        ];

        private static readonly string[] AuthenticatedPermissionBypassOperationCodeValues =
        [
            "SysMenu07",
            "Notifycation01",
            "Notifycation02",
            "Notifycation03",
            "Notifycation04",
            "Notifycation05",
            "SysUser09",
            "SysUser10",
            "SysUser11",
        ];

        private static readonly string[] PermissionBypassOperationCodeValues =
            PublicOperationCodeValues
                .Concat(AuthenticatedPermissionBypassOperationCodeValues)
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToArray();

        public static IReadOnlyCollection<string> PublicOperationCodes => PublicOperationCodeValues;

        public static IReadOnlyCollection<string> PermissionBypassOperationCodes => PermissionBypassOperationCodeValues;

        public static bool IsPublicOperationCode(string? code) =>
            IsOperationCodeMatch(PublicOperationCodeValues, code);

        public static bool IsPermissionBypassOperationCode(string? code) =>
            IsOperationCodeMatch(PermissionBypassOperationCodeValues, code);

        private static bool IsOperationCodeMatch(IEnumerable<string> operationCodes, string? code)
        {
            if (string.IsNullOrWhiteSpace(code))
            {
                return false;
            }

            return operationCodes.Any(x => string.Equals(x, code.Trim(), StringComparison.OrdinalIgnoreCase));
        }
    }
}
