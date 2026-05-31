import { CommonEntity } from "../../common";
import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";
import { PermissionEntity } from "../permission/permission.entity";

export class MenuEntity extends Entity {
  Code: string = null;
  Name: string = null;
  Description: string = null;
  IsActive: boolean = null;
  Route: string = null;
  Icon: string = null;
  Api: string = null;
  Module: number = null;
  Order: number = null;
  IsParent: boolean = null;
  IsShow: boolean = null;
  IsCheck: boolean = null;
  IsPermit: boolean = null;
  IsExternal: boolean = null;
  ParentId: string = null;
  Target: string = null;
  SiteId: string = null;
  SitePath: string = null;
  IsChildren: boolean = null;
  ModuleCommon: CommonEntity = null;
  Level?: number = null;

  Parent: MenuEntity = null;
  InverseParent: MenuEntity[] = [];
  SysPermissions: PermissionEntity[] = [];
  constructor(entity: any = null) {
    super(entity);
  }
}

export class MenuSearchEntity extends FilterEntity {
  Code: string = null;
  Name: string = null;
  Route: string = null;
  Icon: string = null;
  ParentId: string = null;
  IsParent: boolean = null;
  IsShow: boolean = null;
  IsCheck: boolean = null;
  IsChildren: boolean = null;
  Api: string = null;
  Module: number = null;
  ModuleCommon: CommonEntity = null;
  Order: number = null;
  Parent: MenuEntity = null;
  RoleId: string = null;

  constructor(filter: any = null) {
    super(filter);
  }
}
