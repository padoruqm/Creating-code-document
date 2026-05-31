import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../apiresponse';
import { HttpService } from '../service';

@Injectable({ providedIn: 'root' })
export class SupersetBiService extends HttpService<any> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/bi/superset';
  }

  getGuestToken(dashboardId: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(
      `${this.baseUrl}${this.url}/guest-token`,
      { DashboardId: dashboardId },
      this.HttpOptions
    );
  }
}
