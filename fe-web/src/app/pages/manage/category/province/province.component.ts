import { CommonComponent } from "@/app/common.component";
import { ApiResponse } from "@/app/services/apiresponse";
import { ProvinceEntity, ProvinceSearchEntity } from "@/app/services/category/province/province.entity";
import { ProvinceService } from "@/app/services/category/province/province.service";
import { Component, OnInit } from "@angular/core";
import { Title } from "@angular/platform-browser";
import saveAs from "file-saver";
import { NzModalService } from "ng-zorro-antd/modal";
import { NzNotificationService } from "ng-zorro-antd/notification";


@Component({
  selector: 'app-province',
  templateUrl: './province.component.html',
  styleUrl: './province.component.scss'
})
export class ProvinceComponent extends CommonComponent<ProvinceEntity> implements OnInit {
  search = new ProvinceSearchEntity();
  constructor(
    public service: ProvinceService,
    public toastr: NzNotificationService,
    public modal: NzModalService,
    public title: Title
  ) {
    super(service, toastr, modal);
    this.Entity = new ProvinceEntity();
    this.Search(this.search, true);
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
