import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import { ApiResponse } from '../../apiresponse';
import { HttpService } from '../../service';
import { UserPermissionEntity } from './user-permission.entity';

@Injectable({
  providedIn: 'root'
})
export class UserPermissionService extends HttpService<UserPermissionEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/SysUserPermission';
  }

  SaveByUser(payload: { UserId: string; PermissionIds: string[] }): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/SaveByUser`, payload, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('SaveByUser')));
  }

  SaveByPermission(payload: { PermissionId: string; UserIds: string[] }): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/SaveByPermission`, payload, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('SaveByPermission')));
  }
}
