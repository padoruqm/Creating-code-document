import { Observable, catchError } from 'rxjs';

import { ApiResponse } from '../../apiresponse';
import { HttpClient } from '@angular/common/http';
import { HttpService } from '../../service';
import { Injectable } from '@angular/core';
import { NationalityEntity } from './nationality.entity';

@Injectable({
  providedIn: 'root'
})
export class NationalityService extends HttpService<NationalityEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/category/CaNationality';
  }
  ImportExcel(file: File, search?: any): Observable<ApiResponse> {
    const formData = new FormData();
    formData.append('File', file, file.name);
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/ImportExcel`, formData, { headers: this.GetHeaderFiles(), params: search?.ToParams() })
      .pipe(catchError(this.HandleError<ApiResponse>('ImportExcel')));
  }
}
