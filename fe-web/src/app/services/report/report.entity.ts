import { CommonEntity } from '../common';
import { Entity } from '../entity';
import { FilterEntity } from '../filter.entity';

export class ReportDetailEntity extends Entity {
  ReportId: string = null;
  Indicator: string = null;
  IndicatorName: string = null;
  Value: number = null;
  Unit: string = null;
  Note: string = null;
  OrderIndex: number = null;

  constructor(entity: any = null) { 
    super();
    if (entity != undefined && entity != null) {
      Object.assign(this, entity);
    }
  }
}

export class ReportEntity extends Entity {
  Code: string = null;
  Name: string = null;
  TypeReport: number = null; TypeReportCommon: CommonEntity = null;
  Period: number = null; PeriodCommon: CommonEntity = null;
  Year: number = null; YearCommon: CommonEntity = null;
  Status: number = null; StatusCommon: CommonEntity = null;
  Note: string = null;
  CreatedAt: Date = null;
  CreatedBy: string = null;
  UpdateAt: Date = null;
  SubmittedAt: Date = null;
  SubmittedBy: string = null;
  ReportDetails: ReportDetailEntity[] = [];

  constructor(entity: any = null) { 
    super();
    if (entity != undefined && entity != null) {
      Object.assign(this, entity);
      this.ReportDetails = (entity.ReportDetails ?? []).map((item: any) => new ReportDetailEntity(item));
    }
  }
}

export class ReportSearchEntity extends FilterEntity {
  TypeReport: number = null; TypeReportCommon: CommonEntity = null;
  Period: number = null; PeriodCommon: CommonEntity = null;
  Year: number = null; YearCommon: CommonEntity = null; 
  Status: number = null; StatusCommon: CommonEntity = null;

  constructor(filter: any = null) { 
    super();
    if (filter != undefined && filter != null) {
      Object.assign(this, filter);
    }
  }
}
