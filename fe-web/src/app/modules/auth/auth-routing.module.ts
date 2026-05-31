import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuthComponent } from './auth.component';
import { LoginComponent } from './components/login/login.component';
import { RegistrationComponent } from './components/registration/registration.component';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { LogoutComponent } from './components/logout/logout.component';
import { SsoCallbackComponent } from './components/sso-callback/sso-callback.component';
import { TwoFactorComponent } from './components/two-factor/two-factor.component';

const routes: Routes = [
  {
    path: '',
    component: AuthComponent,
    children: [
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full',
      },
      {
        path: 'login', component: LoginComponent,
        data: { returnUrl: window.location.pathname },
      },
      {
        path: 'register', component: RegistrationComponent,
      },
      {
        path: 'two-factor', component: TwoFactorComponent,
      },
      {
        path: 'forgot-password', component: ForgotPasswordComponent,
      },
      {
        path: 'logout', component: LogoutComponent,
      },
      {
        path: 'sso-callback', component: SsoCallbackComponent,
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: '**', redirectTo: 'login', pathMatch: 'full' },
    ],
  },
];

@NgModule({
  imports: [ RouterModule.forChild(routes) ],
  exports: [ RouterModule ],
})
export class AuthRoutingModule { }
