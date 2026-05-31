using Cdg.Core;

namespace Cdg.Dto
{
    public class SysUserRoleDto : BaseDto
    {
        public Guid? RoleId { get; set; }
        public Guid? UserId { get; set; }
        public Guid? SiteId { get; set; }
        public string? SitePath { get; set; }
        public SysRoleDto? Role { get; set; } = null!;
        public SysUserDto? User { get; set; } = null!;
    }
}
