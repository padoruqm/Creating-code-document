namespace Cdg.Application.Services.Interfaces
{
    public interface IAiModuleService
    {
        Task<AiModuleResult> GenerateDocumentationAsync(string code, string fileName);
        Task<IReadOnlyList<AiModuleResult>> GenerateDocumentationBatchAsync(IReadOnlyList<AiModuleRequestItem> items);
    }

    public class AiModuleRequestItem
    {
        public required string Code { get; set; }
        public required string FileName { get; set; }
    }

    public class AiModuleResult
    {
        public bool IsSuccess { get; set; }
        public string? Documentation { get; set; }
        public string? ErrorMessage { get; set; }
        public int PromptTokens { get; set; }
        public int CompletionTokens { get; set; }
        public int TotalTokens { get; set; }
    }
}
