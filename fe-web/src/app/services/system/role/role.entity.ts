import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";
import { PermissionEntity } from "../permission/permission.entity";
import { UserRoleEntity } from "../user-role/user-role.entity";

export class RoleEntity extends Entity {
  Code: string = null;
  Name: string = null;
  Description: string = null;
  IsActive: boolean = null;
  SiteId: string = null;
  SitePath: string = null;

  Permissions: PermissionEntity[] = [];
  UserRoles: UserRoleEntity[] = [];
  constructor(entity: any = null) {
    super(entity);
  }
}


export class RoleSearchEntity extends FilterEntity {
  ModuleId: string = null;
  Code: string = null;
  Name: string = null;
  Description: string = null;

  constructor(filter: any = null) {
    super(filter);
  }
}
