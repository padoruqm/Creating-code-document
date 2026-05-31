using Cdg.Core;
using Cdg.Domain.Models;

namespace Cdg.Dto
{
    public class SysFunctionOperationDto : BaseDto
    {
        public Guid? FunctionId { get; set; }
        public Guid? OperationId { get; set; }
        public Guid? SiteId { get; set; }
        public string? SitePath { get; set; }
        public SysFunctionDto? Function { get; set; } = null!;
        public SysOperationDto? Operation { get; set; } = null!;
    }
}
