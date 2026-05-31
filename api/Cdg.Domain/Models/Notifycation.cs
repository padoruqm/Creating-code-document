using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class Notifycation
{
    public Guid Id { get; set; }

    public Guid UserId { get; set; }

    public Guid? UserSendId { get; set; }

    public Guid? UserRootId { get; set; }

    public string? Title { get; set; }

    public string? Content { get; set; }

    public string? Path { get; set; }

    public bool? IsRead { get; set; }

    public string? Module { get; set; }

    public decimal? ModuleId { get; set; }

    public Guid CreatedBy { get; set; }

    public DateTime CreatedAt { get; set; }

    public Guid? UpdateBy { get; set; }

    public DateTime? UpdateAt { get; set; }

    public virtual SysUser User { get; set; } = null!;

    public virtual SysUser? UserRoot { get; set; }

    public virtual SysUser? UserSend { get; set; }
}
