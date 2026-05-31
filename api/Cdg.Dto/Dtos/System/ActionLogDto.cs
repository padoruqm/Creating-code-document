using Cdg.Core;
using Cdg.Domain.Models;

namespace Cdg.Dto
{
    public class ActionLogDto : BaseDto
    {
        public Guid? UserId { get; set; }
        public string? UserName { get; set; } = null!;
        public string? Action { get; set; }
        public string? Message { get; set; } = null!;
        public SysUserDto? User { get; set; } = null!;
    }
}
