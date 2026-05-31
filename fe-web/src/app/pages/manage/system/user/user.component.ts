import { CommonComponent, defaultValues } from "../../../../common.component";
import { Component, OnInit } from "@angular/core";
import { UserEntity, UserSearchEntity } from "../../../../services/system/user/user.entity";

import { Common } from "../../../../services/common";
import { EncryptDecryptService } from "../../../../services/encrypt_decrypt.service";
import { NzModalService } from "ng-zorro-antd/modal";
import { NzNotificationService } from "ng-zorro-antd/notification";
import { NzTableQueryParams } from "ng-zorro-antd/table";
import { NzTreeNodeOptions, NzFormatEmitEvent } from "ng-zorro-antd/tree";
import { UserService } from "../../../../services/system/user/user.service";

@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrl: './user.component.scss',
})
export class UserComponent extends CommonComponent<UserEntity> implements OnInit {
  search: UserSearchEntity = new UserSearchEntity();
  defaultPassword = 'Abc@#123';

  //#region Tree
  treeNodes: NzTreeNodeOptions[] = [];
  selectedKeys: string[] = ['all'];
  expandedKeys: string[] = ['all'];
  selectedIsAdmin: boolean | null = null;
  //#endregion

  //#region Is
  IsVisibleUser: boolean = false;
  //#endregion

  //#region Form
  User: UserEntity = new UserEntity();
  DefaultPasswords = Common.ListDefaultPassword;
  isEditMode: boolean = false;
  isEditingPassword: boolean = false;
  //#endregion

  constructor(
    public service: UserService,
    public userService: UserService,
    public edService: EncryptDecryptService,
    public toastr: NzNotificationService,
    public modal: NzModalService,
  ) {
    super(service, toastr);
  }

  ngOnInit(): void {
    this.loadTree();
    this.doSearch();
  }

  //#region Tree
  loadTree() {
    this.userService.GetTreeSystem().subscribe(res => {
      if (!res.IsError) {
        this.treeNodes = (res.Data ?? []).map((n: any) => this.mapToNzNode(n));
      }
    });
  }

  private mapToNzNode(node: any): NzTreeNodeOptions {
    return {
      title: node.Title ?? node.title,
      key: node.Key ?? node.key,
      isLeaf: node.IsLeaf ?? node.isLeaf,
      expanded: (node.Key ?? node.key) === 'all',
      isAdmin: node.IsAdmin ?? node.isAdmin,
      children: (node.Children ?? node.children ?? []).map((c: any) => this.mapToNzNode(c))
    };
  }

  onTreeNodeClick(event: NzFormatEmitEvent) {
    const node = event.node;
    if (!node) return;
    this.selectedKeys = [node.key];
    this.search.IsAdmin = node.origin['isAdmin'] ?? null;
    this.search.Skip = 0;
    this.pageIndex = 1;
    this.doSearch();
  }
  //#endregion

  //#region Search
  doSearch() {
    this.search.Skip = (this.pageIndex - 1) * this.pageSize;
    this.search.Take = this.pageSize;
    this.userService.get(this.search).subscribe(res => {
      if (!res.IsError) {
        this.Entities = res.Data ?? [];
        this.total = res.Count ?? (res as any).Total ?? 0;
      }
    });
  }

  onQueryParamsChange(event: NzTableQueryParams) {
    if (++this.queryParamsChangeEventCnt == 1) return;
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.search.Skip = (event.pageIndex - 1) * event.pageSize;
    this.search.Take = event.pageSize;
    this.doSearch();
  }
  //#endregion

  //#region Modal
  showModal(user?: UserEntity) {
    if (user?.Id) {
      this.isEditMode = true;
      this.isEditingPassword = false;
      this.titleModal = 'Cập nhật tài khoản';
      this.userService.getById(user.Id).subscribe(res => {
        if (!res.IsError) {
          this.User = res.Data;
          this.User.PasswordBasedOn = 2;
          this.IsVisibleUser = true;
        }
      });
    } else {
      this.isEditMode = false;
      this.titleModal = 'Thêm tài khoản';
      this.User = new UserEntity();
      this.User.PasswordBasedOn = 2;
      this.User.IsActive = true;
      this.User.IsAdmin = false;
      this.IsVisibleUser = true;
    }
  }
  //#endregion

  //lock:
  lock(){
    const listIds = this.Entities.filter(x => x.IsChecked).map(x => x.Id);
    if (!listIds || listIds.length === 0) {
      this.toastr.error('', 'Chưa chọn tài khoản cần khóa!');
      return;
    }

    this.modal.confirm({
      nzTitle: 'Xác nhận khóa tài khoản',
      nzContent: `Bạn có chắc chắn muốn khóa <b>${listIds.length}</b> tài khoản đã chọn?`,
      nzOkText: 'Xác nhận',
      nzOnOk: () => {
        this.userService.LockUsers(listIds).subscribe(r => {
          if (r.IsError) {
            this.toastr.error('', r.Message);
            return;
          }
          this.checkAllEntities = false;
          this.toastr.success('', r.Message || 'Khóa tài khoản thành công!');
          this.doSearch();
        });
      }
    });
  }

  unlock(){
    const listIds = this.Entities.filter(x => x.IsChecked).map(x => x.Id);
    if (!listIds || listIds.length === 0) {
      this.toastr.error('', 'Chưa chọn tài khoản cần mở khóa!');
      return;
    }

    this.modal.confirm({
      nzTitle: 'Xác nhận mở khóa tài khoản',
      nzContent: `Bạn có chắc chắn muốn mở khóa <b>${listIds.length}</b> tài khoản đã chọn?`,
      nzOkText: 'Xác nhận',
      nzOnOk: () => {
        this.userService.UnlockUsers(listIds).subscribe(r => {
          if (r.IsError) {
            this.toastr.error('', r.Message);
            return;
          }
          this.checkAllEntities = false;
          this.toastr.success('', r.Message || 'Mở khóa tài khoản thành công!');
          this.doSearch();
        });
      }
    });
  }

  //#region Save / Delete / Reset
  handleSave() {
    const password = this.resolvePassword();
    if (password) {
      const encrypted = this.edService.encryptUsingAES256(password);
      this.User.NewPassword = encrypted;
      this.User.ConfirmPassword = encrypted;
    }
    this.userService.SaveSingle(this.User).subscribe(r => {
      if (!r.IsError) {
        this.toastr.success('', 'Thao tác thành công!');
        this.IsVisibleUser = false;
        this.User = new UserEntity();
        this.doSearch();
      } else {
        this.toastr.error('', r.Message);
        this.User.Errors = r.Data;
      }
    });
  }

  handleDelete(user: UserEntity) {
    this.modal.confirm({
      nzTitle: 'Xác nhận xóa',
      nzContent: `Bạn có chắc chắn muốn xóa tài khoản <b>${user.UserName}</b>?`,
      nzOkText: 'Xác nhận',
      nzOnOk: () => {
        this.userService.delete(user.Id).subscribe(r => {
          if (r.IsError) {
            this.toastr.error('', r.Message);
            return;
          }
          this.toastr.success('', 'Thao tác thành công!');
          this.doSearch();
        });
      }
    });
  }

  handleResetPassword(user: UserEntity) {
    this.modal.confirm({
      nzTitle: 'Xác nhận đặt lại mật khẩu',
      nzContent: `Mật khẩu của <b>${user.UserName}</b> sẽ được đặt về <b>Abc@#123</b>. Tiếp tục?`,
      nzOkText: 'Xác nhận',
      nzOnOk: () => {
        this.userService.ResetPassword(user.Id).subscribe(r => {
          if (r.IsError) {
            this.toastr.error('', r.Message);
            return;
          }
          this.toastr.success('', r.Message || 'Đặt lại mật khẩu thành công!');
        });
      }
    });
  }
  //#endregion

  //#region Private
  private resolvePassword(): string {
    if (this.isEditMode && !this.isEditingPassword) return '';
    if (this.User.PasswordBasedOn === 0) return this.User.NewPassword;
    if (this.User.PasswordBasedOn === 2) return defaultValues.Password;
    return '';
  }
  //#endregion
}
