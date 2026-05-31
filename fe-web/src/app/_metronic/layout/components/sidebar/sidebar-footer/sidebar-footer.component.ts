import { Component, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from '@/app/modules/auth/auth.service';
import { NotificationStateService } from '@/app/services/system/notification/notification-state.service';
import { UserEntity } from '@/app/services/system/user/user.entity';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-sidebar-footer',
  templateUrl: './sidebar-footer.component.html',
  styleUrl: './sidebar-footer.component.scss',
})
export class SidebarFooterComponent implements OnInit, OnDestroy {
  currentUser: UserEntity | null = null;
  private unsubscribe: Subscription[] = [];

  constructor(
    private authService: AuthService,
    public notifState: NotificationStateService,
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUserValue;

    const sub = this.authService.currentUser$.subscribe((user: UserEntity) => {
      if (user) {
        this.currentUser = user;
      }
    });

    this.unsubscribe.push(sub);
  }

  ngOnDestroy(): void {
    this.unsubscribe.forEach((sb) => sb.unsubscribe());
  }

  logout(): void {
    this.authService.Logout();
  }
}
