import type { SysMasterData } from './master-data';

export interface SysFeedback {
  Id: string;
  UserId?: string;
  GuestKey?: string;
  FullName?: string;
  Email?: string;
  PhoneNumber?: string;
  Title?: string;
  Content?: string;
  Star?: number;
  IsRecommend?: boolean;
  TypeId?: string;
  StatusId?: string;
  TargetTypeId?: string;
  TargetId?: string;
  IsShowPortal?: boolean;
  IsAnonymous?: boolean;
  DisplayOrder?: number;
  Type?: SysMasterData | null;
  Status?: SysMasterData | null;
  TargetType?: SysMasterData | null;
  CreatedAt: string;
  IsChecked?: boolean;
}

export interface FeedbackQuery {
  Filter?: string;
  UserId?: string;
  TypeId?: string;
  StatusId?: string;
  TargetTypeId?: string;
  TargetId?: string;
  IsShowPortal?: boolean;
  IsRecommend?: boolean;
  IsAnonymous?: boolean;
  Star?: number;
  Skip?: number;
  Take?: number;
}
