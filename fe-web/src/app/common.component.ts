import { BehaviorSubject, Observable, Subscription } from "rxjs";

import { AppConfiguration } from "./services/configuration";
import { Common } from "./services/common";
import { Entity } from "./services/entity";
import { FilterEntity } from "./services/filter.entity";
import { HttpService } from "./services/service";
import { NzModalService } from "ng-zorro-antd/modal";
import { NzNotificationService } from "ng-zorro-antd/notification";
import { NzTableQueryParams } from "ng-zorro-antd/table";
import { UserEntity } from "./services/system/user/user.entity";

export const defaultValues = {
  EmptyGuid: '00000000-0000-0000-0000-000000000000',
  EmptyDate: '1970-01-01 01:00:00.000 +0800',
  Password: 'Abc@#123'
}
//#region FORM_TYPE
type FormTypeBase = 'ADD' | 'EDIT' | 'INFO' | 'SAVE' | 'COPY' | 'DELETE';
const baseTypes: FormTypeBase[] = ['ADD', 'EDIT', 'INFO', 'SAVE', 'COPY', 'DELETE'];
export const FORM_TYPE = Object.freeze(
  baseTypes.reduce((acc, key) => {
    acc[key] = key;
    acc[`${key}MULTIPLE`] = `${key}MULTIPLE`;
    return acc;
  }, {} as Record<string, string>)
);
export type FormType = keyof typeof FORM_TYPE;
//#endregion
export class CommonComponent<T extends Entity> {
  readonly Default = defaultValues;
  public lengthColumnRpScroll = "";
  public viewModal: boolean = false;
  public maskClosable: boolean = false;
  public titleModal: string = "Thêm mới";
  public typeModalFormType: typeof FORM_TYPE = FORM_TYPE;
  public pdfSrcPrint: string;
  public isVisiblePrint: boolean = false;
  public checkAllEntities: boolean = false;
  Entities: T[] = [];
  Entity: T = new Entity() as T;
  total: number = 0;
  pageSize: number = 20;
  pageIndex: number = 1;
  frontPagination: boolean = false;
  scrollTable: any = { x: 'calc(100vw - 400px)', y: 'calc(100vh - 280px)' };
  sizeTable: 'middle' | 'small' | 'default' = 'small';
  queryParamsChangeEventCnt: number = 0;
  Errors: any[] = [];
  Temp: T = new Entity() as T;
  _crcUser: UserEntity = new UserEntity();
  _crcToken: string = "";
  Common: Common = new Common();
  Configuration: AppConfiguration = new AppConfiguration();
  //#region Observable & BehaviorSubject
  unsubscribe: Subscription[] = [];
  isLoading$: Observable<boolean>;
  isLoadingSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  currentApiResponse$: Observable<UserEntity>;
  currentApiResponseSubject: BehaviorSubject<UserEntity> = new BehaviorSubject<UserEntity>(null);
  currentUser$: Observable<UserEntity>;
  currentUserSubject: BehaviorSubject<UserEntity> = new BehaviorSubject<UserEntity>(null);
  currentToken$: Observable<string>;
  currentTokenSubject: BehaviorSubject<string> = new BehaviorSubject<string>(null);
  currentPageInfo$: Observable<string>;
  currentPageInfoSubject: BehaviorSubject<string> = new BehaviorSubject<string>(null);
  //#endregion

  constructor(
    public service: HttpService<T>,
    public toastr?: NzNotificationService,
    public modal?: NzModalService,
  ) {
    //#region Observable & BehaviorSubject
    this.isLoadingSubject = new BehaviorSubject<boolean>(false);
    this.currentApiResponse$ = this.currentApiResponseSubject.asObservable();
    this.currentUser$ = this.currentUserSubject.asObservable();
    this.currentToken$ = this.currentTokenSubject.asObservable();
    this.currentPageInfo$ = this.currentPageInfoSubject.asObservable();
    this.isLoading$ = this.isLoadingSubject.asObservable();
    //#endregion
    //#region Current
    this._crcUser = service._crsUser ?? null;
    this._crcToken = service._crsToken ?? null;
    //#endregion
    //#region T
    this.Entities = [] as T[];
    this.Entity = new Entity() as T;
    //#endregion
  }
  Search(filter?: FilterEntity, change?: boolean, reset?: boolean) {
    let search: FilterEntity = filter || new FilterEntity();
    if (!change) {
      this.pageIndex = 1;
      search.Skip = 0;
      this.queryParamsChangeEventCnt = 1;
    }
    let promise: Promise<T[]> = new Promise((resolve, reject) => {
      this.service.get(search).subscribe({
        next: res => {
          if (res.IsError) {
            this.toastr.error('', res.Message);
            this.Entity.Errors = res.Data;
            this.Entities = [];
            this.total = 0;
            resolve(res.Data);
          } else {
            if (!reset) this.Entity = new Entity() as T;
            this.Entities = res.Data;
            this.total = res.Count;
            this.checkAllEntities = false;
            resolve(this.Entities);
          }
        },
        error: err => {
          reject(err);
        },
        complete: () => {
        }
      });
    });
    return promise;
  }
  onQueryParamsChange(event: NzTableQueryParams, filter: FilterEntity) {
    if (++this.queryParamsChangeEventCnt == 1) {
      return
    };
    this.checkAllEntities = false;
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    filter.Skip = (event.pageIndex - 1) * event.pageSize;
    filter.Take = event.pageSize;
    this.Search(filter, true);
  }
  GetById(Id: string) {
    return new Promise((resolve, reject) => {
      const subscription = this.service.getById(Id).subscribe({
        next: res => {
          if (res.IsError) {
            this.toastr.error('', res.Message);
            this.Entity.Errors = res.Data;
            resolve(this.Entity);
          } else {
            this.Entity = res.Data;
            this.viewModal = true;
            resolve(this.Entity);
          }
        },
        error: err => {
          reject(err);
        },
        complete: () => {
          subscription.unsubscribe();
        }
      });
    });
  }
  showEntity(entity: T, type?: any) {
    this.titleModal = this.getModalTitle(type);
    if (entity && entity.Id) {
      this.GetById(entity.Id).then(() => { this.viewModal = true; })
    } else {
      Object.assign(this.Entity, entity);
      this.viewModal = true;
    }
  }
  Add(filter?: FilterEntity, change?: boolean, reset?: boolean) {
    this.isLoadingSubject.next(true);
    return new Promise((resolve, reject) => {
      const subscription = this.service.add(this.Entity).subscribe({
        next: res => {
          if (res.IsError) {
            this.toastr.error('', res.Message);
            this.Entity.Errors = res.Data;
            resolve(this.Entity);
          } else {
            this.toastr.success('', 'Thêm mới thành công!');
            this.viewModal = false;
            this.Search(filter, change, reset);
            resolve(res.Data);
          }
        },
        error: err => {
          reject(err);
        },
        complete: () => {
          this.isLoadingSubject.next(false);
          subscription.unsubscribe();
        }
      });
    });
  }
  AddMultiple(filter?: FilterEntity, change?: boolean, reset?: boolean) {
    this.isLoadingSubject.next(true);
    return new Promise((resolve, reject) => {
      const subscription = this.service.addMultiple(this.Entities).subscribe({
        next: res => {
          if (res.IsError) {
            this.toastr.error('', res.Message);
            this.Entity.Errors = res.Data;
            resolve(this.Entity);
          } else {
            this.toastr.success('', 'Thêm nhiều thành công!');
            this.viewModal = false;
            this.Search(filter, change, reset);
            resolve(res.Data);
          }
        },
        error: err => {
          reject(err);
        },
        complete: () => {
          this.isLoadingSubject.next(false);
          subscription.unsubscribe();
        }
      });
    });
  }
  Update(filter?: FilterEntity, change?: boolean, reset?: boolean) {
    this.isLoadingSubject.next(true);
    return new Promise((resolve, reject) => {
      const subscription = this.service.update(this.Entity).subscribe({
        next: res => {
          if (res.IsError) {
            this.toastr.error('', res.Message);
            this.Entity.Errors = res.Data;
            resolve(this.Entity);
          } else {
            this.toastr.success('', 'Cập nhật thành công!');
            this.viewModal = false;
            this.Search(filter, change, reset);
            resolve(res.Data);
          }
        },
        error: err => {
          reject(err);
        },
        complete: () => {
          this.isLoadingSubject.next(false);
          subscription.unsubscribe();
        }
      });
    });
  }
  UpdateMultiple(filter?: FilterEntity, change?: boolean, reset?: boolean) {
    this.isLoadingSubject.next(true);
    return new Promise((resolve, reject) => {
      const subscription = this.service.updateMultiple(this.Entities).subscribe({
        next: res => {
          if (res.IsError) {
            this.toastr.error('', res.Message);
            this.Entity.Errors = res.Data;
            resolve(this.Entity);
          } else {
            this.toastr.success('', 'Cập nhật nhiều thành công!');
            this.viewModal = false;
            this.Search(filter, change, reset);
            resolve(res.Data);
          }
        },
        error: err => {
          reject(err);
        },
        complete: () => {
          this.isLoadingSubject.next(false);
          subscription.unsubscribe();
        }
      });
    });
  }
  Save(filter?: FilterEntity, change?: boolean, reset?: boolean) {
    if (this.Entity.Id === this.Default.EmptyGuid || !this.Entity.Id) {
      this.Add(filter, change, reset);
    } else {
      this.Update(filter, change, reset);
    }
  }
  SaveMultiple(filter?: FilterEntity, change?: boolean, reset?: boolean) {
    if (this.Entity.Id === this.Default.EmptyGuid || !this.Entity.Id) {
      this.AddMultiple(filter, change, reset);
    } else {
      this.UpdateMultiple(filter, change, reset);
    }
  }
  Delete(Id: string, filter?: FilterEntity, change?: boolean, reset?: boolean) {
    return new Promise((resolve, reject) => {
      const subscription = this.service.delete(Id).subscribe({
        next: res => {
          if (res.IsError) {
            this.toastr.error('', res.Message);
            this.Entity.Errors = res.Data;
            resolve(this.Entity);
          } else {
            this.toastr.success('', 'Xóa thành công!');
            this.Search(filter, change, reset);
            resolve(res.Data);
          }
        },
        error: err => {
          reject(err);
        },
        complete: () => {
          subscription.unsubscribe();
        }
      });
    });
  }
  DeleteBody(filter?: FilterEntity, change?: boolean): void {
    this.modal.confirm({
      nzTitle: 'Xác nhận xóa',
      nzContent: 'Bạn có chắc chắn muốn xóa báo cáo này không?',
      nzOkText: "Xác nhận",
      nzOnOk: () => {
        this.service.deleteBody(this.Entity).subscribe(r => {
          if (r.IsError) {
            this.toastr.error('', r.Message);
            return;
          }
          this.Search(filter, change);
          this.Entity = new Entity() as T;
          this.toastr.success('', 'Thao tác thành công!');
        });
      },
      nzOnCancel: () => {
      }
    });
  }
  DeleteMultiple(filter?: FilterEntity, change?: boolean, reset?: boolean): void {
    let Ids = [];
    this.Entities.forEach(x => {
      if (x.IsChecked)
        Ids.push(x.Id);
    });
    if (Ids === null || Ids.length === 0) { this.toastr.error('', 'Chưa chọn bản ghi!'); return; }
    this.modal.confirm({
      nzTitle: 'Xác nhận xóa',
      nzContent: 'Bạn có chắc chắn muốn xóa những bản ghi này không?',
      nzOkText: "Xác nhận",
      nzOnOk: () => {
        this.service.deleteMultiple(Ids).subscribe(r => {
          if (r.IsError) {
            this.toastr.error('', r.Message);
            return;
          }
          if (filter) this.Search(filter, change, reset);
          this.toastr.success('', 'Thao tác thành công!');
        });
      },
      nzOnCancel: () => {
      }
    });
  }
  public CheckAllEntities($event?: boolean) {
    this.checkAllEntities = $event;
    this.Entities.forEach(x => {
      x.IsChecked = this.checkAllEntities;
    });
  }
  public CheckItemEntity() {
    let check = true;
    this.Entities.forEach(x => {
      if (!x.IsChecked) check = false;
    });
    this.checkAllEntities = check;
  }

  public ConfigJson() {
    this.isLoadingSubject.next(true);
    return new Promise((resolve, reject) => {
      const subscription = this.service.CurrentConfigJson().subscribe({
        next: res => { resolve(res.Data); },
        error: err => { reject(err); },
        complete: () => { this.isLoadingSubject.next(false); subscription.unsubscribe(); }
      });
    });
  }
  public getModalTitle(type?: string): string {
    const titles: Record<string, string> = {
      ADD: "THÊM MỚI",
      EDIT: "CẬP NHẬT",
      COPY: "SAO CHÉP",
      SAVE: "LƯU THÔNG TIN",
      DELETE: "XÓA",
    };
    const key = type?.toUpperCase();
    if (!key) return "THÔNG TIN CHI TIẾT";
    if (key.endsWith("MULTIPLE")) {
      const action = key.replace("MULTIPLE", "");
      return `${titles[action] ?? action} NHIỀU`;
    }
    return titles[key] ?? "THÔNG TIN CHI TIẾT";
  }
  public getFormType(type: string, multiple = false): string {
    return multiple ? `${type}MULTIPLE` : type;
  }
  Cancel() {
    this.Entity = new Entity() as T;
    this.viewModal = false;
  }
  HasOwnProperty(Dic: any, Key: string) {
    if (Dic !== null && Dic !== undefined) {
      return Dic.hasOwnProperty(Key);
    } else {
      return false;
    }
  }
  GetErrors(Dic: any, Key: string) {
    if (this.HasOwnProperty(Dic, Key)) {
      const error = Dic[Key];
      if (typeof error === 'string' && error.includes('field is required')) {
        return 'Bạn chưa nhập liệu.';
      }
      return Array.isArray(error) ? error.join(', ') : error;
    }
    return null;
  }
  public base64ToBlob(b64Data: string, contentType = ''): Blob {
    b64Data = b64Data.replace(/\s/g, '');
    const byteCharacters = atob(b64Data);
    const byteArray = new Uint8Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteArray[i] = byteCharacters.charCodeAt(i);
    }
    return new Blob([byteArray], { type: contentType });
  }
  public CopyText(url: string, val: string) {
    let selBox = document.createElement('textarea');
    selBox.style.position = 'fixed';
    selBox.style.left = '0';
    selBox.style.top = '0';
    selBox.style.opacity = '0';
    selBox.value = url + val;
    document.body.appendChild(selBox);
    selBox.focus();
    selBox.select();
    document.execCommand('copy');
    document.body.removeChild(selBox);
    this.toastr.success('', 'Sao chép thành công!');
  }
  public getPropertyOfObject(obj) {
    let lst = [];
    for (var key in obj) {
      lst.push(key);
    }
    return lst;
  }
  public Collapse(entity: any, isExpand: boolean): void {
    entity.IsExpand = isExpand;
  }
  handleCheckAll<T extends Entity>(
    list: T[],
    isAllChecked: boolean,
    entityValue: any,
    idSetter?: (item: T, value: any | null) => void,
    checkedSetter?: (item: T, value: boolean) => void,
    childrenSelector?: (item: T) => T[] | undefined | null
  ): void {
    const checkRecursive = (items: T[]): void => {
      for (const item of items) {
        if (checkedSetter) {
          checkedSetter(item, isAllChecked);
        } else if ('IsChecked' in item) {
          (item as any).IsChecked = isAllChecked;
        }
        if (idSetter) {
          idSetter(item, isAllChecked ? entityValue : null);
        }
        const children = childrenSelector?.(item);
        if (children?.length) {
          checkRecursive(children);
        }
      }
    };
    if (list?.length) {
      checkRecursive(list);
    }
  }
  isAllItemsChecked<T>(
    list: T[],
    isCheckedSelector: (item: T) => boolean,
    childrenSelector?: (item: T) => T[] | undefined
  ): boolean {
    const getAllItems = (items: T[]): T[] =>
      items.flatMap(x => [
        x,
        ...(childrenSelector?.(x) ? getAllItems(childrenSelector(x)!) : [])
      ]);
    const allItems = getAllItems(list);
    return allItems.length > 0 && allItems.every(isCheckedSelector);
  }
  syncEntityValues<T>(
    list: T[],
    entityValue: any,
    assignValue: (item: T, value: any) => void,
    filterFn?: (item: T) => boolean,
    childrenSelector?: (item: T) => T[] | undefined
  ): void {
    const syncRecursive = (items: T[]) => {
      for (const item of items) {
        if (!filterFn || filterFn(item)) assignValue(item, entityValue);
        const children = childrenSelector?.(item);
        if (children && children.length > 0) syncRecursive(children);
      }
    };
    syncRecursive(list);
  }
}
