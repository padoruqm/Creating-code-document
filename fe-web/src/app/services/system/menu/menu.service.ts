

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable } from 'rxjs';
import { ApiResponse } from '../../apiresponse';
import { HttpService } from '../../service';
import { MenuEntity, MenuSearchEntity } from './menu.entity';

@Injectable({
  providedIn: 'root'
})
export class MenuService extends HttpService<MenuEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/SysMenu';
  }
  GetMenu(ModuleId: string): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/GetMenu`, { headers: this.GetHeaders(), params: { ModuleId: ModuleId } }).pipe(
      catchError(this.HandleError<ApiResponse>('get')));
  }
  GetMenuByRole(search?: MenuSearchEntity): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/GetMenuByRole`, { headers: this.GetHeaders(), params: search.ToParams() }).pipe(
      catchError(this.HandleError<ApiResponse>('get')));
  }
  GetMenuTree(search?: MenuSearchEntity): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/GetMenuTree`, { headers: this.GetHeaders(), params: search?.ToParams() }).pipe(
      catchError(this.HandleError<ApiResponse>('get')));
  }
  GetPermission(Id: string): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/GetPermission/${Id}`, { headers: this.GetHeaders() });
  }
}
