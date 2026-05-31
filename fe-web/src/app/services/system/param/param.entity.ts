import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";

export class ParamEntity extends Entity {
  Code: string = null;
  Name: string = null;
  Value: string = null;
  Description: string = null;

  constructor(entity: any = null) {
    super(entity);
  }
}

export class ParamSearchEntity extends FilterEntity {
  Code: string = null;
  Name: string = null;
  Value: string = null;
  Description: string = null;

  constructor(filter: any = null) {
    super(filter);
  }
}
