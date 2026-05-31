using Cdg.Core;

namespace Cdg.Dto
{
    public class AiChatSessionDto : BaseDto
    {
        public Guid? UserId { get; set; }
        public Guid? GuestKey { get; set; }
        public string? Title { get; set; }
        public List<AiChatMessageDto>? AiChatMessages { get; set; }
    }
}
