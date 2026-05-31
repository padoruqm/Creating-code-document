import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ReportDetailEntity, ReportEntity } from '@/app/services/report/report.entity';
import { ApiResponse } from '@/app/services/apiresponse';
import { Common } from '@/app/services/common';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { ReportService } from '@/app/services/report/report.service';
import { CommonComponent } from '@/app/common.component';

@Component({
  selector: 'app-summary-detail',
  templateUrl: './summary-detail.component.html',
  styleUrls: ['./summary-detail.component.scss'],
})
export class SummaryDetailComponent extends CommonComponent<ReportEntity> implements OnInit {
  report: ReportEntity    = new ReportEntity();
  isLoadingAction         = false;
  isNew                   = false;
  detailFilter            = '';

  listTypeReport = [
    { Id: 1, Name: 'Báo cáo tháng' },
    { Id: 2, Name: 'Báo cáo quý' },
    { Id: 3, Name: 'Báo cáo năm' },
  ];
  listMonths   = Common.ListMonth;
  listQuarters = [
    { Id: 1, Name: 'Quý 1' }, { Id: 2, Name: 'Quý 2' },
    { Id: 3, Name: 'Quý 3' }, { Id: 4, Name: 'Quý 4' },
  ];
  listYears  = Common.ListOptionYears;
  listStatus = [
    { Id: 0,  Name: 'Nháp',     Color: 'default'    },
    { Id: 1,  Name: 'Đã nộp',   Color: 'processing' },
    { Id: 2,  Name: 'Đã duyệt', Color: 'success'    },
    { Id: -1, Name: 'Đã hủy',   Color: 'error'      },
  ];

  constructor(
    public service: ReportService,
    public toastr: NzNotificationService,
    public modal: NzModalService,
    private route: ActivatedRoute,
    private router: Router,
  ) {
    super(service, toastr, modal);
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id || id === 'new') {
      this.isNew = true;
      this.report = new ReportEntity();
      const currentYear = new Date().getFullYear();
      this.report.Year = currentYear;
      this.report.YearCommon = this.listYears.find(y => y.Id === currentYear) ?? null;
    } else {
      this.LoadReport(id);
    }
  }

  get currentPeriodList(): any[] {
    if (this.report.TypeReport === 1) return this.listMonths;
    if (this.report.TypeReport === 2) return this.listQuarters;
    return [];
  }

  LoadReport(id: string): void {
    this.isLoadingSubject.next(true);
    this.service.getById(id).subscribe({
      next: (res: ApiResponse) => {
        this.isLoadingSubject.next(false);
        if (!res.IsError) {
          this.report = new ReportEntity(res.Data);
          this.report.ReportDetails = (res.Data?.ReportDetails ?? []).map((item: any) => new ReportDetailEntity(item));
          this.report.TypeReportCommon = this.listTypeReport.find(t => t.Id === this.report.TypeReport) ?? null;
          this.report.YearCommon       = this.listYears.find(y => y.Id === this.report.Year) ?? null;
          const periodList = this.currentPeriodList;
          this.report.PeriodCommon     = periodList.find(p => p.Id === this.report.Period) ?? null;
        }
        else this.toastr.error('', res.Message);
      },
      error: () => { this.isLoadingSubject.next(false); },
    });
  }

  private removeVietnameseTones(value: string | null | undefined): string {
    if (!value) return '';
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase();
  }

  get filteredDetails(): ReportDetailEntity[] {
    const details = [...(this.report.ReportDetails ?? [])]
      .sort((a, b) => (a.OrderIndex ?? 0) - (b.OrderIndex ?? 0));

    if (!this.detailFilter) return details;
    const kw = this.removeVietnameseTones(this.detailFilter.trim());
    return details.filter(d =>
      this.removeVietnameseTones(d.IndicatorName).includes(kw) ||
      this.removeVietnameseTones(d.Note).includes(kw)
    );
  }

  SaveAll(): void {
    this.report.Errors = {};
    this.isLoadingAction = true;
    const payload = this.buildSavePayload();
    if (this.isNew) {
      this.service.add(payload).subscribe({
        next: (res: ApiResponse) => {
          this.isLoadingAction = false;
          if (!res.IsError) {
            this.toastr.success('', 'Tạo báo cáo thành công!');
            const newId = res.Data?.Id ?? res.Data;
            this.isNew = false;
            this.router.navigate(['/manage/report/summary']);
            this.service.Synthesize(payload.TypeReport, payload.Period ?? null, payload.Year).subscribe({
              next: (sr: ApiResponse) => {
                if (!sr.IsError) {
                  this.report.Id = newId;
                  this.applySynthesizeResult(sr.Data);
                }
                else this.toastr.warning('', 'Tổng hợp thất bại: ' + sr.Message);
              },
              error: () => undefined,
            });
          } else {
            this.toastr.error('', res.Message);
            this.report.Errors = res.Data;
          }
        },
        error: () => { this.isLoadingAction = false; },
      });
    } else {
      this.service.update(payload).subscribe({
        next: (res: ApiResponse) => {
          this.isLoadingAction = false;
          if (!res.IsError) this.toastr.success('', 'Lưu thành công!');
          if (!res.IsError) this.router.navigate(['/manage/report/summary']);
          else {
            this.toastr.error('', res.Message);
            this.report.Errors = res.Data;
          }
        },
        error: () => { this.isLoadingAction = false; },
      });
    }
  }

  Synthesize(): void {
    const needPeriod = this.report.TypeReport === 1 || this.report.TypeReport === 2;
    if (!this.report.TypeReport || !this.report.Year || (needPeriod && !this.report.Period)) {
      this.toastr.warning('', 'Vui lòng chọn đầy đủ Loại báo cáo, Kỳ và Năm trước khi tổng hợp.');
      return;
    }
    this.modal.confirm({
      nzTitle: 'Tổng hợp số liệu',
      nzContent: 'Hệ thống sẽ tính toán lại toàn bộ số liệu cho kỳ này. Tiếp tục?',
      nzOkText: 'Tổng hợp', nzCancelText: 'Hủy',
      nzOnOk: () => {
        this.isLoadingAction = true;
        this.service.Synthesize(this.report.TypeReport, this.report.Period ?? null, this.report.Year).subscribe({
          next: (res: ApiResponse) => {
            this.isLoadingAction = false;
            if (!res.IsError) {
              this.toastr.success('', res.Message);
              this.applySynthesizeResult(res.Data);
            } else { this.toastr.error('', res.Message); }
          },
          error: () => { this.isLoadingAction = false; },
        });
      },
    });
  }

  GoBack(): void {
    this.router.navigate(['/manage/report/summary']);
  }

  getStatusConfig(status: number) {
    return this.listStatus.find(s => s.Id === status) ?? { Name: '—', Color: 'default' };
  }
  getTypeReportName(type: number): string {
    return this.listTypeReport.find(t => t.Id === type)?.Name ?? '—';
  }

  get canEdit(): boolean       { return this.isNew || this.report?.Status === 0 || this.report?.Status === null; }
  get canSynthesize(): boolean { return this.report?.Status === 0 || this.report?.Status === null; }
  get detailTableScroll(): { x: string; y?: string } {
    if (typeof window !== 'undefined' && window.innerWidth < 576) {
      return { x: '1120px' };
    }

    return { x: '1120px', y: '420px' };
  }

  private applySynthesizeResult(data: any): void {
    this.report.ReportDetails = (data ?? []).map((item: any) => new ReportDetailEntity({
      ReportId: this.report.Id,
      Indicator: item.Indicator,
      IndicatorName: item.IndicatorName,
      Value: item.Value,
      Unit: item.Unit,
      Note: item.Note ?? '',
      OrderIndex: item.OrderIndex,
    }));
  }

  private buildSavePayload(): ReportEntity {
    const payload = new ReportEntity(this.report);
    const period = this.report.Period as any;
    payload.TypeReport = Number(this.report.TypeReport) || 0;
    payload.Period = period === null || period === undefined || period === ''
      ? null
      : Number(period);
    payload.Year = Number(this.report.Year) || 0;
    payload.ReportDetails = (this.report.ReportDetails ?? []).map(item => new ReportDetailEntity(item));
    return payload;
  }
}
