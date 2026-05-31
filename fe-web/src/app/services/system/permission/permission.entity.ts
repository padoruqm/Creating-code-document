import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";
import { PermissionFunctionEntity } from "../permission-function/permission-function.entity";
import { UserPermissionEntity } from "../user-permission/user-permission.entity";

export class PermissionEntity extends Entity {
  Code: string = null;
  Name: string = null;
  Description: string = null;
  IsActive: boolean = null;
  SiteId: string = null;
  SitePath: string = null;

  SysPermissionFunctions: PermissionFunctionEntity[] = [];
  SysUserPermissions: UserPermissionEntity[] = [];

  constructor(entity: any = null) {
    super(entity);
  }
}

export class PermissionSearchEntity extends FilterEntity {
  Code: string = null;
  Name: string = null;
  Description: string = null;
  IsActive: boolean = null;
  SiteId: string = null;
  SitePath: string = null;
  FunctionId: string = null;

  constructor(filter: any = null) {
    super(filter);
  }
}
