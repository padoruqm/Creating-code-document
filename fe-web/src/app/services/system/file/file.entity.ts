import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";

export class FileEntity extends Entity {
  Name?: string = null;
  Type?: string = null;
  Length?: string;
  Data?: string = null;
  FullPath?: string = null;
  DataBase64?: string = null;

  constructor(entity: any = null) {
    super(entity);
  }
}

export class FileSearchEntity extends FilterEntity {
  FileName?: string = null;
  Ext?: string = null;
  constructor(filter: any = null) {
    super(filter);
  }
}
export class FileTemplateEntity extends Entity {
  Id: string = null;
  Code: string = null;
  Name: string = null;
  Extension: string = null;
  FileName: string = null;
  Lenght: number = null;
  Group: string = null;
  IsHidden: boolean = null;
  constructor(entity: any = null) {
    super(entity);
  }
}
export class FileTemplateSearchEntity extends FilterEntity {
  Code: string = null;
  FileName: string = null;
  Extension: string = null;
  Lenght: number = null;
  Group: string = null;
  IsHidden: boolean = null;
  constructor(entity: any = null) {
    super(entity);
  }
}
