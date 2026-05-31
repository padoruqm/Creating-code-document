import { Component, OnInit } from "@angular/core";
import { MasterDatumEntity, MasterDatumSearchEntity } from "@/app/services/system/master-datum/master-datum.entity";

import { ApiResponse } from "@/app/services/apiresponse";
import { CommonComponent } from "@/app/common.component";
import { MasterDatumService } from "@/app/services/system/master-datum/master-datum.service";
import { NzModalService } from "ng-zorro-antd/modal";
import { NzNotificationService } from "ng-zorro-antd/notification";
import { Title } from "@angular/platform-browser";
import saveAs from "file-saver";

@Component({
  selector: 'app-master-datum',
  templateUrl: './master-datum.component.html',
  styleUrl: './master-datum.component.scss'
})
export class MasterDatumComponent extends CommonComponent<MasterDatumEntity> implements OnInit {
  search = new MasterDatumSearchEntity();
  constructor(
    public service: MasterDatumService,
    public toastr: NzNotificationService,
    public modal: NzModalService,
    public title: Title
  ) {
    super(service, toastr, modal);
    this.Entity = new MasterDatumEntity();
    this.Search(this.search, false);
  }
  ngOnInit(): void { }
  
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
