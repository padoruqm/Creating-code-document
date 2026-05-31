using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class SysOtpCode
{
    public Guid Id { get; set; }

    public Guid UserId { get; set; }

    public string Email { get; set; } = null!;

    public string Purpose { get; set; } = null!;

    public string OtpHash { get; set; } = null!;

    public DateTime ExpiredAt { get; set; }

    public DateTime? UsedAt { get; set; }

    public DateTime? InvalidatedAt { get; set; }

    public int AttemptCount { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual SysUser User { get; set; } = null!;
}
