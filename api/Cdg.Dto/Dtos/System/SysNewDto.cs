using Cdg.Core;

namespace Cdg.Dto
{
    public class SysNewDto : BaseDto
    {
        public Guid MasterDataId { get; set; }
        public string Title { get; set; } = null!;
        public string Description { get; set; } = null!;
        public string Content { get; set; } = null!;
        public string Author { get; set; } = null!;
        public DateTime ActiveAt { get; set; }
        public int? View { get; set; }
        public bool IsTypical { get; set; }
        public bool? IsShow { get; set; }
        public bool? IsCheck { get; set; }
        public bool? IsCensor { get; set; }
        public SysMasterDataDto? MasterData { get; set; }
    }
}
