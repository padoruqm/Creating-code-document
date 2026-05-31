using Cdg.Core;

namespace Cdg.Dto
{
    public class ErrorLogDto : BaseDto
    {
        public string? Action { get; set; }
        public string? Message { get; set; }
        public string? InnerException { get; set; }
    }
}
