using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;
using Microsoft.Extensions.Configuration;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Cdg.Application.Features.Systems.SysUsers.Auths
{
    public class GitHubSsoCommand : BaseCommand, IRequest<ApiResponse>
    {
        public string? Code { get; set; }
    }

    public class GitHubSsoHandler : IRequestHandler<GitHubSsoCommand, ApiResponse>
    {
        private readonly ISysUserRepository _repository;
        private readonly IConfiguration _config;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IHttpClientFactory _httpClientFactory;

        public GitHubSsoHandler(ISysUserRepository repository, IConfiguration config, IMapper mapper,
            IUnitOfWork unitOfWork, IHttpClientFactory httpClientFactory)
        {
            _repository        = repository        ?? throw new ArgumentNullException(nameof(repository));
            _config            = config            ?? throw new ArgumentNullException(nameof(config));
            _mapper            = mapper            ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork        = unitOfWork        ?? throw new ArgumentNullException(nameof(unitOfWork));
            _httpClientFactory = httpClientFactory ?? throw new ArgumentNullException(nameof(httpClientFactory));
        }

        public async Task<ApiResponse> Handle(GitHubSsoCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var accessToken = await ExchangeCodeForTokenAsync(request.Code!);
                if (string.IsNullOrEmpty(accessToken))
                    return new ApiResponse(true, 101, "Không lấy được access token từ GitHub.");

                var profile = await GetGitHubProfileAsync(accessToken);
                if (profile == null)
                    return new ApiResponse(true, 101, "Không lấy được thông tin tài khoản GitHub.");

                var user = await FindOrCreateUserAsync(profile);
                if (user.IsLock == true)
                {
                    return new ApiResponse(true, 100, "Tài khoản đã bị khóa.");
                }

                var userDto = _mapper.Map<SysUserDto>(user);
                userDto.IdToken = GenerationJwtToken.GenerateJwtTokenUser(user, _config);

                return new ApiResponse(false, 200, "", userDto, 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GitHubSsoHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xử lý đăng nhập GitHub. Vui lòng thử lại.");
            }
        }

        private async Task<string?> ExchangeCodeForTokenAsync(string code)
        {
            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));

            var response = await client.PostAsJsonAsync(
                "https://github.com/login/oauth/access_token",
                new
                {
                    client_id     = _config["GitHub:ClientId"],
                    client_secret = _config["GitHub:ClientSecret"],
                    code
                }
            );

            if (!response.IsSuccessStatusCode) return null;

            var json = await response.Content.ReadFromJsonAsync<JsonElement>();
            return json.TryGetProperty("access_token", out var token) ? token.GetString() : null;
        }

        private async Task<GitHubProfile?> GetGitHubProfileAsync(string accessToken)
        {
            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
            client.DefaultRequestHeaders.UserAgent.ParseAdd("CdgApp");

            var profile = await client.GetFromJsonAsync<GitHubProfile>("https://api.github.com/user");
            if (profile == null) return null;

            if (string.IsNullOrEmpty(profile.Email))
            {
                var emails = await client.GetFromJsonAsync<List<GitHubEmail>>("https://api.github.com/user/emails");
                profile.Email = emails?.FirstOrDefault(e => e.Primary && e.Verified)?.Email
                             ?? emails?.FirstOrDefault()?.Email;
            }

            return profile;
        }

        private async Task<SysUser> FindOrCreateUserAsync(GitHubProfile profile)
        {
            SysUser? user = null;

            if (!string.IsNullOrEmpty(profile.Email) && await _repository.ExistsAsync(u => u.Email == profile.Email))
                user = await _repository.GetByQuery(u => u.Email == profile.Email);

            if (user == null && !string.IsNullOrEmpty(profile.Login) && await _repository.ExistsAsync(u => u.UserName == profile.Login))
                user = await _repository.GetByQuery(u => u.UserName == profile.Login);

            if (user != null)
            {
                return user;
            }

            var newUser = new SysUser
            {
                Id           = Guid.NewGuid(),
                UserName     = profile.Login ?? $"gh_{Guid.NewGuid():N}",
                FullName     = profile.Name ?? profile.Login,
                Email        = profile.Email,
                AvatarUrl    = profile.AvatarUrl,
                HashPassword = GenerationJwtToken.CalculateMD5Hash(GenerationJwtToken.GenerateRandomPassword()),
                IsLock       = false,
                IsActive     = true,
                IsAdmin      = false,
                CreatedAt    = DateTime.UtcNow,
            };

            _repository.Add(newUser);
            await _unitOfWork.SaveChangesAsync();
            return newUser;
        }

        private class GitHubProfile
        {
            public string? Login     { get; set; }
            public string? Name      { get; set; }
            public string? Email     { get; set; }
            [JsonPropertyName("avatar_url")]
            public string? AvatarUrl { get; set; }
        }

        private class GitHubEmail
        {
            public string? Email    { get; set; }
            public bool    Primary  { get; set; }
            public bool    Verified { get; set; }
        }
    }
}
