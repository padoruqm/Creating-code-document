import { FileEntity, FileTemplateEntity, FileTemplateSearchEntity } from './file.entity';

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ApiResponse } from '../../apiresponse';
import { HttpService } from '../../service';

@Injectable({
  providedIn: 'root'
})
export class FileService extends HttpService<FileEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/File';
  }
  GetId(Id: string): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/${Id}`, { headers: this.GetHeaders() })
      .pipe(
        catchError(this.HandleError<ApiResponse>('get'))
      );
  }

  Upload(File: File): Observable<ApiResponse> {
    const formData = new FormData();
    formData.append('file', File, File.name);
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}`, formData, { headers: this.GetHeaders() })
      .pipe(
        catchError(this.HandleError<ApiResponse>('post'))
      );
  }

  // UploadMulti(Files: File[], IsShowLoading?: boolean): Observable<ApiResponse> {
  //   const formData = new FormData();
  //   for (const file of Files) {
  //     formData.append('files[]', file, file.name);
  //   }
  //   return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/MultiUpload`, formData, { headers: this.GetHeaders() })
  //     .pipe(
  //       catchError(this.HandleError<ApiResponse>('post'))
  //     );
  // }
  getFileItem(ids: string[]): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/GetFileItem`, { headers: this.GetHeaders(), params: { ItemIds: ids } })
      .pipe(
        catchError(this.HandleError<ApiResponse>('get'))
      );
  }
  downloadFileById(id: string): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/DownloadFileById`, { headers: this.GetHeaders(), params: { Id: id } })
      .pipe(
        catchError(this.HandleError<ApiResponse>('get'))
      );
  }
  //Template
  // GetTemplateReport(search?: FileTemplateSearchEntity): Observable<ApiResponse> {
  //   return this.http.get<ApiResponse>(`${this.baseUrl}${this.baseUrl}/GetFileTemplateReport`, { headers: this.GetHeaders(), params: search?.ToParams() })
  //     .pipe(catchError(this.HandleError<ApiResponse>('get')));
  // }
  //FileTemplate
  GetFileTemplate(search?: FileTemplateSearchEntity): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/GetFileTemplate`, { headers: this.GetHeaders(), params: search?.ToParams() })
      .pipe(catchError(this.HandleError<ApiResponse>('get')));
  }
  downloadFileTemplate(fullNameTemplate: string) {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/DownloadFileTemplate`, { headers: this.GetHeaders(), params: { "FullName": fullNameTemplate } })
      .pipe(catchError(this.HandleError<ApiResponse>("get")));
  }
  UpdateFileTemplate(data: FileTemplateEntity) {
    return this.http.put<ApiResponse>(`${this.baseUrl}${this.url}/UpdateFileTemplate`, data, { headers: this.GetHeaderFiles() })
      .pipe(catchError(this.HandleError<ApiResponse>("UpdateFileTemplate")));
  }
  UploadFileTemplate(file: File, search: FileTemplateSearchEntity) {
    const formData = new FormData();
    formData.append('file', file, file.name);
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/UploadFileTemplate`, formData, { headers: this.GetHeaderFiles(), params: search?.ToParams() })
      .pipe(catchError(this.HandleError<ApiResponse>("UploadFileTemplate")));
  }
}
