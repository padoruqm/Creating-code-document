import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";
import { PermissionEntity } from "../permission/permission.entity";
import { UserEntity } from "../user/user.entity";

export class UserPermissionEntity extends Entity{
    PermissionId?: string = null;
    UserId?: string = null;
    SiteId?: string = null;
    SitePath?: string = null;

    Permission?: PermissionEntity = null;
    User?: UserEntity = null; 

    constructor(entity: any = null) {
        super(entity);
    }
}


export class UserPermissionSearchEntity extends FilterEntity{
    PermissionId?: string = null;
    UserId?: string = null;
    SiteId?: string = null;
    SitePath?: string = null;

    Permission?: PermissionEntity = null;
    User?: UserEntity = null; 

    constructor(entity: any = null) {
        super(entity);
    }
}
