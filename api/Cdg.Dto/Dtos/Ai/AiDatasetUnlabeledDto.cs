using Cdg.Core;

namespace Cdg.Dto
{
    public class AiDatasetUnlabeledDto : BaseDto
    {
        public Guid? DatasetId { get; set; }
        public string? RawCode { get; set; }
        public string? AstSchema { get; set; }
        public string? SourceUrl { get; set; }
        public int? TokenCount { get; set; }
        public string? CodeElementType { get; set; }
        public string? Reason { get; set; }
        public AiDatasetDto? Dataset { get; set; }
    }
}
