import { ApiResponse } from '../../apiresponse';
import { HttpClient } from '@angular/common/http';
import { HttpService } from '../../service';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { UserEntity } from './user.entity';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class UserService extends HttpService<UserEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/SysUser';
  }
  Login(email: string, password: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/Login`, { Username: email, Password: password });
  }
  ChangePass(user: UserEntity): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}${this.url}/ChangePass`, JSON.stringify(user), { headers: this.GetHeaders() })
      .pipe(catchError(this.HandleError<ApiResponse>('update')));
  }
  ForgotPassword(username: string, email: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/ForgotPassword`, { Username: username, Email: email });
  }
  GetUserByToken(token: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}/GetUserByToken`, { token });
  }
  SaveAccount(user: UserEntity): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}${this.url}/SaveAccount`, JSON.stringify(user), { headers: this.GetHeaders() }).pipe(
      catchError(this.HandleError<ApiResponse>('update'))
    );
  }
  GetUserRole(Id: string): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/GetUserRole/${Id}`, { headers: this.GetHeaders() });
  }
  ActiveUser(Id: string): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/Active/${Id}`, { headers: this.GetHeaders() });
  }
  SaveSingle(user: UserEntity): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}${this.url}/Save`, JSON.stringify(user), { headers: this.GetHeaders() }).pipe(
      catchError(this.HandleError<ApiResponse>('Save'))
    );
  }
  SaveMultiple(user: UserEntity): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}${this.url}/SaveMultiple`, JSON.stringify(user), { headers: this.GetHeaders() }).pipe(
      catchError(this.HandleError<ApiResponse>('SaveMultiple'))
    );
  }
  GetTreeSystem(): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/GetTreeSystem`, { headers: this.GetHeaders() })
      .pipe(catchError(this.HandleError<ApiResponse>('GetTreeSystem')));
  }
  ResetPassword(targetUserId: string): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}${this.url}/ResetPassword`, JSON.stringify({ TargetUserId: targetUserId }), { headers: this.GetHeaders() })
      .pipe(catchError(this.HandleError<ApiResponse>('ResetPassword')));
  }
  LockUsers(listIds: string[]): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}${this.url}/Lock`, JSON.stringify({ ListIds: listIds }), { headers: this.GetHeaders() })
      .pipe(catchError(this.HandleError<ApiResponse>('LockUsers')));
  }
  UnlockUsers(listIds: string[]): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}${this.url}/Unlock`, JSON.stringify({ ListIds: listIds }), { headers: this.GetHeaders() })
      .pipe(catchError(this.HandleError<ApiResponse>('UnlockUsers')));
  }

  UploadAvatar(file: File): Observable<ApiResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/UploadAvatar`, formData, {
      headers: this.GetHeaderFiles()
    }).pipe(catchError(this.HandleError<ApiResponse>('UploadAvatar')));
  }
}
