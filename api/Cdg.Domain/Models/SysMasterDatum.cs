using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class SysMasterDatum
{
    public Guid Id { get; set; }

    public string Code { get; set; } = null!;

    public DateTime CreatedAt { get; set; }

    public string? Name { get; set; }

    public string? Type { get; set; }

    public string? Value { get; set; }

    public string? Description { get; set; }

    public Guid? ParentId { get; set; }

    public Guid? MainId { get; set; }

    public bool? IsMain { get; set; }

    public bool? IsParent { get; set; }

    public bool? IsActive { get; set; }

    public decimal? Index { get; set; }

    public virtual ICollection<SysMasterDatum> InverseMain { get; set; } = new List<SysMasterDatum>();

    public virtual ICollection<SysMasterDatum> InverseParent { get; set; } = new List<SysMasterDatum>();

    public virtual SysMasterDatum? Main { get; set; }

    public virtual SysMasterDatum? Parent { get; set; }

    public virtual ICollection<SysFeedback> SysFeedbackStatuses { get; set; } = new List<SysFeedback>();

    public virtual ICollection<SysFeedback> SysFeedbackTargetTypes { get; set; } = new List<SysFeedback>();

    public virtual ICollection<SysFeedback> SysFeedbackTypes { get; set; } = new List<SysFeedback>();

    public virtual ICollection<SysNew> SysNews { get; set; } = new List<SysNew>();
}
