import { CommonComponent } from "@/app/common.component";
import { UserEntity } from "@/app/services/system/user/user.entity";
import { UserService } from "@/app/services/system/user/user.service";
import { LayoutType } from "@_metronic/layout/core/configs/config";
import { LayoutService } from "@_metronic/layout/core/layout.service";
import { Component, Input, OnDestroy, OnInit } from "@angular/core";


@Component({
  selector: 'app-sidebar-logo',
  templateUrl: './sidebar-logo.component.html',
  styleUrl: './sidebar-logo.component.scss',
})
export class SidebarLogoComponent extends CommonComponent<UserEntity> implements OnInit, OnDestroy {
  // private unsubscribe: Subscription[] = [];
  @Input() toggleButtonClass: string = '';
  @Input() toggleEnabled: boolean;
  @Input() toggleType: string = '';
  @Input() toggleState: string = '';
  currentLayoutType: LayoutType | null;

  toggleAttr: string;

  constructor(private layout: LayoutService, public service: UserService,) { super(service) }

  ngOnInit(): void {
    this.toggleAttr = `app-sidebar-${this.toggleType}`;
    const layoutSubscr = this.layout.currentLayoutTypeSubject
      .asObservable()
      .subscribe((layout) => {
        this.currentLayoutType = layout;
      });
    this.unsubscribe.push(layoutSubscr);
  }

  ngOnDestroy() {
    this.unsubscribe.forEach((sb) => sb.unsubscribe());
  }
}
