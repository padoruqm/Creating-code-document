export class DailyCountDto {
  Date: string  = '';
  Count: number = 0;
}

export class DayOfWeekCountDto {
  Day: string   = '';
  Count: number = 0;
}

export class TopUserDto {
  Name: string  = '';
  Count: number = 0;
}

export class DashboardDto {
  TotalSessions:    number = 0;
  TotalFiles:       number = 0;
  TotalUsers:       number = 0;
  TodaySessions:    number = 0;

  SessionsPerDay:   DailyCountDto[]    = [];
  FilesPerDayOfWeek: DayOfWeekCountDto[] = [];

  GuestSessions:    number = 0;
  LoggedInSessions: number = 0;

  TopUsers: TopUserDto[] = [];
}
