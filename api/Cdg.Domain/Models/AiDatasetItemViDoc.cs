using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class AiDatasetItemViDoc
{
    public Guid Id { get; set; }

    public Guid OriginalItemId { get; set; }

    public Guid? DatasetId { get; set; }

    public string? Prompt { get; set; }

    public string? AstSchemaVi { get; set; }

    public string? GeneratedBy { get; set; }

    public string? ReviewStatus { get; set; }

    public DateTime? CreatedAt { get; set; }

    public virtual AiDatasetItem OriginalItem { get; set; } = null!;
}
