using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class SysNew
{
    public Guid Id { get; set; }

    public Guid MasterDataId { get; set; }

    public DateTime ActiveAt { get; set; }

    public string Author { get; set; } = null!;

    public int? View { get; set; }

    public bool IsTypical { get; set; }

    public bool? IsShow { get; set; }

    public bool? IsCheck { get; set; }

    public bool? IsCensor { get; set; }

    public DateTime CreatedAt { get; set; }

    public Guid CreatedBy { get; set; }

    public DateTime? UpdateAt { get; set; }

    public Guid? UpdateBy { get; set; }

    public string Content { get; set; } = null!;

    public string Title { get; set; } = null!;

    public string Description { get; set; } = null!;

    public virtual SysMasterDatum MasterData { get; set; } = null!;
}
