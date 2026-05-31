namespace Cdg.Core
{
    public class BaseCommand
    {
        public Guid? Id { get; set; }

        public Guid? CurrentUserId { get; set; }

        public DateTime? UpdateAt { get; set; }

        public Guid? UpdateBy { get; set; }

        public DateTime? CreatedAt { get; set; }

        public Guid? CreatedBy { get; set; }
    }
}