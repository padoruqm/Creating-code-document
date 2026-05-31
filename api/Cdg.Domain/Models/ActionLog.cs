using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class ActionLog
{
    public Guid Id { get; set; }

    public Guid UserId { get; set; }

    public string UserName { get; set; } = null!;

    public string? Action { get; set; }

    public string Message { get; set; } = null!;

    public DateTime CreatedAt { get; set; }

    public Guid CreatedBy { get; set; }

    public DateTime? UpdateAt { get; set; }

    public Guid? UpdateBy { get; set; }

    public virtual SysUser User { get; set; } = null!;
}
