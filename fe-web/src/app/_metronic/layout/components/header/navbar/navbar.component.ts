import { AuthService, JwtPayload } from "@/app/modules/auth/auth.service";
import { Component, Input, OnDestroy, OnInit } from "@angular/core";
import { interval, map } from 'rxjs';
import { MenuComponent } from "@/app/_metronic/kotlin/components";

import { CommonComponent } from "@/app/common.component";
import { NotificationStateService } from "@/app/services/system/notification/notification-state.service";
import { SignalRService } from "@/app/services/signalr.service";
import { UserEntity } from "@/app/services/system/user/user.entity";
import { UserService } from "@/app/services/system/user/user.service";
import { ParamService } from "@/app/services/system/param/param.service";
import { ApiResponse } from "@/app/services/apiresponse";
import { jwtDecode } from 'jwt-decode';
import { Router } from "@angular/router";

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent extends CommonComponent<UserEntity> implements OnInit, OnDestroy {
  @Input() appHeaderDefaulMenuDisplay: boolean;
  @Input() isRtl: boolean;

  clock$ = interval(1000).pipe(map(() => new Date()));
  itemClass: string = 'ms-1 ms-lg-3';
  btnClass: string = 'btn btn-icon btn-custom btn-icon-muted btn-active-light btn-active-color-primary w-35px h-35px w-md-40px h-md-40px';
  userAvatarClass: string = 'symbol-35px symbol-md-40px';
  btnIconClass: string = 'fs-2 fs-md-1';

  readonly DEFAULT_MARQUEE = '🎉 Chào mừng mọi người đã đến hệ thống AI Documentation Generator — Tự động tạo tài liệu cho mã nguồn Python nhanh chóng và chính xác! 🚀';
  marqueeText: string = this.DEFAULT_MARQUEE.toUpperCase();

  currentUser: UserEntity | null = null;

  constructor(
    public service: UserService,
    public authService: AuthService,
    public paramService: ParamService,
    public router: Router,
    public notifState: NotificationStateService,
    public signalRService: SignalRService
  ) {
    super(service);
  }

  ngOnInit(): void {
    this.scheduleTokenCheck();
    this.LoadMarquee();
    const sub = this.authService.currentUser$.subscribe((user: UserEntity) => {
      this.currentUser = user;
      if (user?.Id) {
        this.notifState.startPolling();
        this.signalRService.connect(user.Id);
        setTimeout(() => MenuComponent.reinitialization(), 100);
      }
    });
    this.unsubscribe.push(sub);
    // Khởi tạo từ localStorage nếu subject chưa emit (load trang lần đầu)
    if (!this.currentUser?.Id) {
      const stored = this.authService.currentUserValue;
      if (stored?.Id) {
        this.currentUser = stored;
        this.notifState.startPolling();
        this.signalRService.connect(stored.Id);
      }
    }
  }

  ngOnDestroy(): void {
    this.notifState.stopPolling();
    this.signalRService.disconnect();
  }

  LoadMarquee(): void {
    this.paramService.GetByCode('MARQUEE_NOTICE').subscribe((res: ApiResponse) => {
      if (!res.IsError && res.Data?.Value) {
        this.marqueeText = String(res.Data.Value).toUpperCase();
      }
    });
  }

  goToLogin() {
    this.router.navigate(['/auth/login']);
  }

  goToRegister() {
    this.router.navigate(['/auth/register']);
  }

  scheduleTokenCheck() {
    const token = this.authService.getTokenFromLocalStorage();

    if (!token) {
      return;
    }

    try {
      const decoded = jwtDecode<JwtPayload>(token);

      if (decoded.exp) {
        const intervalId = setInterval(() => {
          const now = Date.now();
          const expireAt = decoded.exp * 1000;

          if (expireAt <= now) {
            console.log("ExpireDate!");
            clearInterval(intervalId);
            this.authService.Logout();
          }
        }, 5000);
      }
    } catch (error) {
      console.error("Invalid token:", error);
      this.authService.Logout();
    }
  }
}
