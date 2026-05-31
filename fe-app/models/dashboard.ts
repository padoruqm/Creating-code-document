export interface DailyCount {
  Date: string;
  Count: number;
}

export interface DayOfWeekCount {
  Day: string;
  Count: number;
}

export interface TopUser {
  Name: string;
  Count: number;
}

export interface DashboardStats {
  TotalUsers: number;
  TotalSessions: number;
  TotalFiles: number;
  TodaySessions: number;
  SessionsPerDay: DailyCount[];
  FilesPerDayOfWeek: DayOfWeekCount[];
  GuestSessions: number;
  LoggedInSessions: number;
  TopUsers: TopUser[];
}
