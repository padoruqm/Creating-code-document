using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class SysMenu
{
    public Guid Id { get; set; }

    public string? Code { get; set; }

    public string Name { get; set; } = null!;

    public string? Description { get; set; }

    public bool IsActive { get; set; }

    public string? Route { get; set; }

    public string? Icon { get; set; }

    public string? Api { get; set; }

    public decimal? Module { get; set; }

    public decimal? Order { get; set; }

    public bool IsParent { get; set; }

    public bool IsShow { get; set; }

    public bool IsCheck { get; set; }

    public bool IsPermit { get; set; }

    public bool IsExternal { get; set; }

    public Guid? ParentId { get; set; }

    public string? Target { get; set; }

    public Guid? SiteId { get; set; }

    public string? SitePath { get; set; }

    public DateTime CreatedAt { get; set; }

    public Guid CreatedBy { get; set; }

    public DateTime? UpdateAt { get; set; }

    public Guid? UpdateBy { get; set; }

    public virtual ICollection<SysMenu> InverseParent { get; set; } = new List<SysMenu>();

    public virtual SysMenu? Parent { get; set; }

    public virtual ICollection<SysRoleMenu> SysRoleMenus { get; set; } = new List<SysRoleMenu>();
}
