import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HttpService } from '../service';
import { ApiResponse } from '../apiresponse';
import { DashboardDto } from './dashboard.entity';

@Injectable({ providedIn: 'root' })
export class DashboardService extends HttpService<DashboardDto> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/dashboard';
  }

  GetDashboard(): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}`, {
      headers: this.GetHeaders()
    });
  }
}
