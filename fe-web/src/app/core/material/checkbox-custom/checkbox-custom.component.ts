import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  forwardRef,
  Input,
  NgModule,
  Output,
  OnChanges,
  SimpleChanges,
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
  useExisting: forwardRef(() => CheckBoxCustomComponent),
  multi: true,
};

@Component({
  selector: 'checkbox-custom',
  templateUrl: './checkbox-custom.component.html',
  styleUrls: [ './checkbox-custom.component.scss' ],
  providers: [ CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR ],
})
export class CheckBoxCustomComponent implements ControlValueAccessor, OnChanges {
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

  private formDisabled = false;
  disabled = false;

  private innerValue: boolean = false;

  private onTouchedCallback: () => void = () => { };
  private onChangeCallback: (_: any) => void = () => { };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['Disabled']) {
      this.updateDisabledState();
    }
  }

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

  // setDisabledState(isDisabled: boolean): void {
  //   //this.Disabled = isDisabled;
  //   this.disabled = isDisabled;
  // }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled = isDisabled;
    this.updateDisabledState();
  }

  private updateDisabledState(): void {
    this.disabled = this.Disabled || this.formDisabled;
  }
}

@NgModule({
  declarations: [ CheckBoxCustomComponent ],
  imports: [ CommonModule, FormsModule, NzCheckboxModule, NzInputModule, NzToolTipModule ],
  exports: [ CheckBoxCustomComponent ],
})
export class CheckBoxCustomModule { }
