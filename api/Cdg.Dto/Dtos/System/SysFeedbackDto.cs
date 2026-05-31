using Cdg.Core;

namespace Cdg.Dto
{
    public class SysFeedbackDto : BaseDto
    {
        public Guid? UserId { get; set; }
        public Guid? GuestKey { get; set; }
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public string? Title { get; set; }
        public string? Content { get; set; }
        public decimal Star { get; set; }
        public bool? IsRecommend { get; set; }
        public Guid? TypeId { get; set; }
        public Guid? StatusId { get; set; }
        public Guid? TargetTypeId { get; set; }
        public Guid? TargetId { get; set; }
        public bool? IsShowPortal { get; set; }
        public bool? IsAnonymous { get; set; }
        public decimal? DisplayOrder { get; set; }

        public SysMasterDataDto? Type { get; set; }
        public SysMasterDataDto? Status { get; set; }
        public SysMasterDataDto? TargetType { get; set; }
    }
}
