using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class ErrorLog
{
    public Guid Id { get; set; }

    public string? Action { get; set; }

    public string? Message { get; set; }

    public string? InnerException { get; set; }

    public DateTime CreatedAt { get; set; }
}
