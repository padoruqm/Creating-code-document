import { Component, OnInit } from "@angular/core";
import { SysNewEntity, SysNewSearchEntity } from "@/app/services/system/sys-new/sys-new.entity";

import { CommonComponent } from "@/app/common.component";
import { NzModalService } from "ng-zorro-antd/modal";
import { NzNotificationService } from "ng-zorro-antd/notification";
import { SysNewService } from "@/app/services/system/sys-new/sys-new.service";
import { MasterDatumService } from "@/app/services/system/master-datum/master-datum.service";
import { ApiResponse } from "@/app/services/apiresponse";

@Component({
  selector: 'app-sys-new',
  templateUrl: './sys-new.component.html',
  styleUrl: './sys-new.component.scss'
})
export class SysNewComponent extends CommonComponent<SysNewEntity> implements OnInit {
  search = new SysNewSearchEntity();
  editorRenderKey = 0;

  constructor(
    public service: SysNewService,
    public masterDatumService: MasterDatumService,
    public toastr: NzNotificationService,
    public modal: NzModalService,
  ) {
    super(service, toastr, modal);
    this.Entity = new SysNewEntity();
    this.Search(this.search, false);
  }

  ngOnInit(): void { }

  override showEntity(entity: SysNewEntity, type?: any): void {
    this.titleModal = this.getModalTitle(type);
    if (entity?.Id) {
      this.viewModal = false;
      this.service.getById(entity.Id).subscribe((res: ApiResponse) => {
        if (res.IsError) {
          this.toastr.error('', res.Message);
          this.Entity = new SysNewEntity();
          return;
        }

        this.Entity = new SysNewEntity(res.Data);
        this.editorRenderKey++;
        this.viewModal = true;
      });
    } else {
      this.Entity = new SysNewEntity();
      this.editorRenderKey++;
      this.viewModal = true;
    }
  }
}
