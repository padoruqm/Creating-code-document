import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../apiresponse';
import { HttpService } from '../../service';
import { SysNewEntity } from './sys-new.entity';

@Injectable({
  providedIn: 'root'
})
export class SysNewService extends HttpService<SysNewEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/SysNew';
  }

  getPortalDetail(id: string, relatedTake: number = 6): Observable<ApiResponse> {
    return this.Http.get<ApiResponse>(`${this.baseUrl}${this.url}/${id}/portal-detail`, {
      headers: this.HttpHeaders,
      params: { relatedTake }
    });
  }
}
