
import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";
import { RoleEntity } from "../role/role.entity";
import { UserEntity } from "../user/user.entity";

export class UserRoleEntity extends Entity {
  RoleId: string = null;
  UserId: string = null;
  SiteId?: string = null;
  SitePath?: string = null;

  User?: UserEntity = null;
  Role?: RoleEntity = null;

  constructor(entity: any = null) {
    super(entity);
  }
}

export class UserRoleSearchEntity extends FilterEntity {
  RoleId: string = null;
  UserId: string = null;
  SiteId?: string = null;
  SitePath?: string = null;

  User?: UserEntity = null;
  Role?: RoleEntity = null;

  constructor(filter: any = null) {
    super(filter);
  }
}
