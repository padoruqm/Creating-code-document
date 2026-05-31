using Cdg.Application.Services.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;

namespace Cdg.Application.Services.Implementations
{
    public class AiModuleService : IAiModuleService
    {
        private const int BatchSizeLimit = 20;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IConfiguration _config;
        private readonly ILogger<AiModuleService> _logger;

        public AiModuleService(IHttpClientFactory httpClientFactory, IConfiguration config, ILogger<AiModuleService> logger)
        {
            _httpClientFactory = httpClientFactory ?? throw new ArgumentNullException(nameof(httpClientFactory));
            _config = config ?? throw new ArgumentNullException(nameof(config));
            _logger = logger ?? throw new ArgumentNullException(nameof(logger));
        }

        public async Task<AiModuleResult> GenerateDocumentationAsync(string code, string fileName)
        {
            var results = await GenerateDocumentationBatchAsync(
                [
                    new AiModuleRequestItem
                    {
                        Code = code,
                        FileName = fileName,
                    }
                ]);

            return results[0];
        }

        public async Task<IReadOnlyList<AiModuleResult>> GenerateDocumentationBatchAsync(IReadOnlyList<AiModuleRequestItem> items)
        {
            ArgumentNullException.ThrowIfNull(items);

            if (items.Count == 0)
                return [];

            var baseUrl = _config["AiModule:BaseUrl"];

            if (string.IsNullOrWhiteSpace(baseUrl))
            {
                _logger.LogWarning("AiModule:BaseUrl chưa được cấu hình. Trả về stub response.");

                return items.Select(CreateStubResult).ToArray();
            }

            try
            {
                var client = CreateClient();
                var endpoint = $"{baseUrl.TrimEnd('/')}/generate/batch";
                var results = new List<AiModuleResult>(items.Count);

                foreach (var chunk in items.Chunk(BatchSizeLimit))
                {
                    var response = await client.PostAsJsonAsync(endpoint, new
                    {
                        items = chunk.Select(x => new
                        {
                            code = x.Code,
                        })
                    });

                    if (!response.IsSuccessStatusCode)
                    {
                        var error = await response.Content.ReadAsStringAsync();

                        _logger.LogError("AI module batch lỗi {Status}: {Error}", response.StatusCode, error);

                        results.AddRange(chunk.Select(_ => CreateErrorResult(
                            $"AI module lỗi ({(int)response.StatusCode}): {error}")));
                        continue;
                    }

                    var json = await response.Content.ReadFromJsonAsync<JsonElement>();
                    results.AddRange(ParseBatchResults(json, chunk.Length));
                }

                return results;
            }
            catch (TaskCanceledException)
            {
                _logger.LogError("AI module timeout sau 10 phút khi gọi batch");

                return items.Select(_ => CreateErrorResult(
                    "AI module timeout. Model đang xử lý quá lâu, vui lòng thử lại.")).ToArray();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Lỗi khi gọi AI module batch");

                return items.Select(_ => CreateErrorResult(
                    "Không kết nối được đến AI module. Vui lòng thử lại.")).ToArray();
            }
        }

        private HttpClient CreateClient()
        {
            var client = _httpClientFactory.CreateClient();
            client.Timeout = TimeSpan.FromMinutes(10);
            client.DefaultRequestHeaders.TryAddWithoutValidation("ngrok-skip-browser-warning", "true");
            return client;
        }

        private IReadOnlyList<AiModuleResult> ParseBatchResults(JsonElement json, int expectedCount)
        {
            if (!json.TryGetProperty("results", out var resultsElement) ||
                resultsElement.ValueKind != JsonValueKind.Array)
            {
                _logger.LogError("AI module batch trả về dữ liệu không hợp lệ.");
                return Enumerable.Range(0, expectedCount)
                    .Select(_ => CreateErrorResult("AI module trả về dữ liệu batch không hợp lệ."))
                    .ToArray();
            }

            var results = resultsElement.EnumerateArray()
                .Select(ParseBatchItemResult)
                .ToList();

            if (results.Count != expectedCount)
            {
                _logger.LogWarning(
                    "AI module batch trả về {Actual} kết quả, mong đợi {Expected}.",
                    results.Count,
                    expectedCount);
            }

            while (results.Count < expectedCount)
                results.Add(CreateErrorResult("AI module trả về thiếu kết quả cho batch."));

            if (results.Count > expectedCount)
                results = results.Take(expectedCount).ToList();

            return results;
        }

        private AiModuleResult ParseBatchItemResult(JsonElement json)
        {
            var rawDocs = json.TryGetProperty("docstring", out var d) ? d.GetString() : null;
            var promptTokens = json.TryGetProperty("prompt_tokens", out var p) && p.TryGetInt32(out var pt) ? pt : 0;
            var completionTokens = json.TryGetProperty("completion_tokens", out var c) && c.TryGetInt32(out var ct) ? ct : 0;
            var totalTokens = json.TryGetProperty("total_tokens", out var t) && t.TryGetInt32(out var tt) ? tt : 0;

            if (string.IsNullOrWhiteSpace(rawDocs) && promptTokens == 0 && completionTokens == 0 && totalTokens == 0)
                return CreateErrorResult("AI module không trả về kết quả cho mục batch.");

            if (rawDocs?.StartsWith("Error:", StringComparison.OrdinalIgnoreCase) == true &&
                promptTokens == 0 &&
                completionTokens == 0 &&
                totalTokens == 0)
            {
                return CreateErrorResult(rawDocs);
            }

            var docs = FormatDocumentation(rawDocs);

            return new AiModuleResult
            {
                IsSuccess = true,
                Documentation = docs ?? "(Không có nội dung trả về từ AI module)",
                PromptTokens = promptTokens,
                CompletionTokens = completionTokens,
                TotalTokens = totalTokens,
            };
        }

        private static AiModuleResult CreateStubResult(AiModuleRequestItem item) =>
            new()
            {
                IsSuccess = true,
                Documentation = $"*(AI module chưa được cấu hình)*\n\n**File:** `{item.FileName}`",
                PromptTokens = 0,
                CompletionTokens = 0,
                TotalTokens = 0,
            };

        private static AiModuleResult CreateErrorResult(string errorMessage) =>
            new()
            {
                IsSuccess = false,
                ErrorMessage = errorMessage,
            };

        private static string? FormatDocumentation(string? rawDocumentation)
        {
            if (string.IsNullOrWhiteSpace(rawDocumentation))
                return rawDocumentation;

            var trimmed = rawDocumentation.Trim();
            if (!trimmed.StartsWith("{") && !trimmed.StartsWith("["))
                return trimmed;

            try
            {
                using var doc = JsonDocument.Parse(trimmed);
                if (doc.RootElement.ValueKind != JsonValueKind.Object)
                    return trimmed;

                var root = doc.RootElement;
                if (!root.TryGetProperty("documentation", out var documentation))
                    return trimmed;

                var sb = new StringBuilder();

                if (root.TryGetProperty("code", out var code))
                {
                    var name = GetStringProperty(code, "name");
                    if (!string.IsNullOrWhiteSpace(name))
                        sb.AppendLine($"## {name}");

                    if (code.TryGetProperty("parameters", out var parameters) &&
                        parameters.ValueKind == JsonValueKind.Array &&
                        parameters.GetArrayLength() > 0)
                    {
                        var parameterNames = parameters.EnumerateArray()
                            .Select(x => x.ValueKind == JsonValueKind.String ? x.GetString() : x.ToString())
                            .Where(x => !string.IsNullOrWhiteSpace(x));

                        sb.AppendLine();
                        sb.AppendLine($"**Tham số:** {string.Join(", ", parameterNames)}");
                    }

                    var returnType = GetStringProperty(code, "return_type");
                    if (!string.IsNullOrWhiteSpace(returnType))
                    {
                        sb.AppendLine();
                        sb.AppendLine($"**Kiểu trả về:** `{returnType}`");
                    }
                }

                var summary = GetStringProperty(documentation, "summary");
                if (!string.IsNullOrWhiteSpace(summary))
                {
                    sb.AppendLine();
                    sb.AppendLine("### Tóm tắt");
                    sb.AppendLine(summary);
                }

                if (documentation.TryGetProperty("args_doc", out var argsDoc) &&
                    argsDoc.ValueKind == JsonValueKind.Object &&
                    argsDoc.EnumerateObject().Any())
                {
                    sb.AppendLine();
                    sb.AppendLine("### Tham số");
                    foreach (var arg in argsDoc.EnumerateObject())
                    {
                        var value = arg.Value.ValueKind == JsonValueKind.String
                            ? arg.Value.GetString()
                            : arg.Value.ToString();
                        sb.AppendLine($"- `{arg.Name}`: {value}");
                    }
                }

                var returnDoc = GetStringProperty(documentation, "return_doc");
                if (!string.IsNullOrWhiteSpace(returnDoc))
                {
                    sb.AppendLine();
                    sb.AppendLine("### Giá trị trả về");
                    sb.AppendLine(returnDoc);
                }

                var formatted = sb.ToString().Trim();
                return string.IsNullOrWhiteSpace(formatted) ? trimmed : formatted;
            }
            catch (JsonException)
            {
                return trimmed;
            }
        }

        private static string? GetStringProperty(JsonElement element, string propertyName)
        {
            if (!element.TryGetProperty(propertyName, out var property) ||
                property.ValueKind is JsonValueKind.Null or JsonValueKind.Undefined)
                return null;

            return property.ValueKind == JsonValueKind.String ? property.GetString() : property.ToString();
        }
    }
}
