

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import { ApiResponse } from '../../apiresponse';
import { HttpService } from '../../service';
import { MasterDatumEntity } from './master-datum.entity';

@Injectable({
  providedIn: 'root'
})
export class MasterDatumService extends HttpService<MasterDatumEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/SysMasterData';
  }

  GetByCode(code: string): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/GetByCode/${code}`, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('GetByCode')));
  }
}
