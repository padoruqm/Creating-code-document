import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";
import { MasterDatumEntity } from "../master-datum/master-datum.entity";

export class SysFeedbackEntity extends Entity {
  UserId: string = null;
  GuestKey: string = null;
  FullName: string = null;
  Email: string = null;
  PhoneNumber: string = null;
  Title: string = null;
  Content: string = null;
  Star: number = 5;
  IsRecommend: boolean = true;
  TypeId: string = null;
  StatusId: string = null;
  TargetTypeId: string = null;
  TargetId: string = null;
  IsShowPortal: boolean = false;
  IsAnonymous: boolean = false;
  DisplayOrder: number = 0;

  Type: MasterDatumEntity = null;
  Status: MasterDatumEntity = null;
  TargetType: MasterDatumEntity = null;

  constructor(entity: any = null) {
    super(entity);
    if (entity) {
      Object.assign(this, entity);
    }
  }
}

export class SysFeedbackSearchEntity extends FilterEntity {
  UserId: string = null;
  TypeId: string = null;
  StatusId: string = null;
  TargetTypeId: string = null;
  TargetId: string = null;
  IsShowPortal: boolean = null;
  IsRecommend: boolean = null;
  IsAnonymous: boolean = null;
  Star: number = null;

  Type: MasterDatumEntity = null;
  Status: MasterDatumEntity = null;
  TargetType: MasterDatumEntity = null;

  constructor(filter: any = null) {
    super(filter);
    if (filter) {
      Object.assign(this, filter);
    }
  }
}
