import { Component, OnInit } from '@angular/core';
import { AuthService } from '@/app/modules/auth/auth.service';
import { ApiResponse } from '@/app/services/apiresponse';
import { UserEntity } from '@/app/services/system/user/user.entity';
import { UserService } from '@/app/services/system/user/user.service';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzNotificationService } from 'ng-zorro-antd/notification';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent implements OnInit {
  currentUser: UserEntity | null = null;
  editForm: UserEntity = new UserEntity();
  isEditing = false;
  isSaving = false;
  isUploadingAvatar = false;
  avatarPreview: string | null = null;

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private message: NzMessageService,
    private toastr: NzNotificationService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUserValue;
  }

  startEdit(): void {
    this.editForm = { ...this.currentUser } as UserEntity;
    this.avatarPreview = null;
    this.isEditing = true;
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.avatarPreview = null;
  }

  onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;
    const file = input.files[0];

    // Preview tức thì
    const reader = new FileReader();
    reader.onload = (e) => this.avatarPreview = e.target?.result as string;
    reader.readAsDataURL(file);

    // Upload lên Cloudinary
    this.isUploadingAvatar = true;
    this.userService.UploadAvatar(file).subscribe({
      next: (res: ApiResponse) => {
        this.isUploadingAvatar = false;
        if (!res.IsError) {
          this.editForm.AvatarUrl = res.Data as string;
          this.toastr.success('', 'Upload ảnh thành công!');
        } else {
          this.avatarPreview = null;
          this.toastr.error('', res.Message || 'Upload thất bại!');
        }
      },
      error: () => {
        this.isUploadingAvatar = false;
        this.avatarPreview = null;
        this.toastr.error('', 'Lỗi khi upload ảnh.');
      }
    });
  }

  saveProfile(): void {
    this.isSaving = true;
    this.userService.SaveAccount(this.editForm).subscribe({
      next: (res: ApiResponse) => {
        this.isSaving = false;
        if (!res.IsError) {
          const updated = { ...this.currentUser, ...this.editForm } as UserEntity;
          this.authService.setUserFromLocalStorage(updated);
          this.currentUser = this.authService.currentUserValue;
          this.isEditing = false;
          this.avatarPreview = null;
          this.toastr.success('', 'Cập nhật hồ sơ thành công!');
        } else {
          this.toastr.error('', res.Message || 'Cập nhật thất bại!');
        }
      },
      error: () => {
        this.isSaving = false;
        this.toastr.error('', 'Đã xảy ra lỗi, vui lòng thử lại.');
      }
    });
  }
}
