import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import { ApiResponse } from '../../apiresponse';
import { FilterEntity } from '../../filter.entity';
import { HttpService } from '../../service';
import { RoleMenuEntity } from './role-menu.entity';

@Injectable({
  providedIn: 'root'
})
export class RoleMenuService extends HttpService<RoleMenuEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/SysRoleMenu';
  }

  GetByRole(search?: FilterEntity): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/GetByRole`, { headers: this.GetHeaders(), params: search?.ToParams() })
      .pipe(catchError(this.HandleError<ApiResponse>('GetByRole')));
  }

  SaveByRole(payload: { RoleId: string; MenuIds: string[] }): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/SaveByRole`, payload, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('SaveByRole')));
  }

  GetByMenu(search?: FilterEntity): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/GetByMenu`, { headers: this.GetHeaders(), params: search?.ToParams() })
      .pipe(catchError(this.HandleError<ApiResponse>('GetByMenu')));
  }

  SaveByMenu(payload: { MenuId: string; RoleIds: string[] }): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/SaveByMenu`, payload, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('SaveByMenu')));
  }
}
