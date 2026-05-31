import { CommonComponent } from "@/app/common.component";
import { ApiResponse } from "@/app/services/apiresponse";
import { ProvinceService } from "@/app/services/category/province/province.service";
import { WardEntity, WardSearchEntity } from "@/app/services/category/ward/ward.entity";
import { WardService } from "@/app/services/category/ward/ward.service";
import { Component, OnInit } from "@angular/core";
import { Title } from "@angular/platform-browser";
import saveAs from "file-saver";
import { NzModalService } from "ng-zorro-antd/modal";
import { NzNotificationService } from "ng-zorro-antd/notification";


@Component({
  selector: 'app-ward',
  templateUrl: './ward.component.html',
  styleUrl: './ward.component.scss'
})
export class WardComponent extends CommonComponent<WardEntity> implements OnInit {
  search = new WardSearchEntity();
  constructor(
    public service: WardService,
    public proService: ProvinceService,
    public toastr: NzNotificationService,
    public modal: NzModalService,
    public title: Title
  ) {
    super(service);
    this.Entity = new WardEntity();
    this.Search(this.search, false);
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


