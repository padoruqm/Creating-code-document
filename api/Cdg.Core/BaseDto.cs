using System;

namespace Cdg.Core
{
    public class BaseDto
    {
        public Guid Id { get; set; }

        public bool? IsChecked { get; set; }

        public DateTime CreatedAt { get; set; }

        public Guid CreatedBy { get; set; }

        public DateTime? UpdateAt { get; set; }

        public Guid? UpdateBy { get; set; }
    }
}