namespace Cdg.Core
{
    public class BaseQuery
    {
        public Guid? Id { get; set; }

        public Guid? CurrentUserId { get; set; }

        public string? Filter { get; set; }

        public int Skip { get; set; } = 0;

        public int Take { get; set; } = int.MaxValue;

        public bool? IsCombo { get; set; }
    }
}