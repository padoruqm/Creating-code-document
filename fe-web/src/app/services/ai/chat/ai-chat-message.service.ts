import { Observable, catchError } from 'rxjs';
import { ApiResponse } from '../../apiresponse';
import { HttpClient } from '@angular/common/http';
import { HttpService } from '../../service';
import { Injectable } from '@angular/core';
import { AiChatMessageEntity, AiChatMessageSearchEntity } from './ai-chat.entity';

@Injectable({
  providedIn: 'root'
})
export class AiChatMessageService extends HttpService<AiChatMessageEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/ai/Chat/Message';
  }

  GetMessages(search: AiChatMessageSearchEntity): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}`, {
      headers: this.GetHeaders(),
      params: search.ToParams()
    }).pipe(catchError(this.HandleError<ApiResponse>('GetMessages')));
  }

  /** Gửi file .py — sessionId + documentType (0=Markdown,1=Word,2=PDF) qua query param */
  SendFileMessage(sessionId: string, file: File, documentType: number = 0, guestKey?: string): Observable<ApiResponse> {
    const formData = new FormData();
    formData.append('file', file, file.name);
    const query = new URLSearchParams({
      sessionId,
      documentType: String(documentType)
    });
    if (guestKey) {
      query.append('guestKey', guestKey);
    }

    return this.http.post<ApiResponse>(
      `${this.baseUrl}${this.url}/Upload?${query.toString()}`,
      formData
    ).pipe(catchError(this.HandleError<ApiResponse>('SendFileMessage')));
  }
}
