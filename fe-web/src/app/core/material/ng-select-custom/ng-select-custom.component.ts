import { CommonModule } from '@angular/common';
import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  EventEmitter,
  forwardRef,
  Input,
  NgModule,
  NO_ERRORS_SCHEMA,
  OnChanges,
  OnInit,
  Output
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
// import { NgSelectModule } from '@ng-select/ng-select';
import { ApiResponse } from '@/app/services/apiresponse';
import { Entity } from '@/app/services/entity';
import { FilterEntity } from '@/app/services/filter.entity';
import { HttpService } from '@/app/services/service';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { Subscription } from 'rxjs';
export const CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR: any = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => NgSelectCustomZComponent),
  multi: true
};
@Component({
  // tslint:disable-next-line:component-selector
  selector: 'ng-select-custom',
  templateUrl: './ng-select-custom.component.html',
  styleUrls: [ './ng-select-custom.component.scss' ],
  providers: [ CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR ]
})
export class NgSelectCustomZComponent implements OnInit, ControlValueAccessor, OnChanges {
  @Input() service: HttpService<Entity>;
  @Input() placeholder: string;
  @Input() multiple: boolean;
  @Input() bindLabel: string;
  @Input() bindValue: string;
  @Input() disabled: boolean;
  @Input() dropdownPosition: string;
  @Input() selectedItems: string;
  @Input() closeOnSelect: boolean;
  @Input() searchFn: void;
  @Input() clearable: boolean = true;
  @Input() actionGet: string;
  @Input() actionCount: string;
  @Input() ListItem: Array<any> = [];
  @Input() IsService: boolean = true;
  /* Custom input */
  @Input() suffixLabel: string;
  @Input() suffixValue: string;
  @Input() initValue: Entity;
  @Input() initValues: Entity[];
  @Input() searchEntity: FilterEntity;
  @Input() msgEmpty: string;
  @Input() canAdd: boolean;
  @Input() selectAll: boolean;
  @Input() export: boolean;
  @Input() ErrorEntity: any = null;
  @Input() isCell: boolean = false;
  @Output() changeModel: EventEmitter<any> = new EventEmitter();
  @Output() focus: EventEmitter<any> = new EventEmitter();
  @Output() addNew: EventEmitter<any> = new EventEmitter();
  public count: number;
  public listBuffer = [];
  public isOpen = false; public checkFirst = 0;
  private userBufferSize = 20;
  public isLoading = false;
  listBuffer1 = [];
  public subCountAndLoad: Subscription;
  public filterEntity: FilterEntity = new FilterEntity();
  private privateValue: any = '';
  get value(): any { return this.privateValue; }
  set value(v: any) {
    if (v !== this.privateValue) {
      this.privateValue = v; this.isOpen = true;
      this.onChange(v);
      this.changeModel.emit(v);
    }
  }
  compareFn = (o1: any, o2: any) => (o1 && o2 ? o1.Id === o2.Id : o1 === o2);
  writeValue(value: any) {
    this.privateValue = value;
    this.onChange(value);
  }
  onChange = (_: any) => { };
  onTouched = () => { };
  registerOnChange(fn: (_: any) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  constructor(
    public toastr: NzNotificationService
  ) {
  }
  ngOnInit() {
    if ((this.initValue === undefined || this.initValue === null) && (this.initValues === undefined || this.initValues === null)) { return; }
    if (this.initValue != undefined && this.initValue != null) this.listBuffer = [ this.initValue, ...this.listBuffer ];//this.listBuffer.push(this.initValue);
    if (this.initValues != undefined || this.initValues != null) {
      this.initValues.forEach(x => {
        this.listBuffer = [ x, ...this.listBuffer ];
      });
    }
    if (!!this.searchEntity) {
      this.userBufferSize = this.searchEntity.Take ? this.searchEntity.Take : 20;
    }
  }
  ngOnChanges(): void {
    if ((this.initValue === undefined || this.initValue === null) && (this.initValues === undefined || this.initValues === null)) { return; }
    if (this.initValue != undefined && this.initValue != null) this.listBuffer = [ this.initValue, ...this.listBuffer ];//this.listBuffer.push(this.initValue);
    if (this.initValues != undefined || this.initValues != null) {
      this.initValues.forEach(x => {
        this.listBuffer = [ x, ...this.listBuffer ];
      });
    }
  }
  public onOpen() {
    if (this.isOpen) {
      this.isOpen = false;
      return;
    }
    else {
      this.isOpen = true;
      this.filterEntity = !this.searchEntity ? new FilterEntity() : Object.assign(new FilterEntity(), this.searchEntity);
      this.filterEntity.Skip = 0;
      this.filterEntity.Take = this.userBufferSize; this.filterEntity.IsCombo = true;
      this.loadAndCountUser(this.filterEntity, true);
    }
  }
  public onScrollToEnd(): void {
    if (this.count === this.listBuffer.length) {
      return;
    }
    this.fetchMore();
  }
  private fetchMore(): void {
    const len = this.listBuffer.length;
    this.isLoading = true;
    this.filterEntity.IsCombo = true;
    this.filterEntity.Skip = len;
    this.filterEntity.Take = this.count - len < this.userBufferSize ? this.count - len : this.userBufferSize;
    this.service.get(this.filterEntity).subscribe((response: ApiResponse) => {
      // this.disableOption(JSON.parse(JSON.stringify(response.Data)));
      this.isLoading = false;
      this.listBuffer = this.listBuffer.concat(JSON.parse(JSON.stringify(response.Data)));
    }, error => {
      this.toastr.error('', error.error);
    });
  }
  /**
   * Handle event when input search
   * @param event: event when input search
   */
  public onSearch(event: any): void {
    if (this.isOpen && this.checkFirst > 0) {
      if (event === '') {
        this.filterEntity = !this.searchEntity ? new FilterEntity() : Object.assign(new FilterEntity(), this.searchEntity);
        this.filterEntity.Skip = 0;
        this.filterEntity.Take = this.userBufferSize;
        this.filterEntity.IsCombo = true;
        this.loadAndCountUser(this.filterEntity);
      } else {
        this.filterEntity = !this.searchEntity ? new FilterEntity() : Object.assign(new FilterEntity(), this.searchEntity);
        this.filterEntity[ this.bindLabel ] = event;
        this.filterEntity.Skip = 0;
        this.filterEntity.Take = this.userBufferSize;
        this.filterEntity.IsCombo = true;
        this.loadAndCountUser(this.filterEntity);
      }
    } else this.checkFirst++;
  }
  /**
   * Load data and count data
   */
  private loadAndCountUser(searchEntity: FilterEntity, onOpen?: boolean): void {
    // Show spinner
    this.isLoading = true;
    // if (!!this.subCountAndLoad) {
    //     this.subCountAndLoad.unsubscribe();
    // }
    if (this.IsService === false) {
      this.listBuffer = this.ListItem; this.count = this.listBuffer.length;
      // this.disableOption(this.listBuffer);
      this.isLoading = false;
    } else {
      this.service.get(searchEntity).subscribe((response: ApiResponse) => {
        if (response.Data === null && !!this.msgEmpty && onOpen) {
          this.toastr.warning('', this.msgEmpty);
        }
        this.count = response.Count;
        //this.disableOption(JSON.parse(JSON.stringify(response.Data)));
        this.listBuffer = [ ...JSON.parse(JSON.stringify(response.Data)) ];
        this.isLoading = false;
      },
        error => {
          if (typeof (error.error) === 'string') {
            this.toastr.error('', error.error);
          } else {
            this.toastr.error('',
              error.error[ this.bindLabel ]
                ? error.error[ this.bindLabel ].reduce((a: string, b: string) => a + '. ' + b)
                : 'An error occurred'
            );
          }
        }
      );
    }
  }
  // private disableOption(list: any[]) {
  //     if (list) {
  //         const listDisabed = this.filterItems(list, this.disabledCondition);
  //         list.filter(x => listDisabed.some(y => y === x)).forEach(item => {
  //             item.disabled = true;
  //         });
  //     }
  // }
  // private filterItems(data: any[], filters: any): any[] {
  //     let result = [];
  //     if (filters && data && data.length > 0) {
  //         const propertiesSearch = Object.keys(filters);
  //         for (const property of propertiesSearch) {
  //             result = data.filter(x => x[property] === filters[property]);
  //         }
  //     }
  //     return result;
  // }
}
@NgModule({
  declarations: [
    NgSelectCustomZComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    //NgSelectModule,
    NzSelectModule,
    NzToolTipModule
  ],
  exports: [
    NgSelectCustomZComponent
  ],
  schemas: [
    NO_ERRORS_SCHEMA,
    CUSTOM_ELEMENTS_SCHEMA,
  ]
})
export class NgSelectCustomZModule { }
