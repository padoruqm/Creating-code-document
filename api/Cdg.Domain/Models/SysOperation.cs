using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class SysOperation
{
    public Guid Id { get; set; }

    public string Code { get; set; } = null!;

    public string Name { get; set; } = null!;

    public string? Description { get; set; }

    public bool IsActive { get; set; }

    public string? Method { get; set; }

    public string? Api { get; set; }

    public decimal? Type { get; set; }

    public Guid? SiteId { get; set; }

    public string? SitePath { get; set; }

    public DateTime CreatedAt { get; set; }

    public Guid CreatedBy { get; set; }

    public DateTime? UpdateAt { get; set; }

    public Guid? UpdateBy { get; set; }

    public virtual ICollection<SysFunctionOperation> SysFunctionOperations { get; set; } = new List<SysFunctionOperation>();
}
