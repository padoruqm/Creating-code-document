import { ModalsModule, WidgetsModule } from '../../_metronic/partials';
import { CommonModule } from '@angular/common';
import { ComponentCustomModule } from '@/app/core/material/component-custom.module';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { _ComponentMaterialModule } from '@/app/core/_module/component-material.module';
import { _ComponentNgBootstrapModule } from '@/app/core/_module/component-ng-bootstrap.module';
import { _ComponentNgZorroAntdModule } from '@/app/core/_module/component-ng-zorro-antd.module';
import { _ComponentNgxModule } from '@/app/core/_module/component-ngx.module';
import { _ComponentPrimeNgModule } from '@/app/core/_module/component-primeng.module';
import { SharedModule } from '@_metronic/shared/shared.module';
import { HomeChatComponent } from './home-chat.component';

@NgModule({
  declarations: [HomeChatComponent],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild([
      {
        path: '', component: HomeChatComponent,
      },
    ]),
    SharedModule,
    WidgetsModule,
    ModalsModule,
    _ComponentMaterialModule,
    _ComponentNgBootstrapModule,
    _ComponentNgZorroAntdModule,
    _ComponentNgxModule,
    _ComponentPrimeNgModule,
    ComponentCustomModule,
  ],
})
export class HomeChatModule { }
