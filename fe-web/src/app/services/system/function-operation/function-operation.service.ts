import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import { ApiResponse } from '../../apiresponse';
import { HttpService } from '../../service';
import { FunctionOperationEntity } from './function-operation.entity';

@Injectable({
  providedIn: 'root'
})
export class FunctionOperationService extends HttpService<FunctionOperationEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/SysFunctionOperation';
  }

  SaveByFunction(payload: { FunctionId: string; OperationIds: string[] }): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/SaveByFunction`, payload, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('SaveByFunction')));
  }

  SaveByOperation(payload: { OperationId: string; FunctionIds: string[] }): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/SaveByOperation`, payload, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('SaveByOperation')));
  }
}
