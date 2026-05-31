using Cdg.Core;

namespace Cdg.Dto
{
    public class SysMenuDto : BaseDto
    {
        public string? Code { get; set; }
        public string? Name { get; set; } = null!;
        public string? Description { get; set; }
        public bool? IsActive { get; set; }
        public string? Route { get; set; }
        public string? Icon { get; set; }
        public string? Api { get; set; }
        public decimal? Module { get; set; }
        public decimal? Order { get; set; }
        public bool? IsParent { get; set; }
        public bool? IsShow { get; set; }
        public bool? IsCheck { get; set; }
        public bool? IsPermit { get; set; }
        public bool? IsExternal { get; set; }
        public Guid? ParentId { get; set; }
        public string? Target { get; set; }
        public Guid? SiteId { get; set; }
        public string? SitePath { get; set; }
        public List<SysMenuDto>? InverseParent { get; set; }
        public SysMenuDto? Parent { get; set; }
        public List<SysRoleMenuDto>? SysRoleMenus { get; set; }
    }
}
