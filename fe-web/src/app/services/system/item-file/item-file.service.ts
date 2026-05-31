

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { HttpService } from '../../service';
import { ItemFileEntity } from './item-file.entity';

@Injectable({
  providedIn: 'root'
})
export class ItemFileService extends HttpService<ItemFileEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/ItemFile';
  }
}
