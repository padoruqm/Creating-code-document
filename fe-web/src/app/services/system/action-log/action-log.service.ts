import { ActionLogEntity } from './action-log.entity';
import { HttpClient } from '@angular/common/http';
import { HttpService } from '../../service';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ActionLogService extends HttpService<ActionLogEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/ActionLog';
  }
}
