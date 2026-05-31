import { ApiResponse } from "@/app/services/apiresponse";
import { CommonComponent } from "@/app/common.component";
import { PermissionEntity, PermissionSearchEntity } from "@/app/services/system/permission/permission.entity";
import { PermissionService } from "@/app/services/system/permission/permission.service";
import { PermissionFunctionService } from "@/app/services/system/permission-function/permission-function.service";
import { UserPermissionService } from "@/app/services/system/user-permission/user-permission.service";
import { FunctionEntity, FunctionSearchEntity } from "@/app/services/system/function/function.entity";
import { FunctionService } from "@/app/services/system/function/function.service";
import { UserEntity, UserSearchEntity } from "@/app/services/system/user/user.entity";
import { UserService } from "@/app/services/system/user/user.service";
import { Component, OnInit } from "@angular/core";
import { NzModalService } from "ng-zorro-antd/modal";
import { NzNotificationService } from "ng-zorro-antd/notification";

@Component({
  selector: 'app-permission',
  templateUrl: './permission.component.html',
  styleUrl: './permission.component.scss'
})
export class PermissionComponent extends CommonComponent<PermissionEntity> implements OnInit {
  search: PermissionSearchEntity = new PermissionSearchEntity();
  searchPermissionFunction: FunctionSearchEntity = new FunctionSearchEntity();
  searchUserPermission: UserSearchEntity = new UserSearchEntity();
  functionSearchValue = '';
  userSearchValue = '';
  //
  IsVisibleFunction: boolean = false; IsAllFunctionChecked: boolean = false;
  IsVisibleUser: boolean = false; IsAllUserChecked: boolean = false;
  //
  SysFunctions: FunctionEntity[] = [];
  SysUsers: UserEntity[] = [];

  constructor(
    public service: PermissionService,
    public toastr: NzNotificationService,
    public permissionFunctionService: PermissionFunctionService,
    public userPermissionService: UserPermissionService,
    public functionService: FunctionService,
    public userService: UserService,
    public confirm: NzModalService,
  ) {
    super(service, toastr);
    this.Entity = new PermissionEntity();
    this.Search(this.search, true);
  }

  ngOnInit(): void {
    this.IsAllFunctionChecked = false;
    this.IsAllUserChecked = false;
  }

  //#region PermissionFunction
  SearchPermissionFunction(filter?: FunctionSearchEntity, change?: boolean, reset?: boolean): void {
    if (!this.Entity?.Id) {
      this.toastr.warning('', 'Chưa chọn !');
      return;
    }
    filter = filter ?? new FunctionSearchEntity();
    filter.PermissionId = this.Entity.Id;
    filter.Take = 9999;
    this.functionService.get(filter).subscribe((res: ApiResponse) => {
      if (!res.IsError) {
        this.SysFunctions = res.Data;
        this.functionSearchValue = '';
        this.IsAllFunctionChecked = this.SysFunctions.every(x => x.IsChecked);
        this.IsVisibleFunction = true;
      } else {
        this.SysFunctions = [];
      }
    });
  }

  CheckAllFunction($event?: boolean): void {
    this.IsAllFunctionChecked = $event ?? false;
    this.SysFunctions.forEach(x => x.IsChecked = this.IsAllFunctionChecked);
  }

  CheckItemFunction(): void {
    this.IsAllFunctionChecked = this.SysFunctions.length > 0 && this.SysFunctions.every(x => x.IsChecked);
  }

  SavePermissionFunction(): void {
    if (!this.Entity?.Id) {
      this.toastr.warning('', 'Chưa chọn !');
      return;
    }
    const functionIds = this.SysFunctions.filter(x => x.IsChecked).map(x => x.Id);
    this.permissionFunctionService.SaveByPermission({ PermissionId: this.Entity.Id, FunctionIds: functionIds }).subscribe({
      next: (res: ApiResponse) => {
        if (!res.IsError) {
          this.toastr.success('', res.Message);
          this.IsVisibleFunction = false;
        } else {
          this.toastr.error('', res.Message);
        }
      },
      error: () => this.toastr.error('', 'Lỗi hệ thống')
    });
  }
  //#endregion

  //#region UserPermission
  SearchUserPermission(filter?: UserSearchEntity, change?: boolean, reset?: boolean): void {
    if (!this.Entity?.Id) {
      this.toastr.warning('', 'Chưa chọn !');
      return;
    }
    filter = filter ?? new UserSearchEntity();
    filter.PermissionId = this.Entity.Id;
    filter.Take = 9999;
    this.userService.get(filter).subscribe((res: ApiResponse) => {
      if (!res.IsError) {
        this.SysUsers = res.Data;
        this.userSearchValue = '';
        this.IsAllUserChecked = this.SysUsers.every(x => x.IsChecked);
        this.IsVisibleUser = true;
      } else {
        this.SysUsers = [];
      }
    });
  }

  CheckAllUser($event?: boolean): void {
    this.IsAllUserChecked = $event ?? false;
    this.SysUsers.forEach(x => x.IsChecked = this.IsAllUserChecked);
  }

  CheckItemUser(): void {
    this.IsAllUserChecked = this.SysUsers.length > 0 && this.SysUsers.every(x => x.IsChecked);
  }

  SaveUserPermission(): void {
    if (!this.Entity?.Id) {
      this.toastr.warning('', 'Chưa chọn !');
      return;
    }
    const userIds = this.SysUsers.filter(x => x.IsChecked).map(x => x.Id);
    this.userPermissionService.SaveByPermission({ PermissionId: this.Entity.Id, UserIds: userIds }).subscribe({
      next: (res: ApiResponse) => {
        if (!res.IsError) {
          this.toastr.success('', res.Message);
          this.IsVisibleUser = false;
        } else {
          this.toastr.error('', res.Message);
        }
      },
      error: () => this.toastr.error('', 'Lỗi hệ thống')
    });
  }
  //#endregion

  get filteredFunctions(): FunctionEntity[] {
    return this.filterBySearch(this.SysFunctions, this.functionSearchValue, item => [
      item.Code,
      item.Name,
    ]);
  }

  get filteredUsers(): UserEntity[] {
    return this.filterBySearch(this.SysUsers, this.userSearchValue, item => [
      item.UserName,
      item.FullName,
    ]);
  }

  private filterBySearch<T>(items: T[], keyword: string, selector: (item: T) => Array<string | null | undefined>): T[] {
    const normalizedKeyword = this.normalizeText(keyword);
    if (!normalizedKeyword) {
      return items;
    }

    return items.filter(item =>
      selector(item).some(value => this.normalizeText(value).includes(normalizedKeyword))
    );
  }

  private normalizeText(value: string | null | undefined): string {
    if (!value) return '';

    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .trim();
  }
}
