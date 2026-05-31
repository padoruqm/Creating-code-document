
export class Entity {
  Id?: string;
  CreatedAt?: Date;
  CreatedBy?: string;
  UpdateAt?: Date;
  UpdateBy?: string;
  SiteId?: string;

  IsEdit?: boolean;
  IsSelected?: boolean;
  IsActive?: boolean = true;
  IsChecked?: boolean;
  IsExpand?: boolean = true;
  IsHighlighted?: boolean = false;

  Errors?: any;
  Name?: string;
  Filter?: string;
  Data?: any;
  Count?: number;

  Ids?: string[];
  IsActiveObj: any = null;

  constructor(e?: Partial<Entity>) {
    if (e != undefined && e != null) {
      Object.assign(this, e);
    }
  }
}
