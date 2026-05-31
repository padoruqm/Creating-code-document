import { Observable, catchError } from 'rxjs';

import { ApiResponse } from '../../apiresponse';
import { HttpClient } from '@angular/common/http';
import { HttpService } from '../../service';
import { Injectable } from '@angular/core';
import { ParamEntity } from './param.entity';

@Injectable({
  providedIn: 'root'
})
export class ParamService extends HttpService<ParamEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/SysParam';
  }
  GetByCode(code?: string): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/GetByCode`, { headers: this.HttpHeaders, params: { Code: code } })
        .pipe(catchError(this.HandleError<ApiResponse>('get')));
    }
}
