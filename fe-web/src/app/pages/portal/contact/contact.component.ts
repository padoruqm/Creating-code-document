import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ContactService } from '../../../services/system/contact/contact.service';
import { ContactEntity } from '../../../services/system/contact/contact.entity';
import { ApiResponse } from '../../../services/apiresponse';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { DomSanitizer, SafeResourceUrl, Title } from '@angular/platform-browser';

@Component({
  selector: 'app-portal-contact',
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss'
})
export class ContactComponent implements OnInit {
  config: any = {};
  entity = new ContactEntity();
  submitted = false;
  sending = false;
  errorMsg = '';
  readonly fallbackAddress = '334 Thanh Xuan, Ha Noi, Viet Nam';
  mapSrc: SafeResourceUrl;

  constructor(private http: HttpClient,
    private contactService: ContactService,
    private toastr: NzNotificationService,
    private title: Title,
    private sanitizer: DomSanitizer
  ) {
    this.title.setTitle('Liên hệ');
  }

  ngOnInit(): void {
    this.http.get('assets/configuration.json').subscribe((cfg: any) => {
      this.config = cfg;
      this.updateMapSrc();
    });
  }

  submit(): void {
    if (!this.entity.FullName || !this.entity.Email || !this.entity.Content) return;
    this.sending = true;
    this.errorMsg = '';
    this.contactService.add(this.entity).subscribe((res: ApiResponse) => {
      this.sending = false;
      if (!res.IsError) {
        this.submitted = true;
      } else {
        this.errorMsg = res.Message || 'Gửi thất bại. Vui lòng thử lại.';
      }
    });
  }

  reset(): void {
    this.entity = new ContactEntity();
    this.submitted = false;
    this.errorMsg = '';
  }

  get mapAddress(): string {
    return this.config?.Address || this.fallbackAddress;
  }

  private updateMapSrc(): void {
    const url = `https://www.google.com/maps?q=${encodeURIComponent(this.mapAddress)}&z=15&output=embed`;
    this.mapSrc = this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }
}
