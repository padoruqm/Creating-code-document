import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../apiresponse';
import { HttpService } from '../../service';
import { RoleEntity } from './role.entity';

@Injectable({
  providedIn: 'root'
})
export class RoleService extends HttpService<RoleEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/SysRole';
  }
  

  GetUserRole(Id: string): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/GetUserRole/${Id}`, { headers: this.GetHeaders() });
  }
}
