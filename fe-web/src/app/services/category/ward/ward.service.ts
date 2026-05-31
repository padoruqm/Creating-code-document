

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { HttpService } from '../../service';
import { WardEntity } from './ward.entity';

@Injectable({
  providedIn: 'root'
})
export class WardService extends HttpService<WardEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/category/CaWard';
  }
}
