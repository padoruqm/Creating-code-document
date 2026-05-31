using Cdg.Application.Services.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Net.Http.Json;
using System.Text.Json;

namespace Cdg.Application.Services.Implementations
{
    public class AnthropicTitleService : ITitleGeneratorService
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IConfiguration _config;
        private readonly ILogger<AnthropicTitleService> _logger;

        private const string Prompt =
            "Đặt tiêu đề ngắn gọn (tối đa 6 từ, dùng ngôn ngữ của câu hỏi) " +
            "cho đoạn hội thoại bắt đầu bằng câu sau. " +
            "Chỉ trả lời tiêu đề, không giải thích, không dấu ngoặc kép:\n\n";

        public AnthropicTitleService(
            IHttpClientFactory httpClientFactory,
            IConfiguration config,
            ILogger<AnthropicTitleService> logger)
        {
            _httpClientFactory = httpClientFactory;
            _config = config;
            _logger = logger;
        }

        public async Task<string> GenerateTitleAsync(string firstMessage, CancellationToken cancellationToken = default)
        {
            var truncated = firstMessage.Length > 400 ? firstMessage[..400] + "..." : firstMessage;

            var geminiKey = _config["Gemini:ApiKey"];
            if (!string.IsNullOrWhiteSpace(geminiKey))
                return await TryGeminiAsync(geminiKey, truncated, cancellationToken);

            var anthropicKey = _config["Anthropic:ApiKey"];
            if (!string.IsNullOrWhiteSpace(anthropicKey))
                return await TryAnthropicAsync(anthropicKey, truncated, cancellationToken);

            return FallbackTitle(firstMessage);
        }

        private async Task<string> TryGeminiAsync(string apiKey, string message, CancellationToken ct)
        {
            try
            {
                var client = _httpClientFactory.CreateClient();
                client.Timeout = TimeSpan.FromSeconds(10);

                var url = $"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key={apiKey}";
                var body = new
                {
                    contents = new[]
                    {
                        new { parts = new[] { new { text = Prompt + message } } }
                    },
                    generationConfig = new { maxOutputTokens = 30, temperature = 0.3 }
                };

                var response = await client.PostAsJsonAsync(url, body, ct);
                if (!response.IsSuccessStatusCode)
                {
                    _logger.LogWarning("Gemini title API: {Status}", response.StatusCode);
                    return FallbackTitle(message);
                }

                var json = await response.Content.ReadFromJsonAsync<JsonElement>(cancellationToken: ct);
                var title = json
                    .GetProperty("candidates")[0]
                    .GetProperty("content")
                    .GetProperty("parts")[0]
                    .GetProperty("text")
                    .GetString()?
                    .Trim(' ', '"', '\'', '\n');

                return string.IsNullOrWhiteSpace(title) ? FallbackTitle(message) : title;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Gemini title generation failed, fallback");
                return FallbackTitle(message);
            }
        }

        private async Task<string> TryAnthropicAsync(string apiKey, string message, CancellationToken ct)
        {
            try
            {
                var client = _httpClientFactory.CreateClient();
                client.Timeout = TimeSpan.FromSeconds(10);
                client.DefaultRequestHeaders.Add("x-api-key", apiKey);
                client.DefaultRequestHeaders.Add("anthropic-version", "2023-06-01");

                var body = new
                {
                    model = "claude-haiku-4-5-20251001",
                    max_tokens = 30,
                    messages = new[]
                    {
                        new { role = "user", content = Prompt + message }
                    }
                };

                var response = await client.PostAsJsonAsync("https://api.anthropic.com/v1/messages", body, ct);
                if (!response.IsSuccessStatusCode)
                {
                    _logger.LogWarning("Anthropic title API: {Status}", response.StatusCode);
                    return FallbackTitle(message);
                }

                var json = await response.Content.ReadFromJsonAsync<JsonElement>(cancellationToken: ct);
                var title = json
                    .GetProperty("content")[0]
                    .GetProperty("text")
                    .GetString()?
                    .Trim(' ', '"', '\'', '\n');

                return string.IsNullOrWhiteSpace(title) ? FallbackTitle(message) : title;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Anthropic title generation failed, fallback");
                return FallbackTitle(message);
            }
        }

        private static string FallbackTitle(string message)
        {
            var clean = message.Replace('\n', ' ').Replace('\r', ' ').Trim();
            if (clean.Length <= 50) return clean;
            var idx = clean.LastIndexOf(' ', 50);
            return (idx > 10 ? clean[..idx] : clean[..50]) + "...";
        }
    }
}
