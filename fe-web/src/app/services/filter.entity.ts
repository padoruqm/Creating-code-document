import { HttpParams } from "@angular/common/http";

export class FilterEntity {
  Skip?: number;
  Take?: number;

  Id?: string;
  SiteId?: string;
  CreatedAt?: Date;
  CreatedBy?: string;
  UpdateAt?: Date;
  UpdateBy?: string;
  Filter?: string;
  Errors?: any = {};
  CurrentOrgId?: string;
  CurrentUserId?: string;

  Ids?: string[];
  IsCombo?: boolean;
  Keyword?: string;
  //
  TableName: string = null;
  Condition: string = null;

  KeyName: string = null;
  KeyValue: string = null;
  KeyType: string = null;
  KeyValues: string = null;
  //Thiết lập Print
  TypeTemplateDoc: boolean;
  FullNameTemplate?: string = null;
  constructor(f?: Partial<FilterEntity>) {
    if (f == undefined || f == null) {
      this.Skip = 0; this.Take = 20;
    } else {
      this.Skip = f.Skip; this.Take = f.Take;
      Object.assign(this, f);
    }
  }

  ToParams(): HttpParams {
    let params = new HttpParams();
    for (let level1PropertyName in this) {
      if (this.hasOwnProperty(level1PropertyName) && this[ level1PropertyName ] != null) {
        let level1Property = this[ level1PropertyName ];

        // xử lý riêng cho Date
        if (level1Property instanceof Date) {
          params = params.set(
            level1PropertyName,
            level1Property.toISOString()
          );
          continue;
        }

        if (typeof level1Property == "object") {
          if (Array.isArray(level1Property)) {
            for (let item of level1Property) {
              params = params.append(level1PropertyName, item);
            }
          } else {
            // for (let level2PropertyName in level1Property) {
            //     if (level1Property[level2PropertyName]) {
            //         let level2Property = level1Property[level2PropertyName] as unknown as string;
            //         params = params.set(level1PropertyName + "." + level2PropertyName, level2Property);
            //     }
            // }
          }
        } else {
          const param = level1Property as unknown as string | number;
          params = params.set(level1PropertyName, param.toString());
        }
      }
    }
    return params;
  }

}
