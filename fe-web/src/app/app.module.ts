import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { NZ_CONFIG, NzConfig } from 'ng-zorro-antd/core/config';
import { NZ_I18N, vi_VN } from 'ng-zorro-antd/i18n';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { BrowserModule } from '@angular/platform-browser';
import { ClipboardModule } from 'ngx-clipboard';
import { InlineSVGModule } from 'ng-inline-svg-2';
import { InterceptorService } from './services/interceptor.service';
import { NgModule } from '@angular/core';
import { SpinnerComponent } from './_metronic/layout/components/spinner/spinner.component';
import { TranslateModule } from '@ngx-translate/core';
import { _ComponentMaterialModule } from './core/_module/component-material.module';
import { _ComponentNgBootstrapModule } from './core/_module/component-ng-bootstrap.module';
import { _ComponentNgZorroAntdModule } from './core/_module/component-ng-zorro-antd.module';
import { _ComponentNgxModule } from './core/_module/component-ngx.module';
import { _ComponentPrimeNgModule } from './core/_module/component-primeng.module';

import { registerLocaleData } from '@angular/common';
import localeVi from '@angular/common/locales/vi';

registerLocaleData(localeVi);

import { LOCALE_ID } from '@angular/core';

// function appInitializer(authService: AuthService) {
//   return () => {
//     return new Promise((resolve) => {
//       //@ts-ignore
//       authService.getUserByToken().subscribe().add(resolve);
//     });
//   };
// }

const ngZorroConfig: NzConfig = {
  notification: {
    nzMaxStack: 1,
    nzDuration: 3000,
    nzPauseOnHover: true,
    nzAnimate: true,
    // nzTop: 0,
    // nzBottom: 0,
    nzPlacement: 'topRight',
    // nzDirection: "",
  }
};

@NgModule({
  declarations: [AppComponent, SpinnerComponent ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    TranslateModule.forRoot(),
    HttpClientModule,
    ClipboardModule,
    AppRoutingModule,
    InlineSVGModule.forRoot(),
    _ComponentNgZorroAntdModule,
    _ComponentPrimeNgModule,
  ],
  providers: [ { provide: NZ_CONFIG, useValue: ngZorroConfig }, { provide: NZ_I18N, useValue: vi_VN },
  { provide: HTTP_INTERCEPTORS, useClass: InterceptorService, multi: true }, { provide: LOCALE_ID, useValue: 'vi-VN' }
    // {
    //   provide: APP_INITIALIZER,
    //   useFactory: appInitializer,
    //   multi: true,
    //   deps: [ AuthService ],
    // },
  ],
  bootstrap: [ AppComponent ],
})
export class AppModule { }
