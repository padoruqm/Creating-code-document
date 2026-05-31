import { Injectable, computed, signal } from '@angular/core';
import { AuthService } from '@/app/modules/auth/auth.service';
import { ApiResponse } from '@/app/services/apiresponse';
import { NotificationEntity, NotificationSearchEntity } from './notification.entity';
import { NotificationService } from './notification.service';

@Injectable({ providedIn: 'root' })
export class NotificationStateService {
  private _unreadCount = signal(0);
  private _notifications = signal<NotificationEntity[]>([]);
  private _isLoading = signal(false);
  private _totalCount = signal(0);

  readonly unreadCount = this._unreadCount.asReadonly();
  readonly notifications = this._notifications.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly totalCount = this._totalCount.asReadonly();
  readonly hasUnread = computed(() => this._unreadCount() > 0);
  readonly badgeLabel = computed(() => {
    const c = this._unreadCount();
    return c > 99 ? '99+' : String(c);
  });

  private pollingRef: ReturnType<typeof setInterval> | null = null;

  constructor(
    private notificationService: NotificationService,
    private authService: AuthService
  ) {}

  /** Bắt đầu polling đếm thông báo chưa đọc, mặc định mỗi 30 giây */
  startPolling(intervalMs = 30_000): void {
    this.refreshCount();
    this.pollingRef = setInterval(() => this.refreshCount(), intervalMs);
  }

  stopPolling(): void {
    if (this.pollingRef !== null) {
      clearInterval(this.pollingRef);
      this.pollingRef = null;
    }
  }

  refreshCount(): void {
    if (!this.authService.currentUserValue) return;
    this.notificationService.Count().subscribe((res: ApiResponse) => {
      if (!res.IsError) this._unreadCount.set(res.Data ?? 0);
    });
  }

  loadNotifications(page = 1, pageSize = 15): void {
    const userId = this.authService.currentUserValue?.Id;
    if (!userId) {
      this._notifications.set([]);
      this._totalCount.set(0);
      return;
    }
    this._isLoading.set(true);
    const search = new NotificationSearchEntity();
    search.UserId = userId;
    search.IsRead = false; // Dropdown chỉ hiện thông báo chưa đọc
    search.Skip = (page - 1) * pageSize;
    search.Take = pageSize;
    this.notificationService.get(search).subscribe((res: ApiResponse) => {
      this._isLoading.set(false);
      if (!res.IsError) {
        this._notifications.set(res.Data?.List ?? res.Data ?? []);
        this._totalCount.set(res.Data?.Count ?? 0);
      }
    });
  }

  markAsRead(id: string): void {
    if (!id) {
      console.warn('[Notification] markAsRead called without id');
      this.loadNotifications();
      return;
    }

    this.notificationService.IsRead(id).subscribe((res: ApiResponse) => {
      if (!res.IsError) {
        this._notifications.update(list => list.filter(n => n.Id !== id));
        this.refreshCount();
        this.loadNotifications();
      }
    });
  }

  markAllAsRead(): void {
    const userId = this.authService.currentUserValue?.Id;
    if (!userId) return;
    this.notificationService.IsReadAll(userId).subscribe((res: ApiResponse) => {
      if (!res.IsError) {
        this._notifications.set([]);
        this._unreadCount.set(0);
        this.refreshCount();
        this.loadNotifications();
      }
    });
  }

  /** Nhận thông báo mới từ SignalR — thêm vào đầu danh sách và tăng số đếm */
  addIncoming(payload: Partial<NotificationEntity>): void {
    const notif = this.normalizeIncomingNotification(payload);
    if (!notif.Id) {
      console.warn('[Notification] Incoming payload missing id', payload);
      this.loadNotifications();
      this.refreshCount();
      return;
    }

    this._notifications.update(list => {
      const next = [notif, ...list.filter(n => n.Id !== notif.Id)];
      return next.slice(0, 15);
    });
    this._unreadCount.update(c => c + 1);
  }

  private normalizeIncomingNotification(payload: Partial<NotificationEntity>): NotificationEntity {
    const source = payload as Record<string, any>;

    return new NotificationEntity({
      Id: source['Id'] ?? source['id'] ?? null,
      UserId: source['UserId'] ?? source['userId'] ?? null,
      Title: source['Title'] ?? source['title'] ?? null,
      Content: source['Content'] ?? source['content'] ?? null,
      Path: source['Path'] ?? source['path'] ?? null,
      Module: source['Module'] ?? source['module'] ?? null,
      ModuleId: source['ModuleId'] ?? source['moduleId'] ?? null,
      IsRead: source['IsRead'] ?? source['isRead'] ?? false,
      CreatedAt: source['CreatedAt'] ?? source['createdAt'] ?? new Date(),
    });
  }
}
