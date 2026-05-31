import { Observable, Subject, catchError } from 'rxjs';
import { ApiResponse } from '../../apiresponse';
import { HttpClient } from '@angular/common/http';
import { HttpService } from '../../service';
import { Injectable } from '@angular/core';
import { AiChatSessionEntity, AiChatSessionSearchEntity } from './ai-chat.entity';

const GUEST_KEY_STORAGE = 'AiChatGuestKey';

@Injectable({
  providedIn: 'root'
})
export class AiChatSessionService extends HttpService<AiChatSessionEntity> {
  /** Emit { sessionId, title } khi backend tự sinh title mới */
  titleUpdated$ = new Subject<{ sessionId: string; title: string }>();

  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/ai/Chat/Session';
  }

  /** GuestKey chỉ sống trong phiên tab/app hiện tại; đóng app sẽ mất */
  GetOrCreateGuestKey(): string {
    // Dọn key cũ từ localStorage để tránh tiếp tục tái sử dụng sau khi deploy bản mới.
    localStorage.removeItem(GUEST_KEY_STORAGE);

    let key = sessionStorage.getItem(GUEST_KEY_STORAGE);
    if (!key) {
      key = this.GenerateUUID();
      sessionStorage.setItem(GUEST_KEY_STORAGE, key);
    }
    return key;
  }

  GetSessions(search: AiChatSessionSearchEntity): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}`, {
      headers: this.GetHeaders(),
      params: search.ToParams()
    }).pipe(catchError(this.HandleError<ApiResponse>('GetSessions')));
  }

  AddSession(body: any): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}`, body, {
      headers: this.GetHeaders()
    }).pipe(catchError(this.HandleError<ApiResponse>('AddSession')));
  }

  UpdateSession(body: any, guestKey?: string): Observable<ApiResponse> {
    const payload = guestKey ? { ...body, GuestKey: guestKey } : body;
    return this.http.put<ApiResponse>(`${this.baseUrl}${this.url}`, payload, {
      headers: this.GetHeaders()
    }).pipe(catchError(this.HandleError<ApiResponse>('UpdateSession')));
  }

  DeleteSession(id: string, guestKey?: string): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.baseUrl}${this.url}`, {
      headers: this.GetHeaders(),
      body: { Id: id, GuestKey: guestKey ?? null }
    }).pipe(catchError(this.HandleError<ApiResponse>('DeleteSession')));
  }

  private GenerateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
}
