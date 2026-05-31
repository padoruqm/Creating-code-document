

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import { ApiResponse } from '../../apiresponse';
import { FilterEntity } from '../../filter.entity';
import { HttpService } from '../../service';
import { NotificationEntity } from './notification.entity';

@Injectable({
  providedIn: 'root'
})
export class NotificationService extends HttpService<NotificationEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/Notifycation';
  }

  IsRead(id: string): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}${this.url}/IsRead/${id}`, null, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('IsRead')));
  }

  IsReadAll(userId: string): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}${this.url}/IsReadAll/${userId}`, null, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('IsReadAll')));
  }

  Count(search?: FilterEntity): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/Count`, { headers: this.GetHeaders(), params: search?.ToParams() })
      .pipe(catchError(this.HandleError<ApiResponse>('Count')));
  }

  Delete(id: string): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.baseUrl}${this.url}/${id}`, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('Delete')));
  }
}
