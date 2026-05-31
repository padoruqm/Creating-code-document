import { Component, HostBinding, OnInit } from '@angular/core';
import { NotificationEntity } from '@/app/services/system/notification/notification.entity';
import { NotificationStateService } from '@/app/services/system/notification/notification-state.service';
import { AuthService } from '@/app/modules/auth/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-notifications-inner',
  templateUrl: './notifications-inner.component.html',
})
export class NotificationsInnerComponent implements OnInit {
  @HostBinding('class') class =
    'menu menu-sub menu-sub-dropdown menu-column w-375px';
  @HostBinding('attr.data-kt-menu') dataKtMenu = 'true';

  get isAuthenticated(): boolean {
    return !!this.authService.currentUserValue?.Id;
  }

  constructor(
    public notifState: NotificationStateService,
    public authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (this.isAuthenticated) {
      this.notifState.loadNotifications();
    }
  }

  onClickNotification(n: NotificationEntity): void {
    if (!n.IsRead) {
      if (n.Id) {
        this.notifState.markAsRead(n.Id);
      } else {
        this.notifState.loadNotifications();
      }
    }
    if (n.Path) {
      this.router.navigateByUrl(n.Path);
    }
  }

  markAllAsRead(): void {
    this.notifState.markAllAsRead();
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
}
