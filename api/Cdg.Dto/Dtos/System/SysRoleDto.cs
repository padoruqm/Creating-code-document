using Cdg.Core;

namespace Cdg.Dto
{
    public class SysRoleDto : BaseDto
    {
        public string? Code { get; set; } = null!;
        public string? Name { get; set; } = null!;
        public string? Description { get; set; }
        public bool? IsActive { get; set; }
        public Guid? SiteId { get; set; }
        public string? SitePath { get; set; }
        public List<SysRoleMenuDto>? SysRoleMenus { get; set; }
        public List<SysUserRoleDto>? SysUserRoles { get; set; }
    }
}
