import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";
import { FunctionEntity } from "../function/function.entity";
import { OperationEntity } from "../operation/operation.entity";

export class FunctionOperationEntity extends Entity{
    FunctionId?: string = null;
    OperationId?: string = null;
    SiteId?: string = null;
    SitePath?: string = null;

    Function?: FunctionEntity = null;
    Operation?: OperationEntity = null;

    constructor(entity: any = null) {
        super(entity);
    }
}

export class FunctionOperationSearchEntity extends FilterEntity{
    FunctionId?: string = null;
    OperationId?: string = null;
    SiteId?: string = null;
    SitePath?: string = null;
    
    Function?: FunctionEntity = null;
    Operation?: OperationEntity = null;

    constructor(entity: any = null) {
        super(entity);
    }
}

