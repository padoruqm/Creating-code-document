import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";

export class ActionLogEntity extends Entity {
  UserId?: string;
  UserName?: string;
  Action?: string;
  Message?: string;

  constructor(entity: any = null) {
    super(entity);
  }
}

export class ActionLogSearchEntity extends FilterEntity {
  UserId?: string;
  UserName?: string;
  Action?: string;
  Message?: string;
  FromDate: string = null;
  ToDate: string = null;
  constructor(filter: any = null) {
    super(filter);
  }
}
