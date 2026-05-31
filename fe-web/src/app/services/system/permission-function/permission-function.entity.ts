import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";
import { FunctionEntity } from "../function/function.entity";
import { OperationEntity } from "../operation/operation.entity";
import { PermissionEntity } from "../permission/permission.entity";

export class PermissionFunctionEntity extends Entity{
    PermissionId?: string = null;
    FunctionId?: string = null;
    SiteId?: string = null;
    SitePath?: string = null;

    Function?: FunctionEntity = null;
    Permission?: PermissionEntity = null;

    constructor(entity: any = null) {
        super(entity);
    }
}


export class PermissionFunctionSearchEntity extends FilterEntity{
    PermissionId?: string = null;
    FunctionId?: string = null;
    SiteId?: string = null;
    SitePath?: string = null;

    Function?: FunctionEntity = null;
    Permission?: PermissionEntity = null;

    constructor(entity: any = null) {
        super(entity);
    }
}

