import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { NationalityComponent } from "./nationality/nationality.component";
import { NgModule } from "@angular/core";
import { ProvinceComponent } from "./province/province.component";
import { RouterModule } from "@angular/router";
import { SharedModule } from "@_metronic/shared/shared.module";
import { WardComponent } from "./ward/ward.component";
import { _ComponentMaterialModule } from "@/app/core/_module/component-material.module";
import { _ComponentNgBootstrapModule } from "@/app/core/_module/component-ng-bootstrap.module";
import { _ComponentNgZorroAntdModule } from "@/app/core/_module/component-ng-zorro-antd.module";
import { _ComponentNgxModule } from "@/app/core/_module/component-ngx.module";
import { _ComponentPrimeNgModule } from "@/app/core/_module/component-primeng.module";
import { ComponentCustomModule } from "@/app/core/material/component-custom.module";

@NgModule({
  declarations: [
    ProvinceComponent,
    NationalityComponent,
    WardComponent,
    
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    _ComponentNgZorroAntdModule,
    _ComponentNgBootstrapModule,
    _ComponentMaterialModule,
    _ComponentNgxModule,
    _ComponentPrimeNgModule,
    ComponentCustomModule,
    RouterModule.forChild([     
      {
        path: 'province', component: ProvinceComponent
      },
      {
        path: 'nationality', component: NationalityComponent
      },
      {
        path: 'ward', component: WardComponent
      },
      
      { path: '**', redirectTo: 'error/404' },
    ]),
  ]
})
export class CategoryModule { }
