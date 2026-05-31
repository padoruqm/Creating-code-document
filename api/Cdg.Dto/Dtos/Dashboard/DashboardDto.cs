namespace Cdg.Dto
{
    public class DashboardDto
    {
        public int TotalSessions  { get; set; }
        public int TotalFiles     { get; set; }
        public int TotalUsers     { get; set; }
        public int TodaySessions  { get; set; }

        public List<DailyCountDto>      SessionsPerDay    { get; set; } = new();
        public List<DayOfWeekCountDto>  FilesPerDayOfWeek { get; set; } = new();

        public int GuestSessions     { get; set; }
        public int LoggedInSessions  { get; set; }

        public List<TopUserDto> TopUsers { get; set; } = new();
    }

    public class DailyCountDto
    {
        public string Date  { get; set; } = "";  // "dd/MM"
        public int    Count { get; set; }
    }

    public class DayOfWeekCountDto
    {
        public string Day   { get; set; } = "";  // "CN", "T2" .. "T7"
        public int    Count { get; set; }
    }

    public class TopUserDto
    {
        public string Name  { get; set; } = "";
        public int    Count { get; set; }
    }
}
