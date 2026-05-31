import { CommonComponent } from '@/app/common.component';
import { Common } from '@/app/services/common';
import { ContactEntity, ContactSearchEntity } from '@/app/services/system/contact/contact.entity';
import { ContactService } from '@/app/services/system/contact/contact.service';
import { Component, OnInit } from '@angular/core';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzNotificationService } from 'ng-zorro-antd/notification';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss']
})
export class ContactComponent extends CommonComponent<ContactEntity> implements OnInit {
  search: ContactSearchEntity = new ContactSearchEntity();
  TypeContacts = Common.ListTypeContacts;
  constructor(
    public service: ContactService,
    public modal: NzModalService,
    public toastr: NzNotificationService,
  ) {
    super(service, toastr, modal);
    this.Search(this.search, true);
  }
  ngOnInit(): void {
  }


  GetTypeContact(Id: number) {
    return this.TypeContacts.find(item => item.Id === Id);
  }
}
