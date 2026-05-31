import { FormBuilder, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { AuthService, JwtPayload } from "../../auth.service";
import { Component, OnDestroy, OnInit } from "@angular/core";

import { CommonFormComponent } from "../../common-form.component";
import { EncryptDecryptService } from "@/app/services/encrypt_decrypt.service";
import { NzNotificationService } from "ng-zorro-antd/notification";
import { Title } from "@angular/platform-browser";
import { UserEntity } from "@/app/services/system/user/user.entity";
import { jwtDecode } from 'jwt-decode';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent extends CommonFormComponent<UserEntity> implements OnInit, OnDestroy {
  hasError: boolean;
  ssoErrorMessage: string = '';
  returnUrl: string;

  constructor(
    private fb: FormBuilder,
    public service: AuthService,
    private edService: EncryptDecryptService,
    private route: ActivatedRoute,
    private router: Router,
    private title: Title,
    public toastr: NzNotificationService,
  ) {
    super();
    this.title.setTitle('Đăng nhập - DQSOFT');
    if (this.service.currentUserValue) {
      this.router.navigate(['/']);
    }
  }

  ngOnInit(): void {
    this.initForm();
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'.toString()] || '/';
    const ssoError = this.route.snapshot.queryParams['sso_error'];
    if (ssoError) {
      this.hasError = true;
      this.ssoErrorMessage = decodeURIComponent(ssoError);
    }
  }

  protected initForm(): void {
    this.form = this.fb.group({
      username: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(100),
        ],
      ],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(100),
        ],
      ],
    });
  }

  /**
   * Đăng nhập truyền thống
   */
  submit() {
    this.hasError = false;
    this.isLoadingSubject.next(true);
    return new Promise((resolve, reject) => {
      const subscription = this.service.Login(
        this.f['username'].value,
        this.edService.encryptUsingAES256(this.f['password'].value)
      ).subscribe({
        next: res => {
          if (!res.IsError) {
            this.service.setUserFromLocalStorage(res.Data);
            this.service.setTokenFromLocalStorage(res.Data.IdToken);
            this.router.navigate([this.returnUrl]);
            resolve(res.Data);
          } else {
            this.hasError = true;
            this.ssoErrorMessage = res?.Message;
            reject(res.Message);
          }
        },
        error: err => {
          this.hasError = true;
          this.ssoErrorMessage = err?.Data ?? err;
          reject(err?.Data ?? err);
        },
        complete: () => subscription.unsubscribe()
      });
    }).finally(() => { this.isLoadingSubject.next(false); });
  }

  /**
   * Đăng nhập qua SSO
   */
  loginBySso() {
    this.service.SsoLogin();
  }

  ngOnDestroy() {
    this.unsubscribe.forEach((sb) => sb.unsubscribe());
  }
}
