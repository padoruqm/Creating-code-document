import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { HttpService } from '../../service';
import { ProvinceEntity } from './province.entity';

@Injectable({
  providedIn: 'root'
})
export class ProvinceService extends HttpService<ProvinceEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/category/CaProvince';
  }
}
