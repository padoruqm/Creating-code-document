using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class AiDatasetUnlabeled
{
    public Guid Id { get; set; }

    public Guid? DatasetId { get; set; }

    public string? RawCode { get; set; }

    public string? AstSchema { get; set; }

    public string? SourceUrl { get; set; }

    public int? TokenCount { get; set; }

    public string? CodeElementType { get; set; }

    public string? Reason { get; set; }

    public DateTime? CreatedAt { get; set; }

    public virtual AiDataset? Dataset { get; set; }
}
