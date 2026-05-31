using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class AiDatasetItem
{
    public Guid Id { get; set; }

    public Guid? DatasetId { get; set; }

    public string? Prompt { get; set; }

    public string? Completion { get; set; }

    public string? AstSchema { get; set; }

    public string? SourceUrl { get; set; }

    public int? TokenCount { get; set; }

    public string? CodeElementType { get; set; }

    public bool? IsVerified { get; set; }

    public DateTime? CreatedAt { get; set; }

    public virtual AiDatasetItemViDoc? AiDatasetItemViDoc { get; set; }

    public virtual AiDataset? Dataset { get; set; }
}
