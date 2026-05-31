import { _ComponentMaterialModule } from "@/app/core/_module/component-material.module";
import { _ComponentNgBootstrapModule } from "@/app/core/_module/component-ng-bootstrap.module";
import { _ComponentNgZorroAntdModule } from "@/app/core/_module/component-ng-zorro-antd.module";
import { _ComponentNgxModule } from "@/app/core/_module/component-ngx.module";
import { _ComponentPrimeNgModule } from "@/app/core/_module/component-primeng.module";
import { ComponentCustomModule } from "@/app/core/material/component-custom.module";
import { SharedModule } from "@/app/_metronic/shared/shared.module";
import { CommonModule } from "@angular/common";
import { HttpClientModule } from "@angular/common/http";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { TranslationModule } from "../i18n";
import { AuthRoutingModule } from "./auth-routing.module";
import { AuthComponent } from "./auth.component";
import { ForgotPasswordComponent } from "./components/forgot-password/forgot-password.component";
import { LoginComponent } from "./components/login/login.component";
import { LogoutComponent } from "./components/logout/logout.component";
import { RegistrationComponent } from "./components/registration/registration.component";
import { SsoCallbackComponent } from "./components/sso-callback/sso-callback.component";
import { TwoFactorComponent } from "./components/two-factor/two-factor.component";


@NgModule({
  declarations: [
    LoginComponent,
    RegistrationComponent,
    ForgotPasswordComponent,
    LogoutComponent,
    AuthComponent,
    TwoFactorComponent,
    SsoCallbackComponent,
  ],
  imports: [
    CommonModule,
    TranslationModule,
    AuthRoutingModule,
    ReactiveFormsModule,
    HttpClientModule,
    FormsModule,
    SharedModule,
    _ComponentMaterialModule,
    _ComponentNgBootstrapModule,
    _ComponentNgZorroAntdModule,
    _ComponentNgxModule,
    _ComponentPrimeNgModule,
    ComponentCustomModule,
  ],
})
export class AuthModule { }
