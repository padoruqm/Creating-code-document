import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";

export class MasterDatumEntity extends Entity {
  Type: string = null;
  Code: string = null;
  Name: string = null;
  Value: string = null;
  Description: string = null;
  ParentId: string = null;
  MainId: string = null;
  IsMain: boolean = null;
  IsParent: boolean = null;
  IsActive: boolean = null;
  Index: number = null;

  //radio
  radioValue: string = this.Id;
  radioLabel: string = this.Name;
  Parent: MasterDatumEntity = null;
  InverseParent: MasterDatumEntity[] = [];
  Main: MasterDatumEntity = null;
  InverseMain: MasterDatumEntity[] = [];
  constructor(entity: any = null) {
    super(entity);
    if (entity) {
      Object.assign(this, entity);
    }
  }
}


export class MasterDatumSearchEntity extends FilterEntity {
  Type: string = null;
  Code: string = null;
  Name: string = null;
  Value?: string;
  ParentId?: string = null;
  MainId?: string = null;
  IsMain?: boolean = null;
  IsParent?: boolean = null;
  IsActive?: boolean = null;
  Parent: MasterDatumEntity = null;
  constructor(filter: any = null) {
    super(filter);
    if (filter) {
      Object.assign(this, filter);
    }
  }
}
