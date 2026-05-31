using Cdg.Core;
using Cdg.Domain.Models;

namespace Cdg.Dto
{
    public class NotifycationDto : BaseDto
    {
        public Guid? UserId { get; set; }
        public Guid? UserSendId { get; set; }
        public Guid? UserRootId { get; set; }
        public string? Title { get; set; }
        public string? Content { get; set; }
        public string? Path { get; set; }
        public bool? IsRead { get; set; }
        public string? Module { get; set; }
        public decimal? ModuleId { get; set; }
        public SysUserDto? User { get; set; } = null!;
        public SysUserDto? UserRoot { get; set; }
        public SysUserDto? UserSend { get; set; }
    }
}
