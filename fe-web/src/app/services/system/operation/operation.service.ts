

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import { ApiResponse } from '../../apiresponse';
import { HttpService } from '../../service';
import { OperationEntity } from './operation.entity';


@Injectable({
  providedIn: 'root'
})
export class OperationService extends HttpService<OperationEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/SysOperation';
  }

  ImportExcel(file: File, search?: any): Observable<ApiResponse> {
    const formData = new FormData();
    formData.append('File', file, file.name);
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/ImportExcel`, formData, { headers: this.GetHeaderFiles(), params: search?.ToParams() })
      .pipe(catchError(this.HandleError<ApiResponse>('ImportExcel')));
  }
}
