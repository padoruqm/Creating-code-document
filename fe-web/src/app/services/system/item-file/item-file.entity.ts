import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";
import { FileEntity } from "../file/file.entity";

export class ItemFileEntity extends Entity {
  ItemId?: string;
  FileId?: string;
  File?: FileEntity;

  constructor(entity: any = null) {
    super(entity);
  }
}

export class ItemFileSearchEntity extends FilterEntity {
  ItemId?: string;
  FileId?: string;
  File?: FileEntity;

  constructor(filter: any = null) {
    super(filter);
  }
}
