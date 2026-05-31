using Cdg.Core;

namespace Cdg.Dto
{
    public class AiChatMessageDto : BaseDto
    {
        public Guid SessionId { get; set; }
        public string? Role { get; set; }
        public string? Content { get; set; }
        public string? FileName { get; set; }
        public string? FilePath { get; set; }
        public int? PromptTokens { get; set; }
        public int? CompletionTokens { get; set; }
        public int? TotalTokens { get; set; }
    }
}
