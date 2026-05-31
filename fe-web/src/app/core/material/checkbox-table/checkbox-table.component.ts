import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  EventEmitter,
  forwardRef,
  Input,
  NgModule,
  Output,
  ViewChild,
} from '@angular/core';
import {
  ControlValueAccessor,
  FormsModule,
  NG_VALUE_ACCESSOR,
} from '@angular/forms';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';

export const CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR: any = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => CheckBoxTableComponent),
  multi: true,
};

@Component({
  selector: 'checkbox-table',
  templateUrl: './checkbox-table.component.html',
  styleUrls: ['./checkbox-table.component.scss'],
  providers: [CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR],
})
export class CheckBoxTableComponent implements ControlValueAccessor {
  @Input() ErrorEntity: any = null;
  @Input() TextLabel: string = '';
  @Input() Disabled: boolean = false;

  @Input() IsWarning: boolean = false;
  @Input() Warning: string = '';
  // @Input() IsCell: boolean = false;
  @Input() IsCheck: boolean | null = null;
  @Input() IsIndeterminate: boolean | null = null;
  @Input() isCell: boolean = false;

  @Output() changeModel: EventEmitter<boolean> = new EventEmitter<boolean>();
  isEdit: boolean = true;
  @ViewChild('inputRef', { static: false }) inputRef!: ElementRef<HTMLInputElement>;
  private innerValue: boolean = false;

  private onTouchedCallback: () => void = () => { };
  private onChangeCallback: (_: any) => void = () => { };

  // Getter
  get value(): boolean {
    if (this.IsCheck != null) this.innerValue = this.IsCheck;
    if (this.innerValue === true) this.IsIndeterminate = false;
    return this.innerValue;
  }

  // Setter
  set value(v: boolean) {
    if (v !== this.innerValue) {
      this.innerValue = v;
      this.IsIndeterminate = this.innerValue ? false : this.IsIndeterminate;
      this.onChangeCallback(v);
      this.changeModel.emit(v);
    }
  }

  onChange(value: boolean) {
    this.value = value;
    this.onTouchedCallback();
  }

  // ControlValueAccessor implementations
  writeValue(value: boolean): void {
    this.innerValue = value || false;
    if (this.innerValue === true) this.IsIndeterminate = false;
  }

  registerOnChange(fn: any): void {
    this.onChangeCallback = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouchedCallback = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.Disabled = isDisabled;
  }
  enableEdit() {
    if (this.Disabled) return;
    this.isEdit = false;
    setTimeout(() => {
      this.inputRef?.nativeElement?.focus();

    });

  }
}

@NgModule({
  declarations: [CheckBoxTableComponent],
  imports: [CommonModule, FormsModule, NzCheckboxModule, NzInputModule, NzToolTipModule],
  exports: [CheckBoxTableComponent],
})
export class CheckBoxTableModule { }
