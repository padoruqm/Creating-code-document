import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../apiresponse';
import { HttpService } from '../../service';
import { PermissionEntity } from './permission.entity';

@Injectable({
  providedIn: 'root'
})
export class PermissionService extends HttpService<PermissionEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/SysPermission';
  }
  GetMenu(Id: string): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/Menu/${Id}`, { headers: this.GetHeaders() });
  }
  GetRole(Id: string): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/Role/${Id}`, { headers: this.GetHeaders() });
  }
}
