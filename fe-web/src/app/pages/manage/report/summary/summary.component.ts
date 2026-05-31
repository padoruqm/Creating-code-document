import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonComponent } from '@/app/common.component';
import { ReportEntity, ReportSearchEntity } from '@/app/services/report/report.entity';
import { Common } from '@/app/services/common';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { ReportService } from '@/app/services/report/report.service';

@Component({
  selector: 'app-summary',
  templateUrl: './summary.component.html',
  styleUrl: './summary.component.scss',
})
export class SummaryComponent extends CommonComponent<ReportEntity> implements OnInit {
  search: ReportSearchEntity = new ReportSearchEntity();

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
    private router: Router,
  ) {
    super(service, toastr, modal);
    this.Search(this.search, true);
  }

  ngOnInit(): void {}

  override Search(filter?: ReportSearchEntity, change?: boolean, reset?: boolean): Promise<ReportEntity[]> {
    this.isLoadingSubject.next(true);
    return super.Search(filter, change, reset)
      .then(data => { this.isLoadingSubject.next(false); return data as ReportEntity[]; })
      .catch(() => { this.isLoadingSubject.next(false); return []; });
  }

  get currentSearchPeriodList(): any[] {
    if (this.search.TypeReport === 1) return this.listMonths;
    if (this.search.TypeReport === 2) return this.listQuarters;
    return [];
  }

  get hasChecked(): boolean {
    return this.Entities.some(e => e.IsChecked);
  }

  private checkedIds(): string[] {
    return this.Entities.filter(e => e.IsChecked).map(e => e.Id);
  }

  NavigateToNew(): void {
    this.router.navigate(['/manage/report/summary', 'new']);
  }

  NavigateToDetail(item: ReportEntity): void {
    this.router.navigate(['/manage/report/summary', item.Id]);
  }

  ApproveSelected(): void {
    const ids = this.checkedIds();
    this.modal.confirm({
      nzTitle: 'Phê duyệt báo cáo',
      nzContent: `Xác nhận phê duyệt ${ids.length} báo cáo đã chọn?`,
      nzOkText: 'Duyệt', nzCancelText: 'Hủy',
      nzOnOk: () => {
        this.service.Approve(ids).subscribe({
          next: () => { this.toastr.success('', 'Phê duyệt thành công!'); this.Search(this.search, false); },
          error: () => this.toastr.error('', 'Có lỗi xảy ra.'),
        });
      },
    });
  }

  SubmitSelected(): void {
    const ids = this.checkedIds();
    this.modal.confirm({
      nzTitle: 'Nộp báo cáo',
      nzContent: `Xác nhận nộp ${ids.length} báo cáo đã chọn? Sau khi nộp sẽ không thể chỉnh sửa.`,
      nzOkText: 'Nộp', nzCancelText: 'Hủy',
      nzOnOk: () => {
        this.service.Submit(ids).subscribe({
          next: () => { this.toastr.success('', 'Nộp báo cáo thành công!'); this.Search(this.search, false); },
          error: () => this.toastr.error('', 'Có lỗi xảy ra.'),
        });
      },
    });
  }

  CancelSelected(): void {
    const ids = this.checkedIds();
    this.modal.confirm({
      nzTitle: 'Hủy báo cáo',
      nzContent: `Xác nhận hủy ${ids.length} báo cáo đã chọn?`,
      nzOkText: 'Hủy báo cáo', nzCancelText: 'Đóng',
      nzOnOk: () => {
        this.service.Cancel(ids).subscribe({
          next: () => { this.toastr.success('', 'Hủy báo cáo thành công!'); this.Search(this.search, false); },
          error: () => this.toastr.error('', 'Có lỗi xảy ra.'),
        });
      },
    });
  }

  ExportExcel(): void {
    const ids = this.checkedIds();
    if (ids.length === 0) {
      this.toastr.warning('', 'Chưa chọn báo cáo để xuất Excel.');
      return;
    }

    this.service.ExportExcelReport(ids).subscribe({
      next: (res: any) => {
        if (res.IsError) {
          this.toastr.error('', res.Message);
          return;
        }

        const files = res.Data ?? [];
        if (!files.length) {
          this.toastr.warning('', 'Không có file để tải xuống.');
          return;
        }

        files.forEach((file: any) => {
          const binary = atob(file.Base64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
          }

          const blob = new Blob([bytes], { type: file.ContentType });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = file.FileName || 'BaoCao.xlsx';
          a.click();
          URL.revokeObjectURL(url);
        });
      },
      error: () => this.toastr.error('', 'Xuất Excel thất bại.'),
    });
  }

  getStatusConfig(status: number) {
    return this.listStatus.find(s => s.Id === status) ?? { Name: '—', Color: 'default' };
  }
  getTypeReportName(type: number): string {
    return this.listTypeReport.find(t => t.Id === type)?.Name ?? '—';
  }
  getPeriodName(type: number, period: number): string {
    if (type === 1) return this.listMonths.find(m => m.Id === period)?.Name ?? '—';
    if (type === 2) return this.listQuarters.find(q => q.Id === period)?.Name ?? '—';
    return '';
  }
}
