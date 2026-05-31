using System;
using System.Collections.Generic;

namespace Cdg.Domain.Models;

public partial class AiChatMessage
{
    public Guid Id { get; set; }

    public Guid SessionId { get; set; }

    public string Role { get; set; } = null!;

    public string? Content { get; set; }

    public string? FileName { get; set; }

    public string? FilePath { get; set; }

    public DateTime CreatedAt { get; set; }

    public int? PromptTokens { get; set; }

    public int? CompletionTokens { get; set; }

    public int? TotalTokens { get; set; }

    public virtual AiChatSession Session { get; set; } = null!;
}
