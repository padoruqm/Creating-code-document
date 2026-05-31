import { Component, OnDestroy, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Subject, debounceTime, distinctUntilChanged, switchMap, takeUntil, tap } from 'rxjs';

import { ApiResponse } from '@/app/services/apiresponse';
import { MasterDatumEntity, MasterDatumSearchEntity } from '@/app/services/system/master-datum/master-datum.entity';
import { MasterDatumService } from '@/app/services/system/master-datum/master-datum.service';
import { SysFeedbackEntity, SysFeedbackSearchEntity } from '@/app/services/system/sys-feedback/sys-feedback.entity';
import { SysFeedbackService } from '@/app/services/system/sys-feedback/sys-feedback.service';

@Component({
  selector: 'app-portal-feedback',
  templateUrl: './feedback.component.html',
  styleUrl: './feedback.component.scss'
})
export class FeedbackComponent implements OnInit, OnDestroy {
  feedbacks: SysFeedbackEntity[] = [];
  feedbackTypes: MasterDatumEntity[] = [];
  loading = true;
  searchText = '';
  selectedTypeId: string | null = null;
  readonly starOptions = [1, 2, 3, 4, 5];
  readonly pageSize = 9;
  currentPage = 1;
  totalItems = 0;
  totalPages = 0;

  private readonly searchSubject = new Subject<string>();
  private readonly loadFeedbackSubject = new Subject<void>();
  private readonly destroy$ = new Subject<void>();

  constructor(
    private feedbackService: SysFeedbackService,
    private masterDatumService: MasterDatumService,
    private title: Title
  ) {
    this.title.setTitle('Phản hồi người dùng');
  }

  ngOnInit(): void {
    this.searchSubject
      .pipe(
        debounceTime(350),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.currentPage = 1;
        this.loadFeedbacks();
      });

    this.loadFeedbackSubject
      .pipe(
        tap(() => {
          this.loading = true;
        }),
        switchMap(() =>
          this.feedbackService.getPortal(new SysFeedbackSearchEntity({
            Take: this.pageSize,
            Skip: (this.currentPage - 1) * this.pageSize,
            TypeId: this.selectedTypeId || null,
            Filter: this.searchText.trim() || null,
          }))
        ),
        takeUntil(this.destroy$)
      )
      .subscribe((res: ApiResponse) => {
        this.loading = false;

        if (!res.IsError) {
          this.feedbacks = (res.Data as SysFeedbackEntity[]) ?? [];
          this.totalItems = res.Count ?? this.feedbacks.length;
          this.totalPages = Math.max(1, Math.ceil(this.totalItems / this.pageSize));
          return;
        }

        this.feedbacks = [];
        this.totalItems = 0;
        this.totalPages = 0;
      });

    this.masterDatumService.get(new MasterDatumSearchEntity({
      Type: 'FEEDBACK_TYPE',
      IsActive: true,
      Take: 50,
    }))
      .subscribe((res: ApiResponse) => {
        if (!res.IsError) {
          this.feedbackTypes = (res.Data as MasterDatumEntity[]) ?? [];
        }
      });

    this.loadFeedbacks();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.searchSubject.complete();
  }

  loadFeedbacks(): void {
    this.loadFeedbackSubject.next();
  }

  selectType(id: string | null): void {
    this.selectedTypeId = id ?? null;
    this.currentPage = 1;
    this.loadFeedbacks();
  }

  onSearch(): void {
    this.searchSubject.next(this.searchText.trim());
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.currentPage) {
      return;
    }

    this.currentPage = page;
    this.loadFeedbacks();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  get visiblePages(): number[] {
    const pages: number[] = [];
    const start = Math.max(1, this.currentPage - 2);
    const end = Math.min(this.totalPages, start + 4);

    for (let page = start; page <= end; page++) {
      pages.push(page);
    }

    return pages;
  }

  getDisplayName(item: SysFeedbackEntity): string {
    if (item.IsAnonymous) {
      return 'Người dùng ẩn danh';
    }

    return item.FullName || item.Email || 'Khách';
  }

  getAvatarInitial(item: SysFeedbackEntity): string {
    return this.getDisplayName(item).trim().charAt(0).toUpperCase();
  }
}
