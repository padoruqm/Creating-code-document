import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";
import { ProvinceEntity } from "../province/province.entity";



export class WardEntity extends Entity {
  Code: string = null;
  Name: string = null;
  Description: string = null;
  ProvinceId: string = null;
  Province: ProvinceEntity = null;

  constructor(entity: any = null) {
    super(entity);
  }
}


export class WardSearchEntity extends FilterEntity {
  Code: string = null;
  Name: string = null;
  Description: string = null;
  ProvinceId: string = null;
  Province: ProvinceEntity = null;

  constructor(entity: any = null) {
    super(entity);
  }
}
