import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BootstrapComponent } from './bootstrap/bootstrap.component';
import { FontawesomeComponent } from './fontawesome/fontawesome.component';
import { KeenComponent } from './keen/keen.component';
import { LineawesomeComponent } from './lineawesome/lineawesome.component';


@NgModule({
  declarations: [
    BootstrapComponent,
    FontawesomeComponent,
    KeenComponent,
    LineawesomeComponent
  ],
  imports: [
    CommonModule,
    FormsModule
  ],
  exports: [
    BootstrapComponent,
    FontawesomeComponent,
    KeenComponent,
    LineawesomeComponent
  ]
})
export class IconModule { }
