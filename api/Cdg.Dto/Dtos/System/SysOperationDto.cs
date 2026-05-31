using Cdg.Core;

namespace Cdg.Dto
{
    public class SysOperationDto : BaseDto
    {
        public string? Code { get; set; } = null!;
        public string? Name { get; set; } = null!;
        public string? Description { get; set; }
        public bool? IsActive { get; set; }
        public string? Method { get; set; }
        public string? Api { get; set; }
        public decimal? Type { get; set; }
        public Guid? SiteId { get; set; }
        public string? SitePath { get; set; }
        public List<SysFunctionOperationDto>? SysFunctionOperations { get; set; }
    }
}
