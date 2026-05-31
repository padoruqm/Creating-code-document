import { CommonComponent } from '@/app/common.component';
import { AiChatSessionEntity, AiChatSessionSearchEntity } from '@/app/services/ai/chat/ai-chat.entity';
import { AiChatSessionService } from '@/app/services/ai/chat/ai-chat-session.service';
import { ApiResponse } from '@/app/services/apiresponse';
import { AuthService } from '@/app/modules/auth/auth.service';
import { MenuEntity, MenuSearchEntity } from '@/app/services/system/menu/menu.entity';
import { MenuService } from '@/app/services/system/menu/menu.service';
import { UserEntity } from '@/app/services/system/user/user.entity';
import { MenuComponent } from '@_metronic/kotlin/components';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'app-sidebar-menu',
  templateUrl: './sidebar-menu.component.html',
  styleUrl: './sidebar-menu.component.scss'
})
export class SidebarMenuComponent extends CommonComponent<MenuEntity> implements OnInit, OnDestroy {
  search: MenuSearchEntity = new MenuSearchEntity();
  private menu$ = new BehaviorSubject<MenuEntity[] | null>(null);
  private menuLoadedForUserId: string | null = null;

  chatSessions: AiChatSessionEntity[] = [];
  activeSessionId: string = null;

  constructor(
    public service: MenuService,
    private authService: AuthService,
    public sessionService: AiChatSessionService,
    public toastr: NzNotificationService,
    private router: Router
  ) {
    super(service, toastr);
  }

  ngOnInit(): void {
    this.loadMenuForUser(this.authService.currentUserValue);
    this.LoadChatSessions();

    const titleUpdatedSub = this.sessionService.titleUpdated$.subscribe(({ sessionId, title }) => {
      const session = this.chatSessions.find(s => s.Id === sessionId);
      if (session) {
        session.Title = title;
      }
    });
    this.unsubscribe.push(titleUpdatedSub);

    const authSub = this.authService.currentUser$.subscribe((user: UserEntity) => {
      if (user?.Id) {
        this.loadMenuForUser(user);
      } else {
        this.Entities = [];
        this.menuLoadedForUserId = null;
        this.menu$.next(null);
      }
    });
    this.unsubscribe.push(authSub);

    const routerSub = this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        MenuComponent.reinitialization();
        const urlTree = this.router.parseUrl(this.router.url);
        this.activeSessionId = urlTree.queryParams['sessionId'] || null;
      }
    });
    this.unsubscribe.push(routerSub);
  }

  LoadChatSessions(): void {
    const search = new AiChatSessionSearchEntity();
    const user = this.sessionService.currentUserValue;
    if (user?.Id) {
      search.UserId = user.Id;
    } else {
      search.GuestKey = this.sessionService.GetOrCreateGuestKey();
    }

    this.sessionService.GetSessions(search).subscribe((res: ApiResponse) => {
      if (!res.IsError) {
        this.chatSessions = res.Data || [];
      }
    });
  }

  NewChat(): void {
    const user = this.sessionService.currentUserValue;
    const body: any = { Title: 'New Chat' };
    if (user?.Id) {
      body.UserId = user.Id;
    } else {
      body.GuestKey = this.sessionService.GetOrCreateGuestKey();
    }

    this.sessionService.AddSession(body).subscribe((res: ApiResponse) => {
      if (!res.IsError) {
        const session: AiChatSessionEntity = res.Data;
        this.chatSessions = [session, ...this.chatSessions];
        this.OpenSession(session.Id);
      }
    });
  }

  OpenSession(sessionId: string): void {
    this.activeSessionId = sessionId;
    this.router.navigate(['/home-chat'], { queryParams: { sessionId } });
  }

  DeleteSession(event: MouseEvent, sessionId: string): void {
    event.stopPropagation();
    const guestKey = this.isLoggedIn ? null : this.sessionService.GetOrCreateGuestKey();
    this.sessionService.DeleteSession(sessionId, guestKey ?? undefined).subscribe((res: ApiResponse) => {
      if (!res.IsError) {
        this.chatSessions = this.chatSessions.filter(s => s.Id !== sessionId);
        if (this.activeSessionId === sessionId) {
          this.activeSessionId = null;
          this.router.navigate(['/home-chat']);
        }
      }
    });
  }

  get isLoggedIn(): boolean {
    return !!this.sessionService.currentUserValue;
  }

  ngOnDestroy(): void {
    this.unsubscribe.forEach((sb) => sb.unsubscribe());
    this.menu$.next(null);
  }

  loadMenuIfNeeded(): void {
    if (!this.menu$.value) {
      this.loadMenuForUser(this.authService.currentUserValue);
    }
  }

  private loadMenuForUser(user: UserEntity | null): void {
    const currentUser = user?.Id ? user : this.authService.currentUserValue;
    if (!currentUser?.Id) {
      return;
    }

    if (this.menuLoadedForUserId === currentUser.Id && this.menu$.value) {
      return;
    }

    this._crcUser = currentUser;
    this.search.Take = null;
    this.search.CurrentUserId = currentUser.Id;

    const menuSub = this.service.GetMenuByRole(this.search).subscribe((res) => {
      if (!res.IsError) {
        this.Entities = res.Data || [];
        this.menuLoadedForUserId = currentUser.Id;
        this.menu$.next(this.Entities);
        setTimeout(() => MenuComponent.reinitialization(), 0);
      }
    });

    this.unsubscribe.push(menuSub);
  }

  setNavActive(item) {
    this.Entities.filter(nav => {
      if (nav !== item) {
        nav.IsActive = false;
      }
      if (nav.InverseParent && nav.InverseParent.includes(item)) {
        nav.IsActive = true;
      }
      if (nav.InverseParent) {
        nav.InverseParent.filter(subEntities => {
          if (subEntities.InverseParent && subEntities.InverseParent.includes(item)) {
            nav.IsActive = true;
            subEntities.IsActive = true;
          }
        });
      }
    });
  }

  toggleNavActive(item) {
    if (!item.IsActive) {
      this.Entities.forEach(a => {
        if (this.Entities.includes(item)) {
          a.IsActive = false;
        }
        if (!a.InverseParent) {
          return false;
        }
        a.InverseParent.forEach(b => {
          if (a.InverseParent.includes(item)) {
            b.IsActive = false;
          }
        });
      });
    }
    item.IsActive = !item.IsActive;
  }
}
