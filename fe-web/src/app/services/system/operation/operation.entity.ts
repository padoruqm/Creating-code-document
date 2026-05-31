
import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";


export class OperationEntity extends Entity {
  Code: string = null;
  Name: string = null;
  Description: string = null;
  IsActive: boolean = null;
  Method: string = null;
  Api: string = null;
  Type: number = null;
  SiteId: string = null;
  SitePath: string = null;

  constructor(entity: any = null) {
    super(entity);
  }
}


export class OperationSearchEntity extends FilterEntity {
  ModuleId: string = null;
  Code: string = null;
  Name: string = null;
  Method: string = null;
  Api: string = null;
  Description: string = null;
  Type?: number = null;
  FunctionId: string = null;

  constructor(filter: any = null) {
    super(filter);
  }
}
