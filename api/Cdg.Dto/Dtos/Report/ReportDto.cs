using Cdg.Core;

namespace Cdg.Dto
{
    public class ReportDetailDto : BaseDto
    {
        public Guid ReportId { get; set; }
        public string? Indicator { get; set; }
        public string? IndicatorName { get; set; }
        public decimal? Value { get; set; }
        public string? Unit { get; set; }
        public string? Note { get; set; }
        public decimal? OrderIndex { get; set; }
    }

    public class ReportDto : BaseDto
    {
        public string? Code { get; set; }
        public string? Name { get; set; }
        public decimal TypeReport { get; set; }
        public decimal? Period { get; set; }
        public decimal Year { get; set; }
        public decimal Status { get; set; }
        public string? Note { get; set; }
        public DateTime? SubmittedAt { get; set; }
        public Guid? SubmittedBy { get; set; }
        public List<ReportDetailDto> ReportDetails { get; set; } = new();
    }
}
