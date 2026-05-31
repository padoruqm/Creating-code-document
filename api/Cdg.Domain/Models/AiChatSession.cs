using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class AiChatSession
{
    public Guid Id { get; set; }

    public Guid? UserId { get; set; }

    public Guid? GuestKey { get; set; }

    public string Title { get; set; } = null!;

    public DateTime CreatedAt { get; set; }

    public DateTime? UpdateAt { get; set; }

    public virtual ICollection<AiChatMessage> AiChatMessages { get; set; } = new List<AiChatMessage>();
}
