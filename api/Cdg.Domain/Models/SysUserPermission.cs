using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class SysUserPermission
{
    public Guid Id { get; set; }

    public Guid PermissionId { get; set; }

    public Guid UserId { get; set; }

    public Guid? SiteId { get; set; }

    public string? SitePath { get; set; }

    public DateTime CreatedAt { get; set; }

    public Guid CreatedBy { get; set; }

    public virtual SysPermission Permission { get; set; } = null!;

    public virtual SysUser User { get; set; } = null!;
}
