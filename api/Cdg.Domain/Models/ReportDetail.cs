using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class ReportDetail
{
    public Guid Id { get; set; }

    public Guid ReportId { get; set; }

    public string Indicator { get; set; } = null!;

    public string IndicatorName { get; set; } = null!;

    public decimal? Value { get; set; }

    public string? Unit { get; set; }

    public string? Note { get; set; }

    public decimal? OrderIndex { get; set; }

    public virtual Report Report { get; set; } = null!;
}
