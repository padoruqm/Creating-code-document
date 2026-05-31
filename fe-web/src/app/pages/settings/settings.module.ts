import { CommonModule } from '@angular/common';
import { ContactComponent } from './contact/contact.component';
import { FormsModule } from '@angular/forms';
import { HelpComponent } from './help/help.component';
import { NgModule } from '@angular/core';
import { ProfileComponent } from './profile/profile.component';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@_metronic/shared/shared.module';
import { _ComponentNgZorroAntdModule } from '@/app/core/_module/component-ng-zorro-antd.module';

@NgModule({
  declarations: [
    ProfileComponent,
    HelpComponent,
    ContactComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    _ComponentNgZorroAntdModule,
    RouterModule.forChild([
      { path: 'profile', component: ProfileComponent },
      { path: 'help',    component: HelpComponent    },
      { path: 'contact', component: ContactComponent },
      { path: '',        redirectTo: 'profile', pathMatch: 'full' },
      { path: '**',      redirectTo: 'error/404' },
    ]),
  ],
})
export class SettingsModule {}
