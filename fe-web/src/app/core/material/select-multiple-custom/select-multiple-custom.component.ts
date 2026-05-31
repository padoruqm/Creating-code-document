import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  EventEmitter,
  Input,
  NO_ERRORS_SCHEMA,
  NgModule,
  OnChanges,
  OnInit,
  Output
} from '@angular/core';
import { ControlValueAccessor, FormBuilder, FormsModule } from '@angular/forms';

import { ApiResponse } from '@/app/services/apiresponse';
import { Entity } from '@/app/services/entity';
import { FilterEntity } from '@/app/services/filter.entity';
import { HttpService } from '@/app/services/service';
import { CommonModule } from '@angular/common';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { Subscription } from 'rxjs';


@Component({
  // tslint:disable-next-line:component-selector
  selector: 'select-multiple-custom',
  templateUrl: './select-multiple-custom.component.html',
  styleUrls: [ './select-multiple-custom.component.scss' ],

})

export class SelectMultiCustomZComponent implements OnInit, ControlValueAccessor, OnChanges {
  @Input() service: HttpService<Entity>;

  @Input() tableName: string;
  @Input() condition: string;
  @Input() placeholder: string;
  @Input() multiple: boolean = false;
  @Input() bindLabel: string;
  @Input() bindValue: string;
  @Input() disabled: boolean;
  // @Input() dropdownPosition: string;
  @Input() selectedItems: string;
  // @Input() closeOnSelect: boolean;
  @Input() searchFn: void;
  @Input() clearable: boolean;
  // @Input() actionGet: string;
  // @Input() actionCount: string;

  // @Input() ListItem: Array<any> = [];
  // @Input() IsService: boolean = true;
  /* Custom input */
  // @Input() suffixLabel: string;
  // @Input() suffixValue: string;
  // @Input() initValue: string;
  @Input() initValues: string;
  @Input() searchEntity: FilterEntity;
  // @Input() msgEmpty: string;
  // @Input() canAdd: boolean;
  // @Input() selectAll: boolean;
  // @Input() export: boolean;
  @Input() ErrorEntity: any = null;
  @Input() isCell: boolean = false;

  @Output() changeModel: EventEmitter<any> = new EventEmitter();
  @Output() focus: EventEmitter<any> = new EventEmitter();
  //@Output() addNew: EventEmitter<any> = new EventEmitter();
  public count: number;
  public listBuffer = [];
  public isOpen = false;
  public checkFirst = 0;
  private userBufferSize = 20;
  public isLoading = false;
  listBuffer1 = [];
  public subCountAndLoad: Subscription;
  contactForm: any;

  public filterEntity: FilterEntity = new FilterEntity();
  private privateValue: any = null;
  get value(): any { return this.privateValue; }
  set value(v: any) {
    if (v !== this.privateValue) {
      this.privateValue = v; //this.isOpen = true;
      this.onChange(v);
      this.changeModel.emit(v);
    }
  }
  compareFn = (o1: any, o2: any) => (o1 && o2 ? o1.Id === o2.Id : o1 === o2);
  writeValue(value: any) {
    //if (!this.initValues && this.initValues === undefined || this.initValues === null) value = [];
    this.privateValue = value;
    this.onChange(value);
  }
  onChange = (_: any) => { };

  onTouched = () => { };
  registerOnChange(fn: (_: any) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }

  constructor(
    public toastr: NzNotificationService,
    private formBuilder: FormBuilder
  ) {
    this.contactForm = this.formBuilder.group({

    })
  }

  ngOnInit() {
    this.value = null;
    if (this.initValues === undefined || this.initValues === null) { return; }
    if (this.initValues != undefined || this.initValues != null) {

      this.value = null;
    }
    if (!!this.searchEntity) {
      this.userBufferSize = this.searchEntity.Take ? this.searchEntity.Take : 20;
    }
  }
  ngOnChanges(): void {
    if (this.initValues === undefined || this.initValues === null) { return; }
    if (this.initValues !== undefined && this.initValues !== null && this.initValues !== '') {

      let filter = new FilterEntity();
      filter.TableName = this.tableName;
      filter.KeyName = this.bindValue;
      filter.KeyValues = this.initValues;
      filter.KeyType = 'raw';
      this.service.getTableDataByKeyAndTableName(filter).subscribe((response: ApiResponse) => {
        if (response.Data !== '[]' && response.Data !== '') {
          this.value = JSON.parse(response.Data);
          //this.selectedItems = JSON.parse(response.Data);
          this.privateValue = this.value;
          if (this.listBuffer.indexOf(this.value) <= -1)
            this.listBuffer = [ ...this.value, ...this.listBuffer ];
          this.isOpen = false;
        }
      }, error => {
        this.toastr.error('', error.error);
      });
      this.value = null;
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
    this.filterEntity.TableName = this.tableName;
    this.filterEntity.Condition = this.condition;
    this.service.getDataByTable(this.filterEntity).subscribe((response: ApiResponse) => {
      this.isLoading = false;
      this.listBuffer = this.listBuffer.concat(JSON.parse(response.Data));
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
  private loadAndCountUser(searchEntity: FilterEntity, _onOpen?: boolean): void {
    this.isLoading = true;
    searchEntity.TableName = this.tableName;
    searchEntity.Condition = this.condition;
    this.service.getDataByTable(searchEntity).subscribe((response: ApiResponse) => {
      // if (response.Data === null && !!this.msgEmpty && onOpen) {
      //     this.toastr.warning('', this.msgEmpty);
      // }
      this.count = response.Count;
      this.listBuffer = [ ...JSON.parse(response.Data) ];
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

@NgModule({
  declarations: [
    SelectMultiCustomZComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    //NgSelectModule,
    NzSelectModule,
    NzToolTipModule
  ],
  exports: [
    SelectMultiCustomZComponent
  ],
  schemas: [
    NO_ERRORS_SCHEMA,
    CUSTOM_ELEMENTS_SCHEMA,
  ]
})

export class SelectMultiCustomZModule { }
