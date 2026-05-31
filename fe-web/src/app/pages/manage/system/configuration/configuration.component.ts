import { CommonComponent } from '@/app/common.component';
import { ParamEntity, ParamSearchEntity } from '@/app/services/system/param/param.entity';
import { ParamService } from '@/app/services/system/param/param.service';
import { Component, OnInit } from '@angular/core';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { ApiResponse } from '@/app/services/apiresponse';
import saveAs from 'file-saver';

@Component({
  selector: 'app-configuration',
  templateUrl: './configuration.component.html',
  styleUrl: './configuration.component.scss'
})
export class ConfigurationComponent extends CommonComponent<ParamEntity> implements OnInit {
  search: ParamSearchEntity = new ParamSearchEntity();

  constructor(
    public service: ParamService,
    public toastr: NzNotificationService,
  ) {
    super(service, toastr);
    this.Search(this.search, true);
  }

  ngOnInit(): void { }

  ExportExcel() {
    this.service.ExportExcel(this.search).subscribe((res: ApiResponse) => {
      if (!res.IsError) {
        const blob = this.base64ToBlob(res.Data.Data, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        saveAs(blob, res.Data.Name);
      } else {
        this.toastr.error('', res.Message);
      }
    });
  }
}
