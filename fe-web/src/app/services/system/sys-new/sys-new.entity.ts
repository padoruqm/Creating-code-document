import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";
import { MasterDatumEntity } from "../master-datum/master-datum.entity";

export class SysNewEntity extends Entity {
  MasterDataId: string = null;
  Title: string = null;
  Description: string = null;
  Content: string = null;
  Author: string = null;
  ActiveAt: Date = null;
  View: number = null;
  IsTypical: boolean = false;
  IsShow: boolean = null;
  IsCheck: boolean = null;
  IsCensor: boolean = null;

  MasterData: MasterDatumEntity = null;

  constructor(entity: any = null) {
    super(entity);
    if (entity) {
      Object.assign(this, entity);
    }
  }
}

export class SysNewSearchEntity extends FilterEntity {
  MasterDataId: string = null;
  IsTypical: boolean = null;
  IsShow: boolean = null;
  IsCheck: boolean = null;
  IsCensor: boolean = null;

  MasterData: MasterDatumEntity = null;

  constructor(filter: any = null) {
    super(filter);
    if (filter) {
      Object.assign(this, filter);
    }
  }
}
