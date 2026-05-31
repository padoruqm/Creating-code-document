import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  EventEmitter,
  Input,
  NgModule,
  OnChanges,
  OnInit,
  Output,
  ViewChild,
  ViewContainerRef
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { saveAs } from 'file-saver';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzTreeSelectModule } from 'ng-zorro-antd/tree-select';
import { NzUploadFile, NzUploadModule } from 'ng-zorro-antd/upload';
import { ApiResponse } from '../../../services/apiresponse';
import { FileEntity } from '../../../services/system/file/file.entity';
import { FileService } from '../../../services/system/file/file.service';


@Component({
  selector: 'file-custom',
  templateUrl: './file-custom.component.html',
  styleUrls: [ './file-custom.component.css' ]
})
export class FileCustomComponent implements OnInit, OnChanges {
  @ViewChild('file') file: ElementRef;
  @Input() LabelFile = 'Upload';
  @Input() intValue: any = null;
  @Input() CheckTypeFile = '*';
  @Input() Accept = '*';
  @Input() Multiple: boolean = false;
  @Input() IsShow: boolean = false;
  @Input() ErrorEntity: any;
  @Input() RefOne: boolean = false;
  @Input() FileEntity: FileEntity = null;
  @Input() FileEntities: FileEntity[] = [];
  @Input() Disabled: boolean;

  @Output() onFileChanged: EventEmitter<any> = new EventEmitter();
  public baseUrl: string = localStorage.getItem('ApiUrl');// environment.apiUrl;
  public urlDowload: string = 'api/File/DownloadFile/';
  fileList: NzUploadFile[] = [];

  constructor(public service: FileService,
    public toastr: NzNotificationService,
    public vcr: ViewContainerRef,
    public RouterModule: RouterModule,
    public http: HttpClient) {

  }
  ngOnChanges() {
    if (this.FileEntities && this.FileEntities.length > 0) {
      this.FileEntities.forEach(res => {
        let fileNew = {
          iconType: '',
          isUploading: false,
          message: 'Tải lên thành công!',
          name: res?.Name,
          linkProps: { download: 'handleDownload' },
          showDownload: true,
          uid: res?.Id,

        };
        this.fileList = [ fileNew, ...this.fileList ];
      });
    }
    if (this.FileEntity) {
      this.FileEntities = [ this.FileEntity ];
      this.FileEntities.forEach(res => {
        let fileNew = {
          iconType: '',
          isUploading: false,
          message: 'Tải lên thành công!',
          name: res?.Name,
          linkProps: { download: 'handleDownload' },
          showDownload: true,
          uid: res?.Id,

        };
        this.fileList = [ fileNew, ...this.fileList ];
      });
    }

  }
  ngOnInit(): void {
    if (this.FileEntities && this.FileEntities.length > 0) {
      this.FileEntities.forEach(res => {
        let fileNew = {
          iconType: '',
          isUploading: false,
          message: 'Tải lên thành công!',
          name: res?.Name,
          linkProps: { download: 'handleDownload' },
          showDownload: true,
          uid: res?.Id,

        };
        this.fileList = [ fileNew, ...this.fileList ];
      });
    }
    if (this.FileEntity) {
      this.FileEntities = [ this.FileEntity ];
      this.FileEntities.forEach(res => {
        let fileNew = {
          iconType: '',
          isUploading: false,
          message: 'Tải lên thành công!',
          name: res?.Name,
          linkProps: { download: 'handleDownload' },
          showDownload: true,
          uid: res?.Id,

        };
        this.fileList = [ fileNew, ...this.fileList ];
      });
    }
  }


  handleFile({ file, fileList }) {
    if (file.status === 'done' && file.response) {
      if (!file.response.IsError) {
        if (this.Multiple) {
          if (!this.FileEntities) this.FileEntities = [];
          this.FileEntities = [ file.response.Data, ...this.FileEntities ];
        } else {

          this.FileEntities = [ file.response.Data ];
          if (fileList.length === 2)
            fileList = [ ...fileList.splice(0, 1) ];
        }
      }

    }
    if (this.RefOne) {
      if (this.FileEntities != null && this.FileEntities.length > 0)
        this.onFileChanged.emit(this.FileEntities[ 0 ]);
      else this.onFileChanged.emit(null);
    }
    else {
      this.onFileChanged.emit(this.FileEntities);
    }
  }


  handleDownload = async (file: FileEntity): Promise<void> => {
    this.service.downloadFileById(file.Id).subscribe((res: ApiResponse) => {
      if (!res.IsError) {
        var blob = this.base64ToBlob(res.Data.DataBase64, res.Data.Type);
        saveAs(blob, res.Data.Name);
      }
      else {
        this.toastr.error('', res.Message);
      }
    });
  };
  handleRemove = async (file: FileEntity): Promise<void> => {
    let index = this.FileEntities.findIndex(item => item.Id === file.Id);
    this.FileEntities.splice(index, 1);
    if (this.RefOne) {
      if (this.FileEntities != null && this.FileEntities.length > 0)
        this.onFileChanged.emit(this.FileEntities[ 0 ]);
      else this.onFileChanged.emit(null);
    }
    else
      this.onFileChanged.emit(this.FileEntities);
  };
  public base64ToBlob(b64Data, contentType = '', sliceSize = 512) {
    b64Data = b64Data.replace(/\s/g, ''); //IE compatibility...
    let byteCharacters = atob(b64Data);
    let byteArrays = [];
    for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
      let slice = byteCharacters.slice(offset, offset + sliceSize);

      let byteNumbers = new Array(slice.length);
      for (var i = 0; i < slice.length; i++) {
        byteNumbers[ i ] = slice.charCodeAt(i);
      }
      let byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }
    return new Blob(byteArrays, { type: contentType });
  }
}

@NgModule({
  declarations: [
    FileCustomComponent,
  ],
  imports: [
    CommonModule, NzModalModule, NzButtonModule, NzTreeSelectModule, FormsModule, NzPopconfirmModule, NzUploadModule, NzIconModule, NzGridModule
  ],
  exports: [
    FileCustomComponent
  ],
  schemas: [
    //NO_ERRORS_SCHEMA,
    CUSTOM_ELEMENTS_SCHEMA,

  ]
})
export class FileCustomModule { }
