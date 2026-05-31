using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class AiDatasetItemGeneratedV2
{
    public Guid Id { get; set; }

    public Guid OriginalItemId { get; set; }

    public Guid? DatasetId { get; set; }

    public string? GeneratedArgDoc { get; set; }

    public string? GeneratedReturnDoc { get; set; }

    public string? FullAstSchema { get; set; }

    public string? GeneratedBy { get; set; }

    public DateTime? GeneratedAt { get; set; }

    public string? ReviewStatus { get; set; }

    public virtual AiDataset? Dataset { get; set; }

    public virtual AiDatasetItem OriginalItem { get; set; } = null!;
}
