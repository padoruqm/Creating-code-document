import { Component, OnInit } from "@angular/core";
import { CommonComponent } from "@/app/common.component";
import { NotificationEntity, NotificationSearchEntity } from "@/app/services/system/notification/notification.entity";
import { NotificationService } from "@/app/services/system/notification/notification.service";
import { NotificationStateService } from "@/app/services/system/notification/notification-state.service";
import { AuthService } from "@/app/modules/auth/auth.service";
import { NzNotificationService } from "ng-zorro-antd/notification";
import { NzTableQueryParams } from "ng-zorro-antd/table";
import { Router } from "@angular/router";
import { NzModalService } from "ng-zorro-antd/modal";
import { ApiResponse } from "@/app/services/apiresponse";

@Component({
  selector: 'app-notification',
  templateUrl: './notification.component.html',
  styleUrl: './notification.component.scss',
})
export class NotificationComponent extends CommonComponent<NotificationEntity> implements OnInit {
  search: NotificationSearchEntity = new NotificationSearchEntity();

  constructor(
    public service: NotificationService,
    public toastr: NzNotificationService,
    public notifState: NotificationStateService,
    public authService: AuthService,
    public modal: NzModalService,
    private router: Router,
  ) {
    super(service, toastr, modal);
  }

  ngOnInit(): void {
    const userId = this.authService.currentUserValue?.Id;
    this.search.UserId = userId;
    void this.doSearch();
  }

  doSearch() {
    this.search.Skip = (this.pageIndex - 1) * this.pageSize;
    this.search.Take = this.pageSize;
    return this.Search(this.search, true);
  }

  onQueryParamsChange(event: NzTableQueryParams) {
    if (++this.queryParamsChangeEventCnt == 1) return;
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.search.Skip = (event.pageIndex - 1) * event.pageSize;
    this.search.Take = event.pageSize;
    this.doSearch();
  }

  onClickNotification(n: NotificationEntity): void {
    if (!n.IsRead)
      this.markNotificationAsRead(n, !n.Path);

    if (n.Path) {
      this.router.navigateByUrl(n.Path);
    }
  }

  markAllAsRead(): void {
    const userId = this.authService.currentUserValue?.Id;
    if (!userId) {
      this.toastr.error('', 'Không xác định được người dùng.');
      return;
    }

    this.service.IsReadAll(userId).subscribe((res: ApiResponse) => {
      if (res.IsError) {
        this.toastr.error('', res.Message);
        return;
      }

      this.syncNotificationState();
      void this.reloadCurrentPageAfterMutation();
    });
  }

  markAsReadOnly(n: NotificationEntity, event: Event): void {
    event.stopPropagation();
    this.markNotificationAsRead(n, true);
  }

  deleteNotification(n: NotificationEntity, event: Event): void {
    event.stopPropagation();
    if (!n.Id) {
      this.toastr.error('', 'Thông báo không hợp lệ.');
      return;
    }

    this.modal.confirm({
      nzTitle: 'Xóa thông báo',
      nzContent: `Bạn có chắc chắn muốn xóa thông báo <b>${n.Title || 'này'}</b>?`,
      nzOkText: 'Xóa',
      nzOkDanger: true,
      nzCancelText: 'Hủy',
      nzOnOk: () => {
        this.service.Delete(n.Id).subscribe((res: ApiResponse) => {
          if (res.IsError) {
            this.toastr.error('', res.Message);
            return;
          }

          this.syncNotificationState();
          void this.reloadCurrentPageAfterMutation();
          this.toastr.success('', res.Message || 'Xóa thông báo thành công!');
        });
      }
    });
  }

  timeAgo(date: Date | string): string {
    if (!date) return '';
    const d = new Date(date);
    const diffMins = Math.floor((Date.now() - d.getTime()) / 60000);
    if (diffMins < 1) return 'Vừa xong';
    if (diffMins < 60) return `${diffMins} phút trước`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} giờ trước`;
    return `${Math.floor(diffHours / 24)} ngày trước`;
  }

  getNotificationIcon(module?: string): string {
    const key = (module || '').toLowerCase();
    if (key.includes('report')) return 'chart-column';
    if (key.includes('system')) return 'gear';
    if (key.includes('user')) return 'user';
    return 'bell';
  }

  private markNotificationAsRead(n: NotificationEntity, reloadCurrentPageOnSuccess: boolean): void {
    if (n.IsRead) return;
    if (!n.Id) {
      this.toastr.error('', 'Thông báo không hợp lệ.');
      return;
    }

    n.IsRead = true;
    this.service.IsRead(n.Id).subscribe((res: ApiResponse) => {
      if (res.IsError) {
        n.IsRead = false;
        this.toastr.error('', res.Message);
        return;
      }

      this.syncNotificationState();
      if (reloadCurrentPageOnSuccess)
        void this.reloadCurrentPageAfterMutation();
    });
  }

  private syncNotificationState(): void {
    this.notifState.refreshCount();
    this.notifState.loadNotifications();
  }

  private async reloadCurrentPageAfterMutation(): Promise<void> {
    await this.doSearch();
    if (this.pageIndex > 1 && this.Entities.length === 0) {
      this.pageIndex--;
      await this.doSearch();
    }
  }
}
