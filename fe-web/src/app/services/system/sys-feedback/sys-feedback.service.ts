import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiResponse } from '../../apiresponse';
import { FilterEntity } from '../../filter.entity';
import { HttpService } from '../../service';
import { SysFeedbackEntity } from './sys-feedback.entity';

@Injectable({
  providedIn: 'root'
})
export class SysFeedbackService extends HttpService<SysFeedbackEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/SysFeedback';
  }

  getPortal(search?: FilterEntity): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/Portal`, {
      headers: this.GetHeaders(),
      params: search?.ToParams()
    });
  }
}
