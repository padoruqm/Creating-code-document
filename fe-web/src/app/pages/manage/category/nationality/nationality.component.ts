import { Component, ElementRef, OnInit, ViewChild } from "@angular/core";
import { NationalityEntity, NationalitySearchEntity } from "@/app/services/category/nationality/nationality.entity";

import { ApiResponse } from "@/app/services/apiresponse";
import { CommonComponent } from "@/app/common.component";
import { NationalityService } from "@/app/services/category/nationality/nationality.service";
import { NzModalService } from "ng-zorro-antd/modal";
import { NzNotificationService } from "ng-zorro-antd/notification";
import { Title } from "@angular/platform-browser";
import saveAs from "file-saver";

@Component({
  selector: 'app-nationality',
  templateUrl: './nationality.component.html',
  styleUrl: './nationality.component.scss'
})
export class NationalityComponent extends CommonComponent<NationalityEntity> implements OnInit {
  search = new NationalitySearchEntity();

  @ViewChild('fileInput') fileInput: ElementRef;
  constructor(
    public service: NationalityService,
    public toastr: NzNotificationService,
    public modal: NzModalService,
    public title: Title
  ) {
    super(service);
    this.Entity = new NationalityEntity();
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
  ImportExcel(event) {
    if (event.target.files && event.target.files[ 0 ]) {
      if (!event.target.files[ 0 ].name.includes(".xlsx")) { this.toastr.error('', 'File không đúng định dạng.'); return; }
      this.modal.confirm({
        nzTitle: 'Xác nhận nhập excel?',
        nzContent: 'File: ' + event.target.files[ 0 ].name,
        nzOkText: "Xác nhận",
        nzOnOk: () => {
          this.service.ImportExcel(event.target.files[ 0 ]).subscribe((res: ApiResponse) => {
            if (!res.IsError) {
              this.fileInput.nativeElement.value = "";
              this.Search(this.search, false)
              this.toastr.success('', 'Thao tác thành công!');
            }
            else {
              this.fileInput.nativeElement.value = "";
              if (res.Code === 102) {
                var mediaType = "data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,";
                var a = document.createElement("a");
                a.href = mediaType + res.Data;
                a.download = 'Bang_ERROR_' + new Date().getDate() + '.xlsx';
                document.body.appendChild(a);
                a.click();
                a.remove();
              } else {
                this.toastr.error('', res.Message);
              }
            }
          });
        },
        nzOnCancel: () => {
          this.fileInput.nativeElement.value = "";
        }
      });
    }
  }
}

