import { ApiResponse } from '@/app/services/apiresponse';
import { CommonComponent } from '@/app/common.component';
import { FunctionOperationService } from '@/app/services/system/function-operation/function-operation.service';
import { FunctionEntity, FunctionSearchEntity } from '@/app/services/system/function/function.entity';
import { FunctionService } from '@/app/services/system/function/function.service';
import { OperationEntity, OperationSearchEntity } from '@/app/services/system/operation/operation.entity';
import { OperationService } from '@/app/services/system/operation/operation.service';
import { PermissionFunctionService } from '@/app/services/system/permission-function/permission-function.service';
import { PermissionEntity, PermissionSearchEntity } from '@/app/services/system/permission/permission.entity';
import { PermissionService } from '@/app/services/system/permission/permission.service';
import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzNotificationService } from 'ng-zorro-antd/notification';

@Component({
  selector: 'app-function',
  templateUrl: './function.component.html',
  styleUrls: ['./function.component.scss']
})
export class FunctionComponent extends CommonComponent<FunctionEntity> implements OnInit {
  search = new FunctionSearchEntity();
  searchFunctionOperation: OperationSearchEntity = new OperationSearchEntity();
  searchPermissionFunction: PermissionSearchEntity = new PermissionSearchEntity();
  operationSearchValue = '';
  permissionSearchValue = '';

  IsVisibleOperation: boolean = false;
  IsAllOperationChecked: boolean = false;

  IsVisiblePermission: boolean = false;
  IsAllPermissionChecked: boolean = false;

  Operations: OperationEntity[] = [];
  Permissions: PermissionEntity[] = [];

  constructor(
    public service: FunctionService,
    public functionOperationService: FunctionOperationService,
    public permissionFunctionService: PermissionFunctionService,
    public operationService: OperationService,
    public permissionService: PermissionService,
    public toastr: NzNotificationService,
    public modal: NzModalService,
    public title: Title
  ) {
    super(service, toastr, modal);
    this.Entity = new FunctionEntity();
    this.Search(this.search, false);
  }

  ngOnInit(): void { }

  //#region FunctionOperation
  SearchFunctionOperation(filter?: OperationSearchEntity): void {
    if (!this.Entity?.Id) {
      this.toastr.warning('', 'Chưa chọn!');
      return;
    }
    const search = filter ?? new OperationSearchEntity();
    search.FunctionId = this.Entity.Id;
    search.Take = 9999;
    this.operationService.get(search).subscribe((res: ApiResponse) => {
      if (!res.IsError) {
        this.Operations = res.Data;
        this.operationSearchValue = '';
        this.IsAllOperationChecked = this.Operations.every(x => x.IsChecked);
        this.IsVisibleOperation = true;
      }
    });
  }

  CheckAllOperation($event?: boolean): void {
    this.IsAllOperationChecked = $event ?? false;
    this.Operations.forEach(x => x.IsChecked = this.IsAllOperationChecked);
  }

  CheckItemOperation(): void {
    this.IsAllOperationChecked = this.Operations.length > 0 && this.Operations.every(x => x.IsChecked);
  }

  SaveFunctionOperation(): void {
    if (!this.Entity?.Id) {
      this.toastr.warning('', 'Chưa chọn!');
      return;
    }
    const operationIds = this.Operations.filter(x => x.IsChecked).map(x => x.Id);
    this.functionOperationService.SaveByFunction({ FunctionId: this.Entity.Id, OperationIds: operationIds }).subscribe({
      next: (res: ApiResponse) => {
        if (!res.IsError) {
          this.toastr.success('', res.Message);
          this.IsVisibleOperation = false;
        } else {
          this.toastr.error('', res.Message);
        }
      },
      error: () => this.toastr.error('', 'Lỗi hệ thống')
    });
  }
  //#endregion

  //#region PermissionFunction
  SearchPermissionFunction(filter?: PermissionSearchEntity): void {
    if (!this.Entity?.Id) {
      this.toastr.warning('', 'Chưa chọn!');
      return;
    }
    const search = filter ?? new PermissionSearchEntity();
    search.FunctionId = this.Entity.Id;
    search.Take = 9999;
    this.permissionService.get(search).subscribe((res: ApiResponse) => {
      if (!res.IsError) {
        this.Permissions = res.Data;
        this.permissionSearchValue = '';
        this.IsAllPermissionChecked = this.Permissions.every(x => x.IsChecked);
        this.IsVisiblePermission = true;
      }
    });
  }

  CheckAllPermission($event?: boolean): void {
    this.IsAllPermissionChecked = $event ?? false;
    this.Permissions.forEach(x => x.IsChecked = this.IsAllPermissionChecked);
  }

  CheckItemPermission(): void {
    this.IsAllPermissionChecked = this.Permissions.length > 0 && this.Permissions.every(x => x.IsChecked);
  }

  SavePermissionFunction(): void {
    if (!this.Entity?.Id) {
      this.toastr.warning('', 'Chưa chọn!');
      return;
    }
    const permissionIds = this.Permissions.filter(x => x.IsChecked).map(x => x.Id);
    this.permissionFunctionService.SaveByFunction({ FunctionId: this.Entity.Id, PermissionIds: permissionIds }).subscribe({
      next: (res: ApiResponse) => {
        if (!res.IsError) {
          this.toastr.success('', res.Message);
          this.IsVisiblePermission = false;
        } else {
          this.toastr.error('', res.Message);
        }
      },
      error: () => this.toastr.error('', 'Lỗi hệ thống')
    });
  }
  //#endregion

  get filteredOperations(): OperationEntity[] {
    return this.filterBySearch(this.Operations, this.operationSearchValue, item => [
      item.Code,
      item.Name,
      item.Api,
      item.Method,
    ]);
  }

  get filteredPermissions(): PermissionEntity[] {
    return this.filterBySearch(this.Permissions, this.permissionSearchValue, item => [
      item.Code,
      item.Name,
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
