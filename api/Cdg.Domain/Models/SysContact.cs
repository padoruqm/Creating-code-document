using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class SysContact
{
    public Guid Id { get; set; }

    public string FullName { get; set; } = null!;

    public string Email { get; set; } = null!;

    public string? PhoneNumber { get; set; }

    public decimal? Topic { get; set; }

    public string Content { get; set; } = null!;

    public DateTime CreatedAt { get; set; }
}
