import { Component, OnDestroy, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiResponse } from '../../../services/apiresponse';
import { SysNewEntity } from '../../../services/system/sys-new/sys-new.entity';
import { SysNewService } from '../../../services/system/sys-new/sys-new.service';

interface RelatedNewsItem extends SysNewEntity {
  thumbnail: string;
}

interface PortalNewsDetailResponse {
  News: SysNewEntity;
  RelatedNews: SysNewEntity[];
}

@Component({
  selector: 'app-portal-news-detail',
  templateUrl: './news-detail.component.html',
  styleUrl: './news-detail.component.scss'
})
export class NewsDetailComponent implements OnInit, OnDestroy {
  news: SysNewEntity | null = null;
  relatedNews: RelatedNewsItem[] = [];
  loading = true;
  notFound = false;
  shareMessage = '';

  private routeSub: Subscription;
  private shareMessageTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private sysNewService: SysNewService,
    private title: Title
  ) {
    this.title.setTitle('Tin tức');
  }

  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.loadNews(id);
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
    if (this.shareMessageTimeout) {
      clearTimeout(this.shareMessageTimeout);
    }
  }

  private loadNews(id: string): void {
    this.loading = true;
    this.notFound = false;
    this.news = null;
    this.relatedNews = [];

    this.sysNewService.getPortalDetail(id, 6).subscribe((res: ApiResponse) => {
      this.loading = false;
      if (!res.IsError && res.Data) {
        const data = res.Data as PortalNewsDetailResponse;
        this.news = data.News;
        this.relatedNews = (data.RelatedNews ?? []).map((item) => ({
          ...item,
          thumbnail: this.extractFirstImage(item.Content) || 'assets/img/portal/banner.svg',
        }));
      } else {
        this.notFound = true;
      }
    });
  }

  private extractFirstImage(content: string | null | undefined): string | null {
    if (!content) {
      return null;
    }

    const match = content.match(/<img[^>]+src=["']([^"']+)["']/i);
    return match?.[1] ?? null;
  }

  openRelated(id: string): void {
    this.router.navigate(['/portal/news', id]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  backToList(): void {
    this.router.navigate(['/portal/news']);
  }

  async shareArticle(): Promise<void> {
    if (!this.news) {
      return;
    }

    const shareUrl = window.location.href;
    const shareData = {
      title: this.news.Title || 'Tin tức',
      text: this.news.Description || this.news.Title || 'Xem bài viết này',
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        this.setShareMessage('Đã mở chia sẻ');
        return;
      }

      await navigator.clipboard.writeText(shareUrl);
      this.setShareMessage('Đã sao chép link');
    } catch {
      try {
        await navigator.clipboard.writeText(shareUrl);
        this.setShareMessage('Đã sao chép link');
      } catch {
        this.setShareMessage('Không thể chia sẻ');
      }
    }
  }

  private setShareMessage(message: string): void {
    this.shareMessage = message;

    if (this.shareMessageTimeout) {
      clearTimeout(this.shareMessageTimeout);
    }

    this.shareMessageTimeout = setTimeout(() => {
      this.shareMessage = '';
      this.shareMessageTimeout = null;
    }, 2200);
  }
}
