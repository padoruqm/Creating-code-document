import { ApiResponse } from "@/app/services/apiresponse";
import { CommonComponent } from "@/app/common.component";
import { Common } from "@/app/services/common";
import { MenuEntity, MenuSearchEntity } from "@/app/services/system/menu/menu.entity";
import { MenuService } from "@/app/services/system/menu/menu.service";
import { RoleMenuService } from "@/app/services/system/role-menu/role-menu.service";
import { RoleEntity, RoleSearchEntity } from "@/app/services/system/role/role.entity";
import { RoleService } from "@/app/services/system/role/role.service";
import { UserRoleService } from "@/app/services/system/user-role/user-role.service";
import { UserEntity, UserSearchEntity } from "@/app/services/system/user/user.entity";
import { UserService } from "@/app/services/system/user/user.service";
import { Component, OnInit } from "@angular/core";
import { NzModalService } from "ng-zorro-antd/modal";
import { NzNotificationService } from "ng-zorro-antd/notification";

@Component({
  selector: 'app-role',
  templateUrl: './role.component.html',
  styleUrl: './role.component.scss'
})
export class RoleComponent extends CommonComponent<RoleEntity> implements OnInit {
  search: RoleSearchEntity = new RoleSearchEntity();
  searchRoleMenu: MenuSearchEntity = new MenuSearchEntity();
  searchUserRole: UserSearchEntity = new UserSearchEntity();
  menuSearchValue = '';
  userSearchValue = '';
  //
  IsVisibleMenu: boolean = false;
  IsVisibleUser: boolean = false; IsAllUserChecked: boolean = false;
  //
  SysMenus: MenuEntity[] = [];
  SysUsers: UserEntity[] = [];
  Modules = Common.ListModule;

  constructor(
    public service: RoleService,
    public menuService: MenuService,
    public roleMenuService: RoleMenuService,
    public userRoleService: UserRoleService,
    public userService: UserService,
    public confirm: NzModalService,
    public toastr: NzNotificationService,
  ) {
    super(service, toastr);
    this.Search(this.search, true);
  }

  ngOnInit(): void { }

  //#region RoleMenu
  SearchRoleMenu(filter?: MenuSearchEntity, change?: boolean, reset?: boolean): void {
    if (!this.Entity?.Id) {
      this.toastr.warning('', 'Chưa chọn !');
      return;
    }
    filter = filter ?? new MenuSearchEntity();
    filter.RoleId = this.Entity.Id;

    this.menuService.GetMenuTree(filter).subscribe({
      next: (res: ApiResponse) => {
        if (res.IsError) {
          this.toastr.error('', res.Message);
          this.SysMenus = [];
        } else {
          this.SysMenus = res.Data;
          this.menuSearchValue = '';
          this.buildMapOfExpandedData(res.Data);
          this.IsVisibleMenu = true;
        }
      },
      error: () => this.toastr.error('', 'Lỗi hệ thống')
    });
  }

  SaveRoleMenu(): void {
    if (!this.Entity?.Id) {
      this.toastr.warning('', 'Chưa chọn !');
      return;
    }

    const checkedIds = Object.values(this.mapOfExpandedData)
      .flat()
      .filter(item => item.IsChecked)
      .map(item => item.Id);

    const menuIds = [...new Set(checkedIds)];

    this.roleMenuService.SaveByRole({ RoleId: this.Entity.Id, MenuIds: menuIds }).subscribe({
      next: (res: ApiResponse) => {
        if (!res.IsError) {
          this.toastr.success('', res.Message);
          this.IsVisibleMenu = false;
        } else {
          this.toastr.error('', res.Message);
        }
      },
      error: () => this.toastr.error('', 'Lỗi hệ thống')
    });
  }
  //#endregion

  //#region Tree Table Menu
  mapOfExpandedData: { [key: string]: MenuEntity[] } = {};

  collapse(array: MenuEntity[], data: MenuEntity, $event: boolean): void {
    if ($event || !data?.InverseParent) return;

    data.InverseParent.forEach(d => {
      array.filter(a => a.ParentId === d.Id)
        .forEach(child => {
          child.IsExpand = false;
          this.collapse(array, child, false);
        });
    });
  }

  convertTreeToList(root: MenuEntity): MenuEntity[] {
    const stack: MenuEntity[] = [{ ...root, Level: 0, IsExpand: false }];
    const array: MenuEntity[] = [];
    const visited = new Set<string>();

    while (stack.length) {
      const node = stack.pop()!;

      if (!visited.has(node.Id)) {
        visited.add(node.Id);
        array.push(node);
      }

      node.InverseParent?.slice().reverse().forEach(child =>
        stack.push({
          ...child,
          Level: (node.Level ?? 0) + 1,
          IsExpand: false,
          Parent: node
        })
      );
    }
    return array;
  }

  private buildMapOfExpandedData(tree: MenuEntity[]): void {
    this.mapOfExpandedData = {};
    tree.forEach(root => {
      this.mapOfExpandedData[root.Id] = this.convertTreeToList(root);
    });
  }

  CheckMenuWithChildren(list: MenuEntity[], item: MenuEntity, checked: boolean): void {
    item.IsChecked = checked;
    this.setDescendantsChecked(list, item, checked);
    if (item.Parent) {
      this.updateAncestors(list, item.Parent);
    }
  }

  private setDescendantsChecked(list: MenuEntity[], parent: MenuEntity, checked: boolean): void {
    list.filter(x => x.Parent?.Id === parent.Id).forEach(child => {
      child.IsChecked = checked;
      this.setDescendantsChecked(list, child, checked);
    });
  }

  private updateAncestors(list: MenuEntity[], ancestor: MenuEntity): void {
    const children = list.filter(x => x.Parent?.Id === ancestor.Id);
    ancestor.IsChecked = children.length > 0 && children.every(x => x.IsChecked);
    if (ancestor.Parent) {
      this.updateAncestors(list, ancestor.Parent);
    }
  }
  //#endregion

  //#region UserRole
  SearchUserRole(filter?: UserSearchEntity, change?: boolean, reset?: boolean): void {
    if (!this.Entity?.Id) {
      this.toastr.warning('', 'Chưa chọn !');
      return;
    }
    filter = filter ?? new UserSearchEntity();
    filter.RoleId = this.Entity.Id;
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

  SaveUserRole(filter?: UserSearchEntity, change?: boolean, reset?: boolean): void {
    if (!this.Entity?.Id) {
      this.toastr.warning('', 'Chưa chọn !');
      return;
    }

    const userIds = this.SysUsers.filter(x => x.IsChecked).map(x => x.Id);

    this.userRoleService.SaveByRole({ RoleId: this.Entity.Id, UserIds: userIds }).subscribe({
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

  get hasMenuSearch(): boolean {
    return !!this.normalizeText(this.menuSearchValue);
  }

  get filteredUsers(): UserEntity[] {
    return this.filterBySearch(this.SysUsers, this.userSearchValue, item => [
      item.UserName,
      item.FullName,
    ]);
  }

  isMenuVisible(item: MenuEntity): boolean {
    if (!this.hasMenuSearch) {
      return item.Level === 0 || item?.Parent?.IsExpand;
    }

    return this.filterBySearch([item], this.menuSearchValue, menu => [
      menu.Name,
      menu.Code,
      menu.Description,
    ]).length > 0;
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
