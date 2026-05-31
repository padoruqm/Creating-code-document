import { Component, OnDestroy, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, switchMap, takeUntil, tap } from 'rxjs';
import { ApiResponse } from '../../../services/apiresponse';
import { MasterDatumEntity, MasterDatumSearchEntity } from '../../../services/system/master-datum/master-datum.entity';
import { MasterDatumService } from '../../../services/system/master-datum/master-datum.service';
import { SysNewEntity, SysNewSearchEntity } from '../../../services/system/sys-new/sys-new.entity';
import { SysNewService } from '../../../services/system/sys-new/sys-new.service';

interface PortalNewsItem extends SysNewEntity {
  thumbnail: string;
  excerpt: string;
}

@Component({
  selector: 'app-portal-news',
  templateUrl: './news.component.html',
  styleUrl: './news.component.scss'
})
export class NewsComponent implements OnInit, OnDestroy {
  filteredNews: PortalNewsItem[] = [];
  categories: { id: string; name: string }[] = [];
  selectedCategoryId: string | null = null;
  loading = true;
  searchText = '';
  readonly pageSize = 10;
  currentPage = 1;
  totalItems = 0;
  totalPages = 0;
  private readonly searchSubject = new Subject<string>();
  private readonly loadNewsSubject = new Subject<void>();
  private readonly destroy$ = new Subject<void>();

  constructor(
    private router: Router,
    private masterDatumService: MasterDatumService,
    private sysNewService: SysNewService,
    private title: Title
  ) {
    this.title.setTitle('Tin tức');
  }

  ngOnInit(): void {
    this.searchSubject
      .pipe(
        debounceTime(400),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.applyFilter();
      });

    this.loadNewsSubject
      .pipe(
        tap(() => {
          this.loading = true;
        }),
        switchMap(() =>
          this.sysNewService.get(new SysNewSearchEntity({
            IsShow: true,
            Take: this.pageSize,
            Skip: (this.currentPage - 1) * this.pageSize,
            MasterDataId: this.selectedCategoryId || null,
            Filter: this.searchText.trim() || null,
          }))
        ),
        takeUntil(this.destroy$)
      )
      .subscribe((res: ApiResponse) => {
        this.loading = false;
        if (!res.IsError) {
          this.filteredNews = ((res.Data as SysNewEntity[]) ?? []).map((item) => this.mapNewsItem(item));
          this.totalItems = res.Count ?? 0;
          this.totalPages = Math.max(1, Math.ceil(this.totalItems / this.pageSize));
        } else {
          this.filteredNews = [];
          this.totalItems = 0;
          this.totalPages = 0;
        }
      });

    this.masterDatumService.get(new MasterDatumSearchEntity({
      Type: 'NEWS_TYPE',
      IsActive: true,
      Take: 100,
    }))
      .subscribe((res: ApiResponse) => {
        if (!res.IsError) {
          this.categories = ((res.Data as MasterDatumEntity[]) ?? [])
            .filter((item) => !!item?.Id)
            .map((item) => ({
              id: item.Id as string,
              name: item.Name,
            }));
        }
      });

    this.loadNews();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.searchSubject.complete();
  }

  private loadNews(): void {
    this.loadNewsSubject.next();
  }

  private mapNewsItem(item: SysNewEntity): PortalNewsItem {
    return {
      ...item,
      thumbnail: this.extractFirstImage(item.Content) || 'assets/img/portal/banner.svg',
      excerpt: this.buildExcerpt(item.Description, item.Content),
    };
  }

  private extractFirstImage(content: string | null | undefined): string | null {
    if (!content) {
      return null;
    }

    const match = content.match(/<img[^>]+src=["']([^"']+)["']/i);
    return match?.[1] ?? null;
  }

  private buildExcerpt(description: string | null | undefined, content: string | null | undefined): string {
    const normalizedDescription = description?.replace(/\s+/g, ' ').trim();
    if (normalizedDescription) {
      return normalizedDescription;
    }

    if (!content) {
      return '';
    }

    const div = document.createElement('div');
    div.innerHTML = content;
    const text = div.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    return text.length > 180 ? `${text.slice(0, 177).trim()}...` : text;
  }

  selectCategory(id: string | null): void {
    this.selectedCategoryId = id ?? null;
    this.currentPage = 1;
    this.loadNews();
  }

  applyFilter(): void {
    this.currentPage = 1;
    this.loadNews();
  }

  onSearch(): void {
    this.searchSubject.next(this.searchText.trim());
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.currentPage) {
      return;
    }

    this.currentPage = page;
    this.loadNews();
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

  openNews(id: string): void {
    this.router.navigate(['/portal/news', id]);
  }
}
