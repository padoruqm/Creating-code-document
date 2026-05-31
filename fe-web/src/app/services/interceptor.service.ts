import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { EMPTY, Observable, of, throwError } from 'rxjs';
import { catchError, finalize, mergeMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ApiResponse } from './apiresponse';
import { SpinnerHandlerService } from './spinner-handler.service';

@Injectable()
export class InterceptorService implements HttpInterceptor {
  private isHandlingUnauthorized = false;

  constructor(
    public spinnerHandler: SpinnerHandlerService,
    private router: Router,
    private toastr: NzNotificationService,
  ) { }

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    this.spinnerHandler.handleRequest('plus');

    const requestWithAuth = this.attachAuthorizationHeader(request);

    return next.handle(requestWithAuth).pipe(
      mergeMap((event: HttpEvent<unknown>) => {
        if (event instanceof HttpResponse && this.isUnauthorizedApiResponse(event.body)) {
          this.handleUnauthorized(event.body.Message);
          return EMPTY;
        }

        return of(event);
      }),
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401 || error.status === 403) {
          const message = error.error?.Message || error.message || 'Bạn không có quyền truy cập.';
          this.handleUnauthorized(message);
          return EMPTY;
        }

        return throwError(() => error);
      }),
      finalize(this.finalize.bind(this))
    );
  }

  finalize = (): void => this.spinnerHandler.handleRequest();

  private attachAuthorizationHeader(request: HttpRequest<unknown>): HttpRequest<unknown> {
    if (request.headers.has('Authorization')) {
      return request;
    }

    const tokenStorageKey = `${environment.appName}-${environment.appVersion}-${environment.TOKEN_KEY}`;
    const rawToken = localStorage.getItem(tokenStorageKey);

    if (!rawToken) {
      return request;
    }

    try {
      const token = JSON.parse(rawToken) as string | null;
      if (!token || token.toLowerCase() === 'null') {
        return request;
      }

      return request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    } catch {
      return request;
    }
  }

  private isUnauthorizedApiResponse(body: unknown): body is ApiResponse {
    if (!body || typeof body !== 'object') {
      return false;
    }

    const response = body as ApiResponse;
    if (response.IsError !== true) {
      return false;
    }

    return response.Code === 401
      || response.Code === 403
      || this.isPermissionDeniedMessage(response.Message || '');
  }

  private handleUnauthorized(message?: string): void {
    if (this.isHandlingUnauthorized) {
      return;
    }

    this.isHandlingUnauthorized = true;

    const normalizedMessage = (message || '').trim();
    const isPermissionDenied = this.isPermissionDeniedMessage(normalizedMessage);
    const displayMessage = normalizedMessage || 'Bạn không có quyền truy cập.';

    if (!isPermissionDenied) {
      this.clearAuthState();
    }

    this.toastr.warning('', displayMessage);

    if (this.router.url !== '/home-chat') {
      this.router.navigate(['/home-chat']);
    }

    setTimeout(() => {
      this.isHandlingUnauthorized = false;
    }, 500);
  }

  private isPermissionDeniedMessage(message: string): boolean {
    const normalized = message.toLowerCase();
    return normalized.includes('không có quyền') || normalized.includes('chưa phân quyền');
  }

  private clearAuthState(): void {
    const userStorageKey = `${environment.appName}-${environment.appVersion}-${environment.USERDATA_KEY}`;
    const tokenStorageKey = `${environment.appName}-${environment.appVersion}-${environment.TOKEN_KEY}`;

    localStorage.removeItem(userStorageKey);
    localStorage.removeItem(tokenStorageKey);
    localStorage.removeItem('ModuleId');
  }
}
