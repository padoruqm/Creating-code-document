import { ActionLogEntity, ActionLogSearchEntity } from "@/app/services/system/action-log/action-log.entity";
import { Component, OnInit } from "@angular/core";

import { ActionLogService } from "@/app/services/system/action-log/action-log.service";
import { ApiResponse } from "@/app/services/apiresponse";
import { CommonComponent } from "@/app/common.component";
import { NzModalService } from "ng-zorro-antd/modal";
import { NzNotificationService } from "ng-zorro-antd/notification";
import saveAs from "file-saver";

@Component({
  selector: 'app-action-log',
  templateUrl: './action-log.component.html',
  styleUrl: './action-log.component.scss'
})
export class ActionLogComponent extends CommonComponent<ActionLogEntity> implements OnInit {
  search: ActionLogSearchEntity = new ActionLogSearchEntity();

  constructor(
    public service: ActionLogService,
    public confirm: NzModalService,
    public toastr: NzNotificationService,
  ) {
    super(service, toastr);
    this.Search(this.search, true);
  }
  ngOnInit(): void {
  }
  ExportExcel() {
    this.service.ExportExcel(this.search).subscribe((res: ApiResponse) => {
      if (!res.IsError) {
        var blob = this.base64ToBlob(res.Data.Data, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        saveAs(blob, res.Data.Name);
      }
      else {
        this.toastr.error('', res.Message);
      }
    });
  }
}
