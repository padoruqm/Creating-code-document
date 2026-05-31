import { Component, OnInit } from "@angular/core";

import { CommonComponent } from "@/app/common.component";
import { MasterDatumService } from "@/app/services/system/master-datum/master-datum.service";
import { SysFeedbackEntity, SysFeedbackSearchEntity } from "@/app/services/system/sys-feedback/sys-feedback.entity";
import { SysFeedbackService } from "@/app/services/system/sys-feedback/sys-feedback.service";
import { NzModalService } from "ng-zorro-antd/modal";
import { NzNotificationService } from "ng-zorro-antd/notification";

@Component({
  selector: 'app-sys-feedback',
  templateUrl: './sys-feedback.component.html',
  styleUrl: './sys-feedback.component.scss'
})
export class SysFeedbackComponent extends CommonComponent<SysFeedbackEntity> implements OnInit {
  search = new SysFeedbackSearchEntity();

  constructor(
    public service: SysFeedbackService,
    public masterDatumService: MasterDatumService,
    public toastr: NzNotificationService,
    public modal: NzModalService,
  ) {
    super(service, toastr, modal);
    this.Entity = new SysFeedbackEntity();
    this.Search(this.search, false);
  }

  ngOnInit(): void { }

  override showEntity(entity: SysFeedbackEntity, type?: any): void {
    this.titleModal = this.getModalTitle(type);
    if (entity?.Id) {
      this.GetById(entity.Id).then(() => {
        this.viewModal = true;
      });
    } else {
      this.Entity = new SysFeedbackEntity({
        Star: 5,
        IsRecommend: true,
        IsShowPortal: false,
        IsAnonymous: false,
        DisplayOrder: 0
      });
      this.viewModal = true;
    }
  }
}
