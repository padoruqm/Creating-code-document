import { Injectable, OnDestroy } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { NotificationStateService } from './system/notification/notification-state.service';
import { NotificationEntity } from './system/notification/notification.entity';

@Injectable({ providedIn: 'root' })
export class SignalRService implements OnDestroy {
  private connection: signalR.HubConnection | null = null;

  constructor(private notifState: NotificationStateService) {}

  /** Kết nối SignalR Hub và join group theo userId */
  async connect(userId: string): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) return;

    const baseUrl = localStorage.getItem('ApiUrl') ?? '';

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(`${baseUrl}hubs/notification`)
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    // Nhận thông báo real-time từ server
    this.connection.on('ReceiveNotification', (payload: Partial<NotificationEntity>) => {
      this.notifState.addIncoming(payload);
    });

    // Reconnect lại group sau khi mất kết nối
    this.connection.onreconnected(async () => {
      await this.joinGroup(userId);
    });

    try {
      await this.connection.start();
      await this.joinGroup(userId);
    } catch (err) {
      console.warn('[SignalR] Không thể kết nối:', err);
    }
  }

  /** Ngắt kết nối (khi logout hoặc destroy) */
  async disconnect(): Promise<void> {
    if (this.connection) {
      await this.connection.stop();
      this.connection = null;
    }
  }

  private async joinGroup(userId: string): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      await this.connection.invoke('JoinUserGroup', userId);
    }
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
