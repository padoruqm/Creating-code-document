import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '@/app/modules/auth/auth.service';
import { Common } from '@/app/services/common';
import { CommonEntity } from '@/app/services/common';
import { ContactEntity } from '@/app/services/system/contact/contact.entity';
import { ContactService } from '@/app/services/system/contact/contact.service';
import { ApiResponse } from '@/app/services/apiresponse';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss',
})
export class ContactComponent implements OnInit {
  config: any = {};
  entity: ContactEntity = new ContactEntity();
  isLoading: boolean = false;
  isSubmitted: boolean = false;
  readonly fallbackAddress = '334 Thanh Xuan, Ha Noi, Viet Nam';
  mapSrc: SafeResourceUrl;

  listTopics: CommonEntity[] = Common.ListTypeContacts;

  constructor(
    private http: HttpClient,
    private contactService: ContactService,
    private authService: AuthService,
    private toastr: NzNotificationService,
    private sanitizer: DomSanitizer,
  ) {}

  ngOnInit(): void {
    this.http.get('assets/configuration.json').subscribe((cfg: any) => {
      this.config = cfg;
      this.updateMapSrc();
    });

    const user = this.authService.currentUserValue;
    if (user) {
      this.entity.FullName = user.FullName;
      this.entity.Email = user.Email;
    }
  }

  submit(): void {
    if (!this.entity.FullName || !this.entity.Email || !this.entity.Topic || !this.entity.Content) {
      this.toastr.warning('', 'Vui lòng điền đầy đủ các trường bắt buộc.');
      return;
    }

    this.isLoading = true;
    this.contactService.add(this.entity).subscribe({
      next: (res: ApiResponse) => {
        this.isLoading = false;
        if (res.IsError) {
          this.toastr.error('', res.Message || 'Gửi liên hệ thất bại.');
          this.entity.Errors = res.Data;
        } else {
          this.toastr.success('', 'Cảm ơn bạn! Chúng tôi sẽ phản hồi sớm nhất.');
          this.isSubmitted = true;
          this.entity = new ContactEntity();
          const user = this.authService.currentUserValue;
          if (user) {
            this.entity.FullName = user.FullName;
            this.entity.Email = user.Email;
          }
        }
      },
      error: () => {
        this.isLoading = false;
        this.toastr.error('', 'Không thể kết nối máy chủ. Vui lòng thử lại.');
      },
    });
  }

  sendAnother(): void {
    this.isSubmitted = false;
  }

  resetForm(): void {
    const user = this.authService.currentUserValue;
    this.entity = new ContactEntity();
    if (user) {
      this.entity.FullName = user.FullName;
      this.entity.Email = user.Email;
    }

    this.updateMapSrc();
  }

  get supportEmail(): string {
    return this.config?.Email || 'support@cdg.vn';
  }

  get supportAddress(): string {
    return this.config?.Address || this.fallbackAddress;
  }

  private updateMapSrc(): void {
    const url = `https://www.google.com/maps?q=${encodeURIComponent(this.supportAddress)}&z=15&output=embed`;
    this.mapSrc = this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }
}
