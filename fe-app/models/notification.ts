/** Khớp với NotifycationDto.cs */
export interface Notification {
  Id: string;
  Title?: string;
  Content?: string;
  Path?: string;
  Module?: string;
  IsRead?: boolean;
  UserId?: string;
  UserRootId?: string;
  CreatedAt: string;
}

export interface NotificationQuery {
  UserId?: string;
  IsRead?: boolean;
  Skip?: number;
  Take?: number;
}
