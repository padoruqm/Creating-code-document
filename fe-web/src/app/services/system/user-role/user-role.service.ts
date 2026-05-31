import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import { ApiResponse } from '../../apiresponse';
import { HttpService } from '../../service';
import { UserRoleEntity } from './user-role.entity';

@Injectable({
  providedIn: 'root'
})
export class UserRoleService extends HttpService<UserRoleEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/SysUserRole';
  }
  GetRole(Id: string): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/Role/${Id}`, { headers: this.GetHeaders() });
  }
  GetUser(Id: string): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/User/${Id}`, { headers: this.GetHeaders() });
  }
  SaveByUser(payload: { UserId: string; RoleIds: string[] }): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/SaveByUser`, payload, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('SaveByUser')));
  }
  SaveByRole(payload: { RoleId: string; UserIds: string[] }): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/SaveByRole`, payload, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('SaveByRole')));
  }
}
