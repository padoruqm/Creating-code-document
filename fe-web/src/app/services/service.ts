import { BehaviorSubject, Observable, Subscription, catchError, of } from "rxjs";
import { HttpClient, HttpHeaders } from "@angular/common/http";

import { ApiResponse } from "./apiresponse";
import { FilterEntity } from "./filter.entity";
import { UserEntity } from "./system/user/user.entity";
import { environment } from "../../environments/environment";

export class HttpService<T> {
  //#region Observable & BehaviorSubject
  unsubscribe: Subscription[] = [];
  isLoadingSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  isLoading$: Observable<boolean> = this.isLoadingSubject.asObservable();
  currentApiResponseSubject: BehaviorSubject<UserEntity> = new BehaviorSubject<UserEntity>(null);
  currentApiResponse$: Observable<UserEntity> = this.currentApiResponseSubject.asObservable();
  currentUserSubject: BehaviorSubject<UserEntity> = new BehaviorSubject<UserEntity>(null);
  currentUser$: Observable<UserEntity> = this.currentUserSubject.asObservable();
  currentTokenSubject: BehaviorSubject<string> = new BehaviorSubject<string>(null);
  currentToken$: Observable<string> = this.currentTokenSubject.asObservable();
  currentPageInfoSubject: BehaviorSubject<string> = new BehaviorSubject<string>(null);
  currentPageInfo$: Observable<string> = this.currentPageInfoSubject.asObservable();
  //#endregion
  //#region Current User
  _crsUser: UserEntity = new UserEntity();
  currentUserLocalStorage = `${environment.appName}-${environment.appVersion}-${environment.USERDATA_KEY}`;
  get currentUserValue(): UserEntity {
    return this.getUserFromLocalStorage();
  }
  set currentUserValue(user: UserEntity) {
    this.currentUserSubject.next(user);
  }
  getUserFromLocalStorage(): UserEntity {
    try {
      let userData = JSON.parse(localStorage.getItem(this.currentUserLocalStorage));
      this._crsUser = userData;
      return userData;
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }
  setUserFromLocalStorage(user: UserEntity) {
    this._crsUser = user;
    this.currentUserSubject.next(user);
    localStorage.setItem(this.currentUserLocalStorage, JSON.stringify(user));
  }
  delUserFromLocalStorage() {
    localStorage.removeItem(this.currentUserLocalStorage);
  }
  //#endregion
  //#region Current Token
  _crsToken: string = "";
  currentTokenLocalStorage = `${environment.appName}-${environment.appVersion}-${environment.TOKEN_KEY}`;
  get currentTokenValue(): string {
    return this.getTokenFromLocalStorage();
  }
  set currentTokenValue(user: string) {
    this.currentTokenSubject.next(user);
  }
  getTokenFromLocalStorage(): string {
    try {
      let tokenData = JSON.parse(localStorage.getItem(this.currentTokenLocalStorage));
      this._crsToken = tokenData;
      return tokenData;
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }
  setTokenFromLocalStorage(token: string) {
    this._crsToken = token;
    this.currentTokenSubject.next(token);
    localStorage.setItem(this.currentTokenLocalStorage, JSON.stringify(token));
  }
  delTokenFromLocalStorage() {
    localStorage.removeItem(this.currentTokenLocalStorage);
  }
  //#endregion
  constructor(public http: HttpClient) {
    this._crsUser = this.currentUserValue ?? null;
    this._crsToken = this.currentTokenValue ?? null;
  }
  //#region Shared
  baseUrl = localStorage.getItem('ApiUrl');
  url = "";
  get HttpHeaders(): HttpHeaders {
    return this.GetHeaders();
  }
  get HttpOptions() {
    return { headers: this.GetHeaders() };
  }
  get HttpFileOptions() {
    return { headers: this.GetHeaderFiles() };
  }
  get(search?: FilterEntity): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}`, { headers: this.HttpHeaders, params: search?.ToParams() })
      .pipe(catchError(this.HandleError<ApiResponse>('get')));
  }
  getById(id: string): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/${id}`, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>(`GetById=${id}`)));
  }
  getDefault(): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/GetDefault`, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>(`GetDefault`)));
  }
  add(entity: T): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}`, entity, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('add')));
  }
  addMultiple(entities: T[]): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${this.url}/Multiple`, entities, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('AddMultiple')));
  }
  update(entity: T): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}${this.url}`, entity, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('update')));
  }
  updateMultiple(entities: T[]): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}${this.url}/UpdateMultiple`, entities, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('Multiple')));
  }
  delete(id: string): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.baseUrl}${this.url}/${id}`, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('delete')));
  }
  deleteBody(entity: T): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.baseUrl}${this.url}`, { body: entity, headers: this.HttpHeaders }).pipe(catchError(this.HandleError<ApiResponse>('delete')));
  }
  deleteMultiple(ids: string[]): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.baseUrl}${this.url}/DeleteMultiple`, { headers: this.HttpHeaders, body: { Ids: ids } }).pipe(
      catchError(this.HandleError<ApiResponse>('DeleteMultiple'))
    );
  }
  save(entity: T): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}${this.url}/Save`, entity, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('save')));
  }
  saveMultiple(entities: T[]): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}${this.url}/SaveMultiple`, entities, this.HttpOptions)
      .pipe(catchError(this.HandleError<ApiResponse>('Multiple')));
  }
  ExportExcel(search?: FilterEntity): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/ExportExcel`, { headers: this.HttpHeaders, params: search?.ToParams() })
      .pipe(catchError(this.HandleError<ApiResponse>('get')));
  }

  CurrentConfigJson(): Observable<ApiResponse> {
    return this.http.get<ApiResponse>('assets/configuration.json').pipe(catchError(this.HandleError<ApiResponse>('getJson')));;
  }

  HandleError<ApiResponse>(_operation = 'operation') {
    return (error: any): Observable<ApiResponse> => {
      const errors = error?.error?.errors ?? null;
      const apiError = error?.error;
      if (apiError && typeof apiError === 'object' && 'IsError' in apiError) {
        return of({
          IsError: true,
          Code: apiError.Code ?? error?.status ?? 400,
          Message: apiError.Message ?? 'Lỗi nhập liệu.',
          Data: apiError.Data ?? errors,
          Count: apiError.Count ?? 0
        } as ApiResponse);
      }

      return of({
        IsError: true,
        Code: error?.status || 400,
        Message: 'Lỗi nhập liệu.',
        Data: errors
      } as ApiResponse);
    };
  }
  GetHeaders(): HttpHeaders {
    let Token = this.getTokenFromLocalStorage();
    let headers = new HttpHeaders({
      'content-type': 'application/json; charset=utf-8',
      'Authorization': `Bearer ${Token}`,
      'Access-Control-Allow-Origin': '*'
    });
    return headers;
  }
  GetHeaderFiles(): HttpHeaders {
    let Token = this.getTokenFromLocalStorage();
    let headers = new HttpHeaders({
      'Authorization': `Bearer ${Token}`,
      'Access-Control-Allow-Origin': '*'
    });
    return headers;
  }
  //#endregion

  getDataByTable(search?: FilterEntity): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/GetTableDataByTableName`, { headers: this.GetHeaders(), params: search?.ToParams() })
      .pipe(
        catchError(this.HandleError<ApiResponse>('get'))
      );
  }
  getTableDataByKeyAndTableName(search?: FilterEntity): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}${this.url}/GetTableDataByKeyAndTableName`, { headers: this.GetHeaders(), params: search?.ToParams() })
      .pipe(
        catchError(this.HandleError<ApiResponse>('get'))
      );
  }
}
