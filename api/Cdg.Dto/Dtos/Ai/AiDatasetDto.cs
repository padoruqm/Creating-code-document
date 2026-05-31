using Cdg.Core;

namespace Cdg.Dto
{
    public class AiDatasetDto : BaseDto
    {
        public string? Name { get; set; }
        public string? Description { get; set; }
        public string? ProgrammingLanguage { get; set; }
        public string? Status { get; set; }
        public int? TotalElements { get; set; }
        public List<AiDatasetItemDto>? AiDatasetItems { get; set; } 
        public List<AiDatasetUnlabeledDto>? AiDatasetUnlabeleds { get; set; }
    }
}
