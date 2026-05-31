import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";
import { FunctionOperationEntity } from "../function-operation/function-operation.entity";
import { PermissionFunctionEntity } from "../permission-function/permission-function.entity";

export class FunctionEntity extends Entity{
    Code?: string = null;
    Name?: string = null;
    Description?: string = null;
    IsActive?: boolean = null;
    SiteId?: string = null;
    SitePath?: string = null;

    FunctionOperations?: FunctionOperationEntity[] = [];
    PermissionFunctions?: PermissionFunctionEntity[] = [];
    constructor(entity: any = null) {
        super(entity);
    }
}

export class FunctionSearchEntity extends FilterEntity{
    Code?: string = null;
    Name?: string = null;
    Description?: string = null;
    IsActive?: boolean = null;
    SiteId?: string = null;
    SitePath?: string = null;
    PermissionId?: string = null;

    FunctionOperations?: FunctionOperationEntity[] = [];
    PermissionFunctions?: PermissionFunctionEntity[] = [];
    constructor(entity: any = null) {
        super(entity);
    }
}

