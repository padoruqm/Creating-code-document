import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, forwardRef, Input, NgModule, OnInit, Output } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { NzInputModule } from 'ng-zorro-antd/input';
import { QuillModule } from 'ngx-quill';
import { noop } from 'rxjs';

export const CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR: any = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => QuillCustomComponent),
  multi: true
};

@Component({
  selector: 'quill-custom',
  templateUrl: './quill-custom.component.html',
  styleUrls: ['./quill-custom.component.scss'],
  providers: [CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR]
})
export class QuillCustomComponent implements OnInit, ControlValueAccessor {
  @Input() ErrorEntity: any = null;
  @Input() IsWarning: boolean = false;
  @Input() Value: string;
  @Input() showAudio: boolean = false;
  @Input() disabled: boolean = false;
  @Input() isCell: boolean = false;
  @Input() placeholder: string = 'Nhập nội dung ...';
  @Input() format: 'html' | 'object' | 'text' | 'json' = 'html';

  @Output() Change: EventEmitter<any> = new EventEmitter();
  @Output() changeModel: EventEmitter<any> = new EventEmitter();

  private _value: string | null = '';
  private propagateChange: (_: any) => void = noop;
  private propagateTouched: () => void = noop;
  private editor: any = null;

  quillModules = {
    table: true,
    history: {
      delay: 1000,
      maxStack: 100,
      userOnly: true
    }
  };

  constructor(private cdr: ChangeDetectorRef) {}

  quillValueSetter = (quillEditor: any, value: any): any => {
    if (this.format === 'html') {
      const html = value ?? '';

      try {
        return quillEditor.clipboard.convert({ html, text: '' });
      } catch {
        return quillEditor.clipboard.convert(html);
      }
    }

    if (this.format === 'json') {
      try {
        return JSON.parse(value);
      } catch {
        return [{ insert: value ?? '' }];
      }
    }

    return value;
  };

  ngOnInit() {}

  save(event: any) {}

  onEditorCreated(editor: any): void {
    this.editor = editor;
  }

  undo(): void {
    this.editor?.getModule('history')?.undo();
  }

  redo(): void {
    this.editor?.getModule('history')?.redo();
  }

  insertTable(rows = 3, columns = 3): void {
    this.runTableAction('insertTable', rows, columns);
  }

  insertRowAbove(): void {
    this.runTableAction('insertRowAbove');
  }

  insertRowBelow(): void {
    this.runTableAction('insertRowBelow');
  }

  insertColumnLeft(): void {
    this.runTableAction('insertColumnLeft');
  }

  insertColumnRight(): void {
    this.runTableAction('insertColumnRight');
  }

  deleteRow(): void {
    this.runTableAction('deleteRow');
  }

  deleteColumn(): void {
    this.runTableAction('deleteColumn');
  }

  deleteTable(): void {
    this.runTableAction('deleteTable');
  }

  get value(): string | null {
    return this._value;
  }

  set value(v: string | null) {
    this.emitValue(v);
  }

  onEditorChange(value: any) {
    this.emitValue(value);
    this.propagateTouched();
  }

  writeValue(obj: any): void {
    const nextValue = obj ?? '';
    if (nextValue !== this._value) {
      this._value = nextValue;
      this.cdr.markForCheck();
    }
  }

  registerOnChange(fn: any): void {
    this.propagateChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.propagateTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }

  private emitValue(value: any): void {
    const nextValue = value ?? '';
    if (nextValue === this._value) {
      return;
    }

    this._value = nextValue;
    this.propagateChange(this._value);
    this.Change.emit(this._value);
    this.changeModel.emit(this._value);
  }

  private runTableAction(action: string, ...args: any[]): void {
    if (!this.editor) {
      return;
    }

    this.editor.focus();
    const table = this.editor.getModule('table');
    if (table && typeof table[action] === 'function') {
      table[action](...args);
    }
  }
}

@NgModule({
  declarations: [QuillCustomComponent],
  imports: [
    FormsModule,
    CommonModule,
    QuillModule.forRoot({
      customOptions: [{
        import: 'formats/font',
        whitelist: ['mirza', 'roboto', 'aref', 'serif', 'sansserif', 'monospace']
      }]
    }),
    NzInputModule
  ],
  exports: [QuillCustomComponent]
})
export class QuillCustomModule {}
