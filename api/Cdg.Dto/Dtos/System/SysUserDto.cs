using Cdg.Core;
using Cdg.Domain.Models;

namespace Cdg.Dto
{
    public class SysUserDto : BaseDto
    {
        public string? UserName { get; set; } = null!;
        public string? HashPassword { get; set; } = null!;
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public string? FullName { get; set; }
        public string? AvatarUrl { get; set; }
        public bool? IsLock { get; set; }
        public bool? IsActive { get; set; }
        public bool? IsAdmin { get; set; }
        public Guid? SiteId { get; set; }
        public string? SitePath { get; set; }
        public DateTime? Birthday { get; set; }
        public bool? SexId { get; set; }
        public string? Address { get; set; }
        public string? IdToken { get; set; }
        public List<ActionLogDto>? ActionLogs { get; set; }
        public List<NotifycationDto>? NotifycationUserRoots { get; set; }
        public List<NotifycationDto>? NotifycationUserSends { get; set; } 
        public List<NotifycationDto>? NotifycationUsers { get; set; } 
        public List<SysUserPermissionDto>? SysUserPermissions { get; set; }
        public List<SysUserRoleDto>? SysUserRoles { get; set; } 
    }
}
