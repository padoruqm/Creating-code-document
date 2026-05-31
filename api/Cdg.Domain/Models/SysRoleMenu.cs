using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class SysRoleMenu
{
    public Guid Id { get; set; }

    public Guid RoleId { get; set; }

    public Guid MenuId { get; set; }

    public string? Method { get; set; }

    public bool All { get; set; }

    public bool Get { get; set; }

    public bool Post { get; set; }

    public bool Put { get; set; }

    public bool Delete { get; set; }

    public bool Approval { get; set; }

    public bool Reject { get; set; }

    public bool Export { get; set; }

    public bool Import { get; set; }

    public bool Print { get; set; }

    public Guid? SiteId { get; set; }

    public string? SitePath { get; set; }

    public DateTime CreatedAt { get; set; }

    public Guid CreatedBy { get; set; }

    public virtual SysMenu Menu { get; set; } = null!;

    public virtual SysRole Role { get; set; } = null!;
}
