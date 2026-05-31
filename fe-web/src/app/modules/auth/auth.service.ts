import { Observable } from "rxjs";
import { ApiResponse } from "@/app/services/apiresponse";
import { HttpClient } from "@angular/common/http";
import { HttpService } from "@/app/services/service";
import { Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { UserEntity } from "@/app/services/system/user/user.entity";

@Injectable({
  providedIn: 'root',
})
export class AuthService extends HttpService<UserEntity> {
  constructor(public Http: HttpClient, public router: Router) {
    super(Http);
    this.url = 'api/auth';
  }

  Login(username: string, password: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/Login`, {
      UserName: username,
      Password: password
    });
  }

  Registration(user: UserEntity): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(
      `${this.baseUrl}${this.url}/Register`,
      JSON.stringify(user),
      { headers: this.GetHeaders() }
    );
  }

  ForgotPassword(email: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(
      `${this.baseUrl}${this.url}/ForgotPassword`,
      { Email: email }
    );
  }

  VerifyForgotPasswordOtp(email: string, otpCode: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(
      `${this.baseUrl}${this.url}/VerifyForgotPasswordOtp`,
      { Email: email, OtpCode: otpCode }
    );
  }

  ResetPasswordByOtp(
    email: string,
    resetToken: string,
    newHashPassword: string,
    confirmHashPassword: string
  ): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(
      `${this.baseUrl}${this.url}/ResetPasswordByOtp`,
      {
        Email: email,
        ResetToken: resetToken,
        NewHashPassword: newHashPassword,
        ConfirmHashPassword: confirmHashPassword,
      }
    );
  }

  GetUserByToken(token: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(
      `${this.baseUrl}${this.url}/GetToken`,
      { token }
    );
  }

  Logout() {
    this.delUserFromLocalStorage();
    this.delTokenFromLocalStorage();
    // this.router.navigate(['/auth/login'], { queryParams: {} });
    
    // this.router.navigate(['/home-chat'], { queryParams: {} });
    window.location.href = '/home-chat';
  }

  SsoLogin() {
    const redirectUri = `${window.location.origin}/auth/sso-callback`;
    window.location.href = `${this.baseUrl}api/auth/sso/login?clientType=web&redirectUri=${encodeURIComponent(redirectUri)}`;
  }
}

export interface JwtPayload {
  exp: number;
  iat?: number;
  [key: string]: any;
}

export interface VerifyForgotPasswordOtpResponse {
  ResetToken: string;
  ExpiredAt: string;
}
