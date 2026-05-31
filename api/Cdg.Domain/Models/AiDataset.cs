using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class AiDataset
{
    public Guid Id { get; set; }

    public string? Name { get; set; }

    public string? Description { get; set; }

    public string? ProgrammingLanguage { get; set; }

    public string? Status { get; set; }

    public int? TotalElements { get; set; }

    public DateTime CreatedAt { get; set; }

    public Guid CreatedBy { get; set; }

    public virtual ICollection<AiDatasetItem> AiDatasetItems { get; set; } = new List<AiDatasetItem>();

    public virtual ICollection<AiDatasetUnlabeled> AiDatasetUnlabeleds { get; set; } = new List<AiDatasetUnlabeled>();
}
