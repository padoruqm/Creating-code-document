
import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";
import { UserEntity } from "../user/user.entity";


export class NotificationEntity extends Entity {
  UserId: string;
  Title: string;
  Content: string;
  Path: string;
  IsRead: boolean;
  UserSendId: string;
  Module: string;
  ModuleId: number;
  UserRootId: string;
  User: UserEntity;
  UserRoot: UserEntity;
  UserSend: UserEntity;

  constructor(entity: any = null) {
    super(entity);
  }
}


export class NotificationSearchEntity extends FilterEntity {
  UserId: string;
  Title: string;
  Content: string;
  Path: string;
  IsRead: boolean;
  UserSendId: string;
  Module: string;
  ModuleId: number;
  UserRootId: string;
  User: UserEntity;
  UserRoot: UserEntity;
  UserSend: UserEntity;

  constructor(filter: any = null) {
    super(filter);
  }
}
