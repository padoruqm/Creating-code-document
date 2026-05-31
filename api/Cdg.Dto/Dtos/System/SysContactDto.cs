using Cdg.Core;

namespace Cdg.Dto
{
    public class SysContactDto : BaseDto
    {
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public decimal? Topic { get; set; }
        public string? Content { get; set; }
    }
}
