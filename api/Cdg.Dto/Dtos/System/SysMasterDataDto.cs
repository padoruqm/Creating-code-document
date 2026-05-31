using Cdg.Core;

namespace Cdg.Dto
{
    public class SysMasterDataDto : BaseDto
    {
        public string? Code { get; set; } = null!;
        public string? Name { get; set; }
        public string? Type { get; set; }
        public string? Value { get; set; }
        public string? Description { get; set; }
        public Guid? ParentId { get; set; }
        public Guid? MainId { get; set; }
        public bool? IsMain { get; set; }
        public bool? IsParent { get; set; }
        public bool? IsActive { get; set; }
        public decimal? Index { get; set; }
        public List<SysMasterDataDto>? InverseMain { get; set; } 
        public List<SysMasterDataDto>? InverseParent { get; set; } 
        public SysMasterDataDto? Main { get; set; }
        public SysMasterDataDto? Parent { get; set; }
    }
}
