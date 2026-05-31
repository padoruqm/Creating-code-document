using Cdg.Application.Features.Systems.SysUsers.Auths;
using Cdg.Dto;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.WebUtilities;
using System.Text;
using System.Text.Json;

namespace Cdg.API.Controllers
{
    [Route("api/auth/sso")]
    [ApiController]
    public class GitHubAuthController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly IConfiguration _config;

        public GitHubAuthController(IMediator mediator, IConfiguration config)
        {
            _mediator = mediator ?? throw new ArgumentNullException(nameof(mediator));
            _config   = config   ?? throw new ArgumentNullException(nameof(config));
        }

        [HttpGet("login")]
        public IActionResult Login([FromQuery] string? clientType = "web", [FromQuery] string? redirectUri = null)
        {
            var clientId = _config["GitHub:ClientId"];
            if (string.IsNullOrWhiteSpace(clientId))
            {
                return BadRequest("GitHub ClientId chưa được cấu hình.");
            }

            var callbackUrl = ResolveCallbackUrl(clientType, redirectUri);
            var state = EncodeState(new GitHubLoginState
            {
                ClientType = NormalizeClientType(clientType),
                RedirectUri = callbackUrl
            });

            var url = $"https://github.com/login/oauth/authorize?client_id={Uri.EscapeDataString(clientId)}&scope=user:email&state={state}";
            return Redirect(url);
        }

        [HttpGet("callback")]
        public async Task<IActionResult> Callback([FromQuery] string? code, [FromQuery] string? error, [FromQuery] string? state)
        {
            var loginState = DecodeState(state);
            var callbackUrl = ResolveCallbackUrl(loginState?.ClientType, loginState?.RedirectUri);

            if (!string.IsNullOrEmpty(error) || string.IsNullOrEmpty(code))
            {
                var errMsg = Uri.EscapeDataString("Đăng nhập GitHub bị huỷ hoặc thất bại.");
                return Redirect($"{callbackUrl}?sso_error={errMsg}");
            }

            var result = await _mediator.Send(new GitHubSsoCommand { Code = code });

            if (result.IsError)
            {
                var errMsg = Uri.EscapeDataString(result.Message ?? "Đăng nhập thất bại.");
                return Redirect($"{callbackUrl}?sso_error={errMsg}");
            }

            var json = JsonSerializer.Serialize(result.Data as SysUserDto);
            var data = Uri.EscapeDataString(Convert.ToBase64String(System.Text.Encoding.UTF8.GetBytes(json)));
            return Redirect($"{callbackUrl}?data={data}");
        }

        private string ResolveCallbackUrl(string? clientType, string? redirectUri)
        {
            var normalizedClientType = NormalizeClientType(clientType);
            var webFrontendUrl = _config["GitHub:WebFrontendUrl"]
                ?? _config["GitHub:FrontendUrl"]
                ?? "http://localhost:4200";
            var defaultWebCallbackUrl = $"{webFrontendUrl.TrimEnd('/')}/auth/sso-callback";
            var appCallbackUrl = _config["GitHub:AppFrontendUrl"];

            if (!string.IsNullOrWhiteSpace(redirectUri) && IsAllowedRedirectUri(normalizedClientType, redirectUri, defaultWebCallbackUrl, appCallbackUrl))
            {
                return redirectUri;
            }

            if (normalizedClientType == "app" && !string.IsNullOrWhiteSpace(appCallbackUrl))
            {
                return appCallbackUrl;
            }

            return defaultWebCallbackUrl;
        }

        private static string NormalizeClientType(string? clientType)
        {
            return string.Equals(clientType, "app", StringComparison.OrdinalIgnoreCase) ? "app" : "web";
        }

        private static string EncodeState(GitHubLoginState state)
        {
            var json = JsonSerializer.Serialize(state);
            return WebEncoders.Base64UrlEncode(Encoding.UTF8.GetBytes(json));
        }

        private static GitHubLoginState? DecodeState(string? state)
        {
            if (string.IsNullOrWhiteSpace(state))
            {
                return null;
            }

            try
            {
                var json = Encoding.UTF8.GetString(WebEncoders.Base64UrlDecode(state));
                return JsonSerializer.Deserialize<GitHubLoginState>(json);
            }
            catch
            {
                return null;
            }
        }

        private static bool IsAllowedRedirectUri(string clientType, string redirectUri, string defaultWebCallbackUrl, string? appCallbackUrl)
        {
            if (clientType == "app")
            {
                return !string.IsNullOrWhiteSpace(appCallbackUrl)
                    && string.Equals(redirectUri, appCallbackUrl, StringComparison.OrdinalIgnoreCase);
            }

            return string.Equals(redirectUri, defaultWebCallbackUrl, StringComparison.OrdinalIgnoreCase);
        }

        private sealed class GitHubLoginState
        {
            public string ClientType { get; set; } = "web";
            public string RedirectUri { get; set; } = string.Empty;
        }
    }
}
