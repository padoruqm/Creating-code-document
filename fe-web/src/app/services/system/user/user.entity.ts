import { CommonEntity } from "../../common";
import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";
import { NotificationEntity } from "../notification/notification.entity";
import { UserRoleEntity } from "../user-role/user-role.entity";

export class UserEntity extends Entity {
  SiteId: string = null;
  SitePath: string = null;
  Code: string = null;
  FullName: string = null;
  SexId: boolean = null;
  Birthday: Date = null;
  Email: string = null;
  PhoneNumber: string = null;
  Address: string = null;
  UserName: string = null;
  HashPassword: string = null;
  NewHashPassword: string = null;
  OldHashPassword: string = null;
  ConfirmHashPassword: string = null;
  IsLock?: boolean = null;
  IsActive?: boolean = null;
  IsAdmin?: boolean = null;
  IsPortal?: boolean = null;
  IdToken?: string = null;
  OldPassword: string = null;
  NewPassword: string = null;
  ConfirmPassword: string = null;
  Captcha: string = null;
  ConfirmCaptcha: string = null;

  AvatarUrl: string = null;

  SysNotifycationUserRoots: NotificationEntity[] = [];
  SysNotificationUserSends: NotificationEntity[] = [];
  SysNotificationUsers: NotificationEntity[] = [];
  SysUserRoles: UserRoleEntity[] = [];

  UserNameBasedOn: number = null; UserNameCommon: CommonEntity = null;
  PasswordBasedOn: number = null; PasswordCommon: CommonEntity = null;

  constructor(entity: any = null) {
    super(entity);
  }
}

export class UserSearchEntity extends FilterEntity {
  Code: string = null;
  FullName: string = null;
  SexId: boolean = null;
  Email: string = null;
  UserName: string = null;
  RoleId: string = null;
  PermissionId: string = null;
  // HashPassword: string = null;
  IsLock: boolean = null;
  IsActive: boolean = null;
  IsAdmin: boolean = null;
  IsPortal: boolean = null;
  OldPassword: string = null;
  NewPassword: string = null;
  ConfirmPassword: string = null;
  AvatarUrl: string = null;

  SysNotifycationUserRoots: NotificationEntity[] = [];
  SysNotificationUserSends: NotificationEntity[] = [];
  SysNotificationUsers: NotificationEntity[] = [];
  SysUserRoles: UserRoleEntity[] = [];


  UserNameBasedOn: number = null; UserNameCommon: CommonEntity = null;
  PasswordBasedOn: number = null; PasswordCommon: CommonEntity = null;

  constructor(entity: any = null) {
    super(entity);
  }
}
