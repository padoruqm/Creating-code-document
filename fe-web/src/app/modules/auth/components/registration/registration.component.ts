import { UserEntity } from "@/app/services/system/user/user.entity";
import { Component, OnDestroy, OnInit } from "@angular/core";
import { AbstractControl, FormBuilder, ValidatorFn, Validators } from "@angular/forms";
import { Title } from "@angular/platform-browser";
import { Router } from "@angular/router";
import { NzNotificationService } from "ng-zorro-antd/notification";
import { AuthService } from "../../auth.service";
import { CommonFormComponent } from "../../common-form.component";
import { EncryptDecryptService } from "@/app/services/encrypt_decrypt.service";


@Component({
  selector: 'app-registration',
  templateUrl: './registration.component.html',
  styleUrl: './registration.component.scss',
})
export class RegistrationComponent extends CommonFormComponent<UserEntity> implements OnInit, OnDestroy {
  hasError: boolean;
  Entity: UserEntity = new UserEntity();
  private readonly passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s])[^\s]{8,}$/;

  constructor(
    private fb: FormBuilder,
    public service: AuthService,
    private edService: EncryptDecryptService,
    private router: Router,
    private title: Title,
    public toastr: NzNotificationService,
  ) {
    super();
    this.title.setTitle('Đăng ký - DQSOFT');
    if (this.service.currentUserValue) {
      this.router.navigate([ '/' ]);
    }
  }

  ngOnInit(): void {
    this.initForm();
  }

  protected initForm() {
    this.form = this.fb.group(
      {
        username: [
          '',
          Validators.compose([
            Validators.required,
            Validators.minLength(3),
            Validators.maxLength(100),
          ]),
        ],
        email: [
          '',
          Validators.compose([
            Validators.required,
            Validators.email,
            Validators.minLength(3),
            Validators.maxLength(320),
          ]),
        ],
        password: [
          '',
          Validators.compose([
            Validators.required,
            Validators.pattern(this.passwordPattern),
            Validators.maxLength(100),
          ]),
        ],
        confirmPassword: [
          '',
          Validators.compose([
            Validators.required,
            Validators.minLength(3),
            Validators.maxLength(100),
          ]),
        ],
        agree: [ false, Validators.compose([ Validators.requiredTrue ]) ],
      },
      {
        validators: this.MatchPassword(),
      }
    );
  }

  submit() {
    this.hasError = false;
    this.Entity.Errors = {};
    this.isLoadingSubject.next(true);
    const user = new UserEntity();
    user.UserName = this.f['username'].value;
    user.Email    = this.f['email'].value;
    user.HashPassword = this.edService.encryptUsingAES256(this.f['password'].value);
    user.ConfirmHashPassword = this.edService.encryptUsingAES256(this.f['confirmPassword'].value);
    return new Promise((resolve, reject) => {
      const subscription = this.service.Registration(user).subscribe({
        next: res => {
          if (!res.IsError) {
            this.toastr.success('Thành công', 'Đăng ký tài khoản thành công!');
            this.router.navigate([ '/auth/login' ]);
            resolve(res.Data);
          } else {
            this.hasError = true;
            this.Entity.Errors = res.Data ?? {};
            reject(res.Data ?? res.Message);
          }
        },
        error: err => {
          this.hasError = true;
          this.Entity.Errors = err?.Data ?? {};
          reject(err?.Data ?? err);
        },
        complete: () => subscription.unsubscribe(),
      });
    }).finally(() => { this.isLoadingSubject.next(false); });
  }

  MatchPassword(): ValidatorFn {
    return (control: AbstractControl) => {
      const password        = control.get('password')?.value;
      const confirmPassword = control.get('confirmPassword')?.value;
      if (password && confirmPassword && password !== confirmPassword) {
        control.get('confirmPassword')?.setErrors({ ConfirmPassword: true });
      } else {
        const ctrl = control.get('confirmPassword');
        if (ctrl?.errors?.['ConfirmPassword']) {
          const errors = { ...ctrl.errors };
          delete errors['ConfirmPassword'];
          ctrl.setErrors(Object.keys(errors).length ? errors : null);
        }
      }
      return null;
    };
  }

  GetErrors(Dic: any, Key: string) {
    if (Dic !== null && Dic !== undefined && Object.prototype.hasOwnProperty.call(Dic, Key)) {
      const error = Dic[Key];
      if (typeof error === 'string' && error.includes('field is required')) {
        return 'Bạn chưa nhập liệu.';
      }
      return Array.isArray(error) ? error.join(', ') : error;
    }
    return null;
  }

  ngOnDestroy() {
    this.unsubscribe.forEach((sb) => sb.unsubscribe());
  }
}
