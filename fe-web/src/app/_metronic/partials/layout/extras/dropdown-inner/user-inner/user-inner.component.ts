import { Component, HostBinding, OnDestroy, OnInit } from "@angular/core";
import { UntypedFormBuilder, UntypedFormGroup, Validators } from "@angular/forms";

import { AuthService } from "@/app/modules/auth/auth.service";
import { CommonComponent } from "@/app/common.component";
import { EncryptDecryptService } from "@/app/services/encrypt_decrypt.service";
import { NzNotificationService } from "ng-zorro-antd/notification";
import { Router } from "@angular/router";
import { TranslationService } from "@/app/modules/i18n";
import { UserEntity } from "@/app/services/system/user/user.entity";
import { UserService } from "@/app/services/system/user/user.service";

@Component({
  selector: 'app-user-inner',
  templateUrl: './user-inner.component.html',
  styleUrls: ['./user-inner.component.scss'],
})
export class UserInnerComponent extends CommonComponent<UserEntity> implements OnInit, OnDestroy {
  @HostBinding('class')
  class = `menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-600 menu-state-bg menu-state-primary fw-bold py-2 fs-7 w-275px`;
  @HostBinding('attr.data-kt-menu') dataKtMenu = 'true';
  language: LanguageFlag;
  langs = languages;
  checkChangePasss: boolean = false;
  _user: UserEntity;
  changePassForm: UntypedFormGroup;
  private readonly passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s])[^\s]{8,}$/;

  constructor(
    public service: UserService,
    private auth: AuthService,
    public router: Router,
    public toastr: NzNotificationService,
    private fb: UntypedFormBuilder,
    private encrypt: EncryptDecryptService,
    private translationService: TranslationService
  ) {
    super(service, toastr)
  }

  currentUser: UserEntity | null = null;

  ngOnInit(): void {
    this.currentUser = this.auth.currentUserValue;
    this._user = this.auth.currentUserValue ?? new UserEntity();
    const sub = this.auth.currentUser$.subscribe((user: UserEntity) => {
      if (user?.Id) {
        this.currentUser = user;
        this._user = user;
      }
    });
    this.unsubscribe.push(sub);
    this.setLanguage(this.translationService.getSelectedLanguage());
  }
  changePasssword() {
    this.checkChangePasss = true;
  }
  initForm() {
    this.changePassForm = this.fb.group({
      oldPassword: [
        null,
        Validators.compose([
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(100),
        ]),
      ],
      newPassword: [
        null,
        Validators.compose([
          Validators.required,
          Validators.minLength(8),
          Validators.maxLength(100),
        ]),
      ],
      confirmPassword: [
        null,
        Validators.compose([
          Validators.required,
          Validators.minLength(8),
          Validators.maxLength(100),
        ]),
      ],
    });
  }
  get f() {
    return this.changePassForm.controls;
  }
  Submit() {
    this._user.Errors = {};
    if (!this._user.OldHashPassword || this._user.OldHashPassword.trim() === '') {
      this._user.Errors.IsError = true; this._user.Errors.OldHashPassword = 'Nhập mật khẩu cũ.';
      return;
    }
    if (!this._user.NewHashPassword || this._user.NewHashPassword.trim() === '') {
      this._user.Errors.IsError = true; this._user.Errors.NewHashPassword = 'Nhập mật khẩu mới.';
      return;
    }

    if (!this.passwordPattern.test(this._user.NewHashPassword)) {
      this._user.Errors.IsError = true;
      this._user.Errors.NewHashPassword = 'Mật khẩu phải tối thiểu 8 ký tự, không chứa khoảng trắng, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.';
      return;
    }

    if (!this._user.ConfirmHashPassword || this._user.ConfirmHashPassword.trim() === '') {
      this._user.Errors.IsError = true; this._user.Errors.ConfirmHashPassword = 'Nhập lại mật khẩu.';
      return;
    }

    if (this._user.NewHashPassword !== this._user.ConfirmHashPassword) {
      this._user.Errors.IsError = true; this._user.Errors.ConfirmHashPassword = 'Mật khẩu không khớp.';
      return;
    }
    this._user.OldHashPassword = this.encrypt.encryptUsingAES256(this._user.OldHashPassword);
    this._user.NewHashPassword = this.encrypt.encryptUsingAES256(this._user.NewHashPassword);
    this._user.ConfirmHashPassword = this.encrypt.encryptUsingAES256(this._user.ConfirmHashPassword);
    this.service.ChangePass(this._user).subscribe(res => {
      if (res.IsError) {
        this.toastr.error('', res.Message);
        this._user.OldHashPassword = "";
        this._user.NewHashPassword = "";
        this._user.ConfirmHashPassword = "";
      } else {
        this.toastr.success('', 'Thao tác thành công!');
        this.checkChangePasss = false;
        localStorage.removeItem(this.service.currentTokenLocalStorage);
        localStorage.removeItem(this.service.currentUserLocalStorage);
        this.router.navigate(['/auth/login'], {
          queryParams: {},
        });
        document.location.reload();
      }
    });
  }
  logout() {
    this.auth.Logout();
  }
  selectLanguage(lang: string) {
    this.translationService.setLanguage(lang);
    this.setLanguage(lang);
    // document.location.reload();
  }
  setLanguage(lang: string) {
    this.langs.forEach((language: LanguageFlag) => {
      if (language.lang === lang) {
        language.active = true;
        this.language = language;
      } else {
        language.active = false;
      }
    });
  }
  ngOnDestroy() {
    this.unsubscribe.forEach((sb) => sb.unsubscribe());
  }
}

interface LanguageFlag {
  lang: string;
  name: string;
  flag: string;
  active?: boolean;
}

const languages = [
  {
    lang: 'en',
    name: 'English',
    flag: './assets/media/flags/united-states.svg',
  },
  {
    lang: 'zh',
    name: 'Mandarin',
    flag: './assets/media/flags/china.svg',
  },
  {
    lang: 'es',
    name: 'Spanish',
    flag: './assets/media/flags/spain.svg',
  },
  {
    lang: 'ja',
    name: 'Japanese',
    flag: './assets/media/flags/japan.svg',
  },
  {
    lang: 'de',
    name: 'German',
    flag: './assets/media/flags/germany.svg',
  },
  {
    lang: 'fr',
    name: 'French',
    flag: './assets/media/flags/france.svg',
  },
];
