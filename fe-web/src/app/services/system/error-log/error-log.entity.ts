import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";

export class ErrorLogEntity extends Entity {
  Action?: string;
  Message?: string;
  InnerException?: string;

  constructor(entity: any = null) {
    super(entity);
  }
}

export class ErrorLogSearchEntity extends FilterEntity {
  Action?: string;
  Message?: string;
  constructor(filter: any = null) {
    super(filter);
  }
}
