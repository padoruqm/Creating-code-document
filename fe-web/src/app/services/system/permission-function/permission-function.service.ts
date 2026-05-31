import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import { ApiResponse } from '../../apiresponse';
import { HttpService } from '../../service';
import { PermissionFunctionEntity } from './permission-function.entity';

@Injectable({
  providedIn: 'root'
})
export class PermissionFunctionService extends HttpService<PermissionFunctionEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/SysPermissionFunction';
  }

  SaveByFunction(payload: { FunctionId: string; PermissionIds: string[] }): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/SaveByFunction`, payload, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('SaveByFunction')));
  }

  SaveByPermission(payload: { PermissionId: string; FunctionIds: string[] }): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/SaveByPermission`, payload, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('SaveByPermission')));
  }
}
