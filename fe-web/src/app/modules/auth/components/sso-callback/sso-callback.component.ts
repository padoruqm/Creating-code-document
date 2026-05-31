import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../auth.service';

@Component({
  selector: 'app-sso-callback',
  templateUrl: './sso-callback.component.html',
})
export class SsoCallbackComponent implements OnInit {
  error: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private service: AuthService,
  ) {}

  ngOnInit(): void {
    const ssoError = this.route.snapshot.queryParamMap.get('sso_error');
    if (ssoError) {
      this.error = decodeURIComponent(ssoError);
      return;
    }

    const data = this.route.snapshot.queryParamMap.get('data');
    if (!data) {
      this.error = 'Không nhận được dữ liệu từ SSO. Vui lòng thử lại.';
      return;
    }

    try {
      const json = atob(decodeURIComponent(data));
      const userData = JSON.parse(json);

      if (!userData?.IdToken) {
        this.error = 'Dữ liệu SSO không hợp lệ. Vui lòng thử lại.';
        return;
      }

      // this.service.setOrgFromLocalStorage(userData.Org);
      this.service.setUserFromLocalStorage(userData);
      this.service.setTokenFromLocalStorage(userData.IdToken);

      this.router.navigate(['/']);
    } catch {
      this.error = 'Lỗi xử lý đăng nhập SSO. Vui lòng thử lại.';
    }
  }
}
