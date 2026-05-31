using Cdg.Application.Services.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Net.Http.Headers;

namespace Cdg.Application.Services.Implementations
{
    public class SupabaseStorageService : ISupabaseStorageService
    {
        private readonly HttpClient _http;
        private readonly ILogger<SupabaseStorageService> _logger;
        private readonly string _url;
        private readonly string _anonKey;
        private readonly string _uploadKey; // service_role key nếu có, không thì dùng anon
        private readonly string _bucket;

        public SupabaseStorageService(
            IHttpClientFactory httpClientFactory,
            IConfiguration config,
            ILogger<SupabaseStorageService> logger)
        {
            _http    = httpClientFactory.CreateClient();
            _logger  = logger;
            _url     = config["Supabase:Url"]?.TrimEnd('/')
                       ?? throw new InvalidOperationException("Supabase:Url not configured.");
            _anonKey = config["Supabase:Key"]
                       ?? throw new InvalidOperationException("Supabase:Key not configured.");
            _bucket  = config["Supabase:Bucket"]
                       ?? throw new InvalidOperationException("Supabase:Bucket not configured.");

            // ServiceKey (service_role) bỏ qua RLS — cần thiết cho server-side upload.
            // Nếu không có, fallback về anon key (bucket phải public + có insert policy).
            _uploadKey = config["Supabase:ServiceKey"] ?? _anonKey;
        }

        /// <inheritdoc/>
        public async Task<string> UploadAsync(byte[] data, string storagePath, string contentType)
        {
            var endpoint = $"{_url}/storage/v1/object/{_bucket}/{storagePath}";

            using var content = new ByteArrayContent(data);
            content.Headers.ContentType = MediaTypeHeaderValue.Parse(contentType);

            using var request = new HttpRequestMessage(HttpMethod.Post, endpoint);
            // apikey = anon/publishable key (cho Supabase gateway nhận dạng project)
            // Authorization Bearer = service_role key (bỏ qua RLS cho server-side upload)
            request.Headers.Add("Authorization", $"Bearer {_uploadKey}");
            request.Headers.Add("apikey", _anonKey);
            request.Headers.Add("x-upsert", "true");
            request.Content = content;

            var response = await _http.SendAsync(request);

            if (!response.IsSuccessStatusCode)
            {
                var body = await response.Content.ReadAsStringAsync();
                _logger.LogError(
                    "Supabase upload failed [{Status}] path={Path}: {Body}",
                    response.StatusCode, storagePath, body);

                // Ném exception với body để dễ debug
                throw new InvalidOperationException(
                    $"Supabase upload failed [{response.StatusCode}]: {body}");
            }

            return GetPublicUrl(storagePath);
        }

        /// <inheritdoc/>
        public string GetPublicUrl(string storagePath) =>
            $"{_url}/storage/v1/object/public/{_bucket}/{storagePath}";
    }
}
