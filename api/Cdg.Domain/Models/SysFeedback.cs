using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class SysFeedback
{
    public Guid Id { get; set; }

    public Guid? UserId { get; set; }

    public Guid? GuestKey { get; set; }

    public string? FullName { get; set; }

    public string? Email { get; set; }

    public string? PhoneNumber { get; set; }

    public string? Title { get; set; }

    public string Content { get; set; } = null!;

    public decimal Star { get; set; }

    public bool? IsRecommend { get; set; }

    public Guid? TypeId { get; set; }

    public Guid? StatusId { get; set; }

    public Guid? TargetTypeId { get; set; }

    public Guid? TargetId { get; set; }

    public bool? IsShowPortal { get; set; }

    public bool? IsAnonymous { get; set; }

    public decimal? DisplayOrder { get; set; }

    public DateTime CreatedAt { get; set; }

    public Guid CreatedBy { get; set; }

    public DateTime? UpdateAt { get; set; }

    public Guid? UpdateBy { get; set; }

    public virtual SysMasterDatum? Status { get; set; }

    public virtual SysMasterDatum? TargetType { get; set; }

    public virtual SysMasterDatum? Type { get; set; }

    public virtual SysUser? User { get; set; }
}
