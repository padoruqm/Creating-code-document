import { ErrorLogEntity, ErrorLogSearchEntity } from "@/app/services/system/error-log/error-log.entity";
import { Component, OnInit } from "@angular/core";

import { CommonComponent } from "@/app/common.component";
import { ErrorLogService } from "@/app/services/system/error-log/error-log.service";
import { NzModalService } from "ng-zorro-antd/modal";
import { NzNotificationService } from "ng-zorro-antd/notification";

@Component({
  selector: 'app-error-log',
  templateUrl: './error-log.component.html',
  styleUrl: './error-log.component.scss'
})
export class ErrorLogComponent extends CommonComponent<ErrorLogEntity> implements OnInit {
  search: ErrorLogSearchEntity = new ErrorLogSearchEntity();

  constructor(
    public service: ErrorLogService,
    public confirm: NzModalService,
    public toastr: NzNotificationService,
  ) {
    super(service, toastr);
    this.Search(this.search, true);
  }

  ngOnInit(): void {}
}
