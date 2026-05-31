using Cdg.Core;
using Cdg.Domain.Models;

namespace Cdg.Dto
{
    public class SysFunctionDto : BaseDto
    {
        public string? Code { get; set; } = null!;
        public string? Name { get; set; } = null!;
        public string? Description { get; set; }
        public bool? IsActive { get; set; }
        public Guid? SiteId { get; set; }
        public string? SitePath { get; set; }
        public List<SysFunctionOperationDto>? SysFunctionOperations { get; set; } 
        public List<SysPermissionFunctionDto>? SysPermissionFunctions { get; set; } 
    }
}
