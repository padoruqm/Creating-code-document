import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";

export class ProvinceEntity extends Entity {
  Code: string = null;
  Name: string = null;
  Description: string = null;
  constructor(entity: any = null) {
    super(entity);
  }
}
export class ProvinceSearchEntity extends FilterEntity {
  Code: string = null;
  Name: string = null;
  Description: string = null;
  constructor(entity: any = null) {
    super(entity);
  }
}
