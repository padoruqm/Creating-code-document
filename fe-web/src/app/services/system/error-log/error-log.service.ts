import { ErrorLogEntity } from './error-log.entity';
import { HttpClient } from '@angular/common/http';
import { HttpService } from '../../service';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ErrorLogService extends HttpService<ErrorLogEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/ErrorLog';
  }
}
