import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { HttpService } from '../../service';
import { FunctionEntity } from './function.entity';

@Injectable({
  providedIn: 'root'
})
export class FunctionService extends HttpService<FunctionEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/SysFunction';
  }

}
