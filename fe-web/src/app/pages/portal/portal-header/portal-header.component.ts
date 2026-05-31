import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from './../../../modules/auth/auth.service';
import { UserEntity } from '@/app/services/system/user/user.entity';

@Component({
  selector: 'app-portal-header',
  templateUrl: './portal-header.component.html',
  styleUrl: './portal-header.component.scss'
})
export class PortalHeaderComponent implements OnInit, OnDestroy {
  menuOpen = false;
  currentUser: UserEntity | null = null;
  private unsubscribe: Array<{ unsubscribe: () => void }> = [];

  navItems = [
    { label: 'Trang chủ', link: '/portal' },
    { label: 'Giới thiệu', link: '/portal/about' },
    { label: 'Phản hồi', link: '/portal/feedback' },
    { label: 'Tin tức', link: '/portal/news' },
    { label: 'Liên hệ', link: '/portal/contact' },
    { label: 'Chính sách bảo mật', link: '/portal/privacy-policy' },
    { label: 'Điều khoản sử dụng', link: '/portal/terms-of-use' },
  ];

  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const sub = this.authService.currentUser$.subscribe((user: UserEntity) => {
      this.currentUser = user;
    });
    this.unsubscribe.push(sub);

    if (!this.currentUser?.Id) {
      const stored = this.authService.currentUserValue;
      if (stored) {
        this.currentUser = stored;
      }
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe.forEach((sb) => sb.unsubscribe());
  }

  get displayName(): string {
    return this.currentUser?.FullName || this.currentUser?.UserName || 'bạn';
  }

  get avatarInitial(): string {
    return this.displayName.trim().charAt(0).toUpperCase();
  }

  goToLogin() {
    this.router.navigate(['/auth/login']);
  }

  goToRegister() {
    this.router.navigate(['/auth/register']);
  }

  goToApp() {
    this.router.navigate(['/home-chat']);
  }
}
