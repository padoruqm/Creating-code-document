using Cdg.Core;

namespace Cdg.Dto
{
    public class SysParamDto : BaseDto
    {
        public string? Code { get; set; } = null!;
        public string? Name { get; set; } = null!;
        public string? Value { get; set; }
        public string? Description { get; set; }
    }
}
