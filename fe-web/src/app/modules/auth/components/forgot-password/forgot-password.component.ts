import { ApiResponse } from "@/app/services/apiresponse";
import { EncryptDecryptService } from "@/app/services/encrypt_decrypt.service";
import { UserEntity } from "@/app/services/system/user/user.entity";
import { Component, OnDestroy, OnInit } from "@angular/core";
import { AbstractControl, FormBuilder, ValidatorFn, Validators } from "@angular/forms";
import { Title } from "@angular/platform-browser";
import { NzNotificationService } from "ng-zorro-antd/notification";
import { AuthService, VerifyForgotPasswordOtpResponse } from "../../auth.service";
import { CommonFormComponent } from "../../common-form.component";

enum ErrorStates {
  NotSubmitted,
  HasError,
  NoError,
}

enum ForgotPasswordSteps {
  RequestOtp = 1,
  VerifyOtp = 2,
  ResetPassword = 3,
}

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
})
export class ForgotPasswordComponent extends CommonFormComponent<UserEntity> implements OnInit, OnDestroy {
  errorState: ErrorStates = ErrorStates.NotSubmitted;
  errorStates = ErrorStates;
  currentStep: ForgotPasswordSteps = ForgotPasswordSteps.RequestOtp;
  forgotPasswordSteps = ForgotPasswordSteps;
  statusMessage: string = '';
  resetToken: string = '';
  resetTokenExpiredAt: string | null = null;
  isCompleted = false;

  constructor(
    private fb: FormBuilder,
    public service: AuthService,
    private encryptService: EncryptDecryptService,
    private title: Title,
    public toastr: NzNotificationService,
  ) {
    super();
    this.title.setTitle('Quên mật khẩu - DQSOFT');
  }

  ngOnInit(): void {
    this.initForm();
  }

  initForm() {
    this.form = this.fb.group(
      {
        email: [
          '',
          Validators.compose([
            Validators.required,
            Validators.email,
            Validators.maxLength(250),
          ]),
        ],
        otpCode: [
          '',
          Validators.compose([
            Validators.required,
            Validators.pattern(/^\d{6}$/),
          ]),
        ],
        newPassword: [
          '',
          Validators.compose([
            Validators.required,
            Validators.minLength(8),
            Validators.maxLength(100),
            Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s])[^\s]{8,}$/),
          ]),
        ],
        confirmPassword: [
          '',
          Validators.compose([
            Validators.required,
            Validators.minLength(8),
            Validators.maxLength(100),
          ]),
        ],
      },
      {
        validators: this.matchPassword(),
      }
    );
  }

  submit(): void {
    this.clearAlert();

    switch (this.currentStep) {
      case ForgotPasswordSteps.RequestOtp:
        this.submitRequestOtp();
        break;
      case ForgotPasswordSteps.VerifyOtp:
        this.submitVerifyOtp();
        break;
      case ForgotPasswordSteps.ResetPassword:
        this.submitResetPassword();
        break;
    }
  }

  resendOtp(): void {
    this.form.patchValue({
      otpCode: '',
      newPassword: '',
      confirmPassword: '',
    });
    this.resetToken = '';
    this.resetTokenExpiredAt = null;
    this.currentStep = ForgotPasswordSteps.RequestOtp;
    this.submitRequestOtp();
  }

  backToEmailStep(): void {
    this.currentStep = ForgotPasswordSteps.RequestOtp;
    this.form.patchValue({
      otpCode: '',
      newPassword: '',
      confirmPassword: '',
    });
    this.resetToken = '';
    this.resetTokenExpiredAt = null;
    this.clearAlert();
  }

  get headingTitle(): string {
    if (this.isCompleted) {
      return 'MẬT KHẨU ĐÃ ĐƯỢC CẬP NHẬT';
    }

    switch (this.currentStep) {
      case ForgotPasswordSteps.VerifyOtp:
        return 'XÁC THỰC MÃ OTP';
      case ForgotPasswordSteps.ResetPassword:
        return 'TẠO MẬT KHẨU MỚI';
      default:
        return 'QUÊN MẬT KHẨU?';
    }
  }

  get headingDescription(): string {
    if (this.isCompleted) {
      return 'Bạn có thể đăng nhập lại bằng mật khẩu mới vừa cập nhật.';
    }

    switch (this.currentStep) {
      case ForgotPasswordSteps.VerifyOtp:
        return 'Nhập 6 chữ số đã được gửi tới email để xác thực yêu cầu đặt lại mật khẩu.';
      case ForgotPasswordSteps.ResetPassword:
        return 'OTP đã hợp lệ. Thiết lập mật khẩu mới để hoàn tất quá trình khôi phục tài khoản.';
      default:
        return 'Nhập email tài khoản để nhận mã OTP đặt lại mật khẩu.';
    }
  }

  get submitLabel(): string {
    switch (this.currentStep) {
      case ForgotPasswordSteps.VerifyOtp:
        return 'Xác thực OTP';
      case ForgotPasswordSteps.ResetPassword:
        return 'Cập nhật mật khẩu';
      default:
        return 'Gửi OTP';
    }
  }

  get emailControl(): AbstractControl {
    return this.form.controls['email'];
  }

  get otpCodeControl(): AbstractControl {
    return this.form.controls['otpCode'];
  }

  get newPasswordControl(): AbstractControl {
    return this.form.controls['newPassword'];
  }

  get confirmPasswordControl(): AbstractControl {
    return this.form.controls['confirmPassword'];
  }

  get formattedResetTokenExpiredAt(): string {
    if (!this.resetTokenExpiredAt) {
      return '';
    }

    return new Date(this.resetTokenExpiredAt).toLocaleString('vi-VN');
  }

  isCurrentStepInvalid(): boolean {
    switch (this.currentStep) {
      case ForgotPasswordSteps.VerifyOtp:
        return this.otpCodeControl.invalid;
      case ForgotPasswordSteps.ResetPassword:
        return this.newPasswordControl.invalid || this.confirmPasswordControl.invalid;
      default:
        return this.emailControl.invalid;
    }
  }

  private submitRequestOtp(): void {
    this.markControlsTouched(['email']);
    if (this.emailControl.invalid) {
      return;
    }

    this.isLoadingSubject.next(true);
    const subscription = this.service.ForgotPassword(this.emailControl.value.trim()).subscribe({
      next: res => {
        if (res.IsError) {
          this.showError(res.Message || 'Không thể gửi mã OTP.');
          return;
        }

        this.currentStep = ForgotPasswordSteps.VerifyOtp;
        this.form.patchValue({ otpCode: '' });
        this.showSuccess(res.Message || 'Mã OTP đã được gửi tới email của bạn.');
      },
      error: () => {
        this.showError('Không thể gửi mã OTP.');
      },
      complete: () => {
        this.isLoadingSubject.next(false);
        subscription.unsubscribe();
      }
    });
  }

  private submitVerifyOtp(): void {
    this.markControlsTouched(['otpCode']);
    if (this.otpCodeControl.invalid) {
      return;
    }

    this.isLoadingSubject.next(true);
    const subscription = this.service.VerifyForgotPasswordOtp(
      this.emailControl.value.trim(),
      this.otpCodeControl.value
    ).subscribe({
      next: res => {
        if (res.IsError) {
          this.showError(res.Message || 'Xác thực OTP thất bại.');
          return;
        }

        const data = res.Data as VerifyForgotPasswordOtpResponse;
        this.resetToken = data?.ResetToken || '';
        this.resetTokenExpiredAt = data?.ExpiredAt || null;
        this.currentStep = ForgotPasswordSteps.ResetPassword;
        this.showSuccess(res.Message || 'Xác thực OTP thành công.');
      },
      error: () => {
        this.showError('Xác thực OTP thất bại.');
      },
      complete: () => {
        this.isLoadingSubject.next(false);
        subscription.unsubscribe();
      }
    });
  }

  private submitResetPassword(): void {
    this.markControlsTouched(['newPassword', 'confirmPassword']);
    if (this.newPasswordControl.invalid || this.confirmPasswordControl.invalid || !this.resetToken) {
      if (!this.resetToken) {
        this.showError('Phiên đặt lại mật khẩu không hợp lệ. Vui lòng xác thực OTP lại từ đầu.');
      }
      return;
    }

    this.isLoadingSubject.next(true);
    const subscription = this.service.ResetPasswordByOtp(
      this.emailControl.value.trim(),
      this.resetToken,
      this.encryptService.encryptUsingAES256(this.newPasswordControl.value),
      this.encryptService.encryptUsingAES256(this.confirmPasswordControl.value)
    ).subscribe({
      next: res => {
        if (res.IsError) {
          this.showError(res.Message || 'Cập nhật mật khẩu thất bại.');
          return;
        }

        this.isCompleted = true;
        this.form.patchValue({
          otpCode: '',
          newPassword: '',
          confirmPassword: '',
        });
        this.resetToken = '';
        this.toastr.success('Thành công', res.Message || 'Đặt lại mật khẩu thành công.');
        this.showSuccess(res.Message || 'Đặt lại mật khẩu thành công.');
      },
      error: () => {
        this.showError('Cập nhật mật khẩu thất bại.');
      },
      complete: () => {
        this.isLoadingSubject.next(false);
        subscription.unsubscribe();
      }
    });
  }

  private markControlsTouched(controlNames: string[]): void {
    controlNames.forEach(controlName => {
      this.form.controls[controlName]?.markAsTouched();
      this.form.controls[controlName]?.markAsDirty();
    });
  }

  private matchPassword(): ValidatorFn {
    return (control: AbstractControl) => {
      const password = control.get('newPassword')?.value;
      const confirmPassword = control.get('confirmPassword')?.value;

      if (password && confirmPassword && password !== confirmPassword) {
        control.get('confirmPassword')?.setErrors({
          ...(control.get('confirmPassword')?.errors || {}),
          ConfirmPassword: true,
        });
      } else {
        const confirmControl = control.get('confirmPassword');
        if (confirmControl?.errors?.['ConfirmPassword']) {
          const errors = { ...confirmControl.errors };
          delete errors['ConfirmPassword'];
          confirmControl.setErrors(Object.keys(errors).length ? errors : null);
        }
      }

      return null;
    };
  }

  private showError(message: string): void {
    this.errorState = ErrorStates.HasError;
    this.statusMessage = message;
  }

  private showSuccess(message: string): void {
    this.errorState = ErrorStates.NoError;
    this.statusMessage = message;
  }

  private clearAlert(): void {
    this.errorState = ErrorStates.NotSubmitted;
    this.statusMessage = '';
  }

  ngOnDestroy(): void {
    this.unsubscribe.forEach((sb) => sb.unsubscribe());
  }
}
