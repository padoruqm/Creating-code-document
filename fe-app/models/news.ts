import type { SysMasterData } from './master-data';

export interface SysNews {
  Id: string;
  MasterDataId?: string;
  Title?: string;
  Description?: string;
  Content?: string;
  Author?: string;
  ActiveAt?: string;
  View?: number;
  IsTypical?: boolean;
  IsShow?: boolean;
  IsCheck?: boolean;
  IsCensor?: boolean;
  MasterData?: SysMasterData | null;
  CreatedAt: string;
  IsChecked?: boolean;
}

export interface NewsQuery {
  Filter?: string;
  MasterDataId?: string;
  IsTypical?: boolean;
  IsShow?: boolean;
  IsCheck?: boolean;
  IsCensor?: boolean;
  Skip?: number;
  Take?: number;
}
