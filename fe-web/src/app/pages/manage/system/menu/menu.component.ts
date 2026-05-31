import { Common, CommonEntity } from "../../../../services/common";
import { Component, OnInit } from "@angular/core";
import { MenuEntity, MenuSearchEntity } from "../../../../services/system/menu/menu.entity";

import { CommonComponent } from "../../../../common.component";
import { MenuService } from "../../../../services/system/menu/menu.service";
import { NzModalService } from "ng-zorro-antd/modal";
import { NzNotificationService } from "ng-zorro-antd/notification";

@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.scss'
})
export class MenuComponent extends CommonComponent<MenuEntity> implements OnInit {
  search: MenuSearchEntity = new MenuSearchEntity();
  Modules: CommonEntity[] = Common.ListModule;

  constructor(
    public service: MenuService,
    public toastr: NzNotificationService,
    public modal: NzModalService,
  ) {
    super(service, toastr, modal);
    this.Search(this.search, true);
  }

  ngOnInit(): void { }

  GetModule(id: number): CommonEntity {
    return this.Modules.find(item => item.Id === id) ?? null;
  }

  override showEntity(entity: MenuEntity, type?: any): void {
    this.titleModal = this.getModalTitle(type);
    if (entity?.Id) {
      this.GetById(entity.Id).then(() => {
        this.Entity.ModuleCommon = this.GetModule(this.Entity.Module);
        this.viewModal = true;
      });
    } else {
      Object.assign(this.Entity, entity);
      this.Entity.ModuleCommon = this.GetModule(this.Entity.Module);
      this.viewModal = true;
    }
  }
}
