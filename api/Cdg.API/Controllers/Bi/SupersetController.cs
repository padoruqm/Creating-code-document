using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Cdg.Core;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers.Bi
{
    [ApiController]
    [Route("api/bi/superset")]
    public class SupersetController : ControllerBase
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IConfiguration _configuration;

        public SupersetController(IHttpClientFactory httpClientFactory, IConfiguration configuration)
        {
            _httpClientFactory = httpClientFactory ?? throw new ArgumentNullException(nameof(httpClientFactory));
            _configuration = configuration ?? throw new ArgumentNullException(nameof(configuration));
        }

        [HttpPost("guest-token")]
        public async Task<ApiResponse> GetGuestToken([FromBody] SupersetGuestTokenRequest request)
        {
            var baseUrl = GetRequiredConfig("Superset:BaseUrl");
            var username = GetRequiredConfig("Superset:Username");
            var password = GetRequiredConfig("Superset:Password");
            var provider = _configuration["Superset:Provider"] ?? "db";
            var dashboardId = request.DashboardId ?? _configuration["Superset:DefaultDashboardId"];

            if (string.IsNullOrWhiteSpace(dashboardId))
                return new ApiResponse(true, 400, "Chưa cấu hình DashboardId Superset.");

            try
            {
                var client = _httpClientFactory.CreateClient();
                client.BaseAddress = new Uri(baseUrl.TrimEnd('/') + "/");

                var loginResponse = await client.PostAsJsonAsync("api/v1/security/login", new
                {
                    username,
                    password,
                    provider,
                    refresh = true
                });

                if (!loginResponse.IsSuccessStatusCode)
                    return new ApiResponse(true, (int)loginResponse.StatusCode, "Không đăng nhập được Superset.");

                var loginJson = await loginResponse.Content.ReadFromJsonAsync<JsonElement>();
                var accessToken = loginJson.GetProperty("access_token").GetString();

                if (string.IsNullOrWhiteSpace(accessToken))
                    return new ApiResponse(true, 400, "Superset không trả access token.");

                client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

                var guestResponse = await client.PostAsJsonAsync("api/v1/security/guest_token/", new
                {
                    resources = new[]
                    {
                        new
                        {
                            type = "dashboard",
                            id = dashboardId
                        }
                    },
                    rls = Array.Empty<object>(),
                    user = new
                    {
                        username = User?.Identity?.Name ?? "embedded-user",
                        first_name = "BI",
                        last_name = "Viewer"
                    }
                });

                var guestContent = await guestResponse.Content.ReadAsStringAsync();
                if (!guestResponse.IsSuccessStatusCode)
                    return new ApiResponse(true, (int)guestResponse.StatusCode, "Không lấy được guest token Superset.", guestContent);

                using var guestJson = JsonDocument.Parse(guestContent);
                var token = guestJson.RootElement.GetProperty("token").GetString();
                return new ApiResponse(false, 200, "Thao tác thành công.", new { Token = token }, 1);
            }
            catch (Exception ex)
            {
                return new ApiResponse(true, 500, "Lỗi kết nối Superset.", ex.Message);
            }
        }

        private string GetRequiredConfig(string key)
        {
            var value = _configuration[key];
            if (string.IsNullOrWhiteSpace(value))
                throw new InvalidOperationException($"Thiếu cấu hình {key}.");

            return value;
        }
    }

    public class SupersetGuestTokenRequest
    {
        public string? DashboardId { get; set; }
    }
}
