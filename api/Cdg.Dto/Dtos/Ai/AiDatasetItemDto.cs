using Cdg.Core;

namespace Cdg.Dto
{
    public class AiDatasetItemDto : BaseDto
    {
        public Guid? DatasetId { get; set; }
        public string? Prompt { get; set; }
        public string? Completion { get; set; }
        public string? AstSchema { get; set; }
        public string? SourceUrl { get; set; }
        public int? TokenCount { get; set; }
        public string? CodeElementType { get; set; }
        public bool? IsVerified { get; set; }
        public AiDatasetDto? Dataset { get; set; }
    }
}
