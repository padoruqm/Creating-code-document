export interface SysMasterData {
  Id: string;
  Code?: string;
  Name?: string;
  Type?: string;
  Value?: string;
  Description?: string;
  ParentId?: string;
  MainId?: string;
  IsMain?: boolean;
  IsParent?: boolean;
  IsActive?: boolean;
  Index?: number;
  Parent?: SysMasterData | null;
  Main?: SysMasterData | null;
  InverseParent?: SysMasterData[];
  InverseMain?: SysMasterData[];
  CreatedAt: string;
  IsChecked?: boolean;
}

export interface MasterDataQuery {
  Filter?: string;
  Code?: string;
  Name?: string;
  Type?: string;
  Value?: string;
  ParentId?: string;
  MainId?: string;
  IsParent?: boolean;
  IsMain?: boolean;
  IsActive?: boolean;
  Skip?: number;
  Take?: number;
}
