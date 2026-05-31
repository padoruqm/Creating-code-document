import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ApiResponse } from '../apiresponse';
import { HttpService } from '../service';
import { ReportEntity } from './report.entity';

@Injectable({ providedIn: 'root' })
export class ReportService extends HttpService<ReportEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/report/Report';
  }

  Synthesize(typeReport: number, period: number | null, year: number): Observable<ApiResponse> {
    const params: Record<string, string> = {
      TypeReport: typeReport.toString(),
      Year: year.toString()
    };

    if (period != null) {
      params['Period'] = period.toString();
    }

    return this.http.get<ApiResponse>(
      `${this.baseUrl}${this.url}/Synthesize`,
      {
        ...this.HttpOptions,
        params
      }
    ).pipe(catchError(this.HandleError<ApiResponse>('Synthesize')));
  }

  Submit(ids: string[]): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}${this.url}/Submit`, { Ids: ids }, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('Submit')));
  }

  Cancel(ids: string[]): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}${this.url}/Cancel`, { Ids: ids }, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('Cancel')));
  }

  Approve(ids: string[]): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}${this.url}/Approve`, { Ids: ids }, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('Approve')));
  }

  ExportExcelReport(ids: string[]): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/ExportExcel`, { Ids: ids }, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('ExportExcelReport')));
  }
}
