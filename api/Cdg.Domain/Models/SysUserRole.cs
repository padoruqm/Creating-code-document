using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class SysUserRole
{
    public Guid Id { get; set; }

    public Guid RoleId { get; set; }

    public Guid UserId { get; set; }

    public Guid? SiteId { get; set; }

    public string? SitePath { get; set; }

    public DateTime CreatedAt { get; set; }

    public Guid CreatedBy { get; set; }

    public virtual SysRole Role { get; set; } = null!;

    public virtual SysUser User { get; set; } = null!;
}
