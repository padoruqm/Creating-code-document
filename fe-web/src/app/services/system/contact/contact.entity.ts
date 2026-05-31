import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";

export class ContactEntity extends Entity {
  FullName?: string;
  Email?: string;
  PhoneNumber?: string;
  Topic?: number; TopicObj: object; 
  Content?: string;

  constructor(entity: any = null) {
    super(entity);
  }
}

export class ContactSearchEntity extends FilterEntity {
  FullName?: string;
  Email?: string;
  PhoneNumber?: string;
  Topic?: number; TopicObj: object; 
  Content?: string;

  constructor(filter: any = null) {
    super(filter);
  }
}
