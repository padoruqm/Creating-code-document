import { BootstrapComponent } from './bootstrap/bootstrap.component';
import { CommonModule } from "@angular/common";
import { FontawesomeComponent } from './fontawesome/fontawesome.component';
import { FormatNumberPipe } from './pipe/format-number.pipe';
import { FormsModule } from '@angular/forms';
import { HighlightPipe } from './pipe/highlight.pipe';
import { KeeniconComponent } from './keenicon/keenicon.component';
import { MaskCodePipe } from './pipe/mask-code.pipe';
import { NgModule } from '@angular/core';

@NgModule({
  declarations: [
    KeeniconComponent,
    FontawesomeComponent,
    BootstrapComponent,
    FormatNumberPipe,
    HighlightPipe,
    MaskCodePipe
  ],
  imports: [
    CommonModule,
    FormsModule
  ],
  exports: [
    KeeniconComponent,
    FontawesomeComponent,
    BootstrapComponent,
    FormatNumberPipe,
    HighlightPipe,
    MaskCodePipe
  ]
})
export class SharedModule {
}
