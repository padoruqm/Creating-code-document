import { CheckBoxCustomModule } from "./checkbox-custom/checkbox-custom.component";
import { CheckBoxTableModule } from './checkbox-table/checkbox-table.component';
import { DateCustomModule } from "./date-custom/date-custom.component";
import { DatePipe } from "@angular/common";
import { DateTableModule } from './date-table/date-table.component';
import { FileCustomModule } from "./file-custom/file-custom.component";
import { GridCustomModule } from "./grid-custom/grid-custom.component";
import { InputCustomModule } from "./input-custom/input-custom.component";
import { InputTableModule } from './input-table/input-table.component';
import { NgModule } from "@angular/core";
import { NgSelectCustomZModule } from "./ng-select-custom/ng-select-custom.component";
import { NgxExtendedPdfViewerModule } from "ngx-extended-pdf-viewer";
import { NumberCustomModule } from './number-custom/number-custom.component';
import { NumberTableModule } from './number-table/number-table.component';
import { QuillCustomModule } from './quill-custom/quill-custom.component';
import { RadioCustomModule } from './radio-custom/radio-custom.component';
import { SelectCustomModule } from './select-custom/select-custom.component';
import { SelectMultiCustomZModule } from './select-multiple-custom/select-multiple-custom.component';
import { SelectTableBKModule } from './select-table-bk/select-table-bk.component';
import { SelectTableModule } from './select-table/select-table.component';
import { CKEditorCustomModule } from "./ckeditor-custom/ckeditor-custom.component";

@NgModule({
  declarations: [
  ],
  imports: [],
  exports: [
    CheckBoxCustomModule,
    DateCustomModule,
    InputCustomModule,
    SelectCustomModule,
    QuillCustomModule,
    RadioCustomModule,
    FileCustomModule,
    NumberCustomModule,
    NgSelectCustomZModule,
    SelectMultiCustomZModule,
    SelectTableBKModule,
    SelectTableModule,
    DateTableModule,
    // PdfViewerModule,
    NgxExtendedPdfViewerModule,
    GridCustomModule,
    InputTableModule,
    SelectTableModule,
    CheckBoxTableModule,
    DateTableModule,
    NumberTableModule,
    CKEditorCustomModule
  ],
  providers: [DatePipe]
})
export class ComponentCustomModule { }
