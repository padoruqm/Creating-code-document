using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class SysUser
{
    public Guid Id { get; set; }

    public string UserName { get; set; } = null!;

    public string HashPassword { get; set; } = null!;

    public string? Email { get; set; }

    public string? PhoneNumber { get; set; }

    public string? FullName { get; set; }

    public string? AvatarUrl { get; set; }

    public bool IsLock { get; set; }

    public bool IsActive { get; set; }

    public bool IsAdmin { get; set; }

    public Guid? SiteId { get; set; }

    public string? SitePath { get; set; }

    public DateTime CreatedAt { get; set; }

    public Guid CreatedBy { get; set; }

    public DateTime? UpdateAt { get; set; }

    public Guid? UpdateBy { get; set; }

    public DateTime? Birthday { get; set; }

    public bool? SexId { get; set; }

    public string? Address { get; set; }

    public virtual ICollection<ActionLog> ActionLogs { get; set; } = new List<ActionLog>();

    public virtual ICollection<Notifycation> NotifycationUserRoots { get; set; } = new List<Notifycation>();

    public virtual ICollection<Notifycation> NotifycationUserSends { get; set; } = new List<Notifycation>();

    public virtual ICollection<Notifycation> NotifycationUsers { get; set; } = new List<Notifycation>();

    public virtual ICollection<SysFeedback> SysFeedbacks { get; set; } = new List<SysFeedback>();

    public virtual ICollection<SysOtpCode> SysOtpCodes { get; set; } = new List<SysOtpCode>();

    public virtual ICollection<SysUserPermission> SysUserPermissions { get; set; } = new List<SysUserPermission>();

    public virtual ICollection<SysUserRole> SysUserRoles { get; set; } = new List<SysUserRole>();
}
