using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class SysPermissionFunction
{
    public Guid Id { get; set; }

    public Guid PermissionId { get; set; }

    public Guid FunctionId { get; set; }

    public Guid? SiteId { get; set; }

    public string? SitePath { get; set; }

    public DateTime CreatedAt { get; set; }

    public Guid CreatedBy { get; set; }

    public virtual SysFunction Function { get; set; } = null!;

    public virtual SysPermission Permission { get; set; } = null!;
}
