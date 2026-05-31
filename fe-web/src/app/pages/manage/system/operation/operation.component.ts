import { CommonComponent } from '@/app/common.component';
import { ApiResponse } from '@/app/services/apiresponse';
import { OperationEntity, OperationSearchEntity } from '@/app/services/system/operation/operation.entity';
import { OperationService } from '@/app/services/system/operation/operation.service';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import saveAs from 'file-saver';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzNotificationService } from 'ng-zorro-antd/notification';

@Component({
  selector: 'app-operation',
  templateUrl: './operation.component.html',
  styleUrl: './operation.component.scss'
})
export class OperationComponent extends CommonComponent<OperationEntity> implements OnInit {
  @ViewChild('fileInput') fileInput: ElementRef;
  search = new OperationSearchEntity();
  constructor(
    public service: OperationService,
    public toastr: NzNotificationService,
    public modal: NzModalService,
    public title: Title
  ) {
    super(service);
    this.Entity = new OperationEntity();
    this.Search(this.search, false);
  }

  ngOnInit(): void { }

  ImportExcel(event) {
    if (event.target.files && event.target.files[0]) {
      if (!event.target.files[0].name.includes(".xlsx")) { this.toastr.error('', 'File không đúng định dạng.'); return; }
      this.modal.confirm({
        nzTitle: 'Xác nhận nhập excel?',
        nzContent: 'File: ' + event.target.files[0].name,
        nzOkText: "Xác nhận",
        nzOnOk: () => {
          this.service.ImportExcel(event.target.files[0]).subscribe((res: ApiResponse) => {
            if (!res.IsError) {
              this.fileInput.nativeElement.value = "";
              this.Search(this.search, false)
              this.toastr.success('', 'Thao tác thành công!');
            }
            else {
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
