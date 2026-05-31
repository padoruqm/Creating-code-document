import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { HttpService } from '../../service';
import { ContactEntity } from './contact.entity';

@Injectable({
  providedIn: 'root'
})
export class ContactService extends HttpService<ContactEntity> {
  constructor(public Http: HttpClient) {
    super(Http);
    this.url = 'api/system/SysContact';
  }
}
