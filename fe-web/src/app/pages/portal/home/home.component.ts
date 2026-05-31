import { Component, OnDestroy, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { NzNotificationService } from 'ng-zorro-antd/notification';

import { AuthService } from '@/app/modules/auth/auth.service';
import { ApiResponse } from '@/app/services/apiresponse';
import { MasterDatumEntity, MasterDatumSearchEntity } from '@/app/services/system/master-datum/master-datum.entity';
import { MasterDatumService } from '@/app/services/system/master-datum/master-datum.service';
import { ParamService } from '@/app/services/system/param/param.service';
import { SysFeedbackEntity, SysFeedbackSearchEntity } from '@/app/services/system/sys-feedback/sys-feedback.entity';
import { SysFeedbackService } from '@/app/services/system/sys-feedback/sys-feedback.service';
import { SysNewSearchEntity } from '@/app/services/system/sys-new/sys-new.entity';
import { SysNewService } from '@/app/services/system/sys-new/sys-new.service';

interface HeroStat {
  displayValue: string;
  label: string;
  suffix: string;
  targetValue: number;
}

interface PortalHomeNewsItem {
  Id: string;
  Title: string;
  Description: string;
  Author: string;
  ActiveAt: Date;
  MasterData?: {
    Name?: string;
  };
  thumbnail: string;
  excerpt: string;
}

@Component({
  selector: 'app-portal-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit, OnDestroy {
  readonly DEFAULT_MARQUEE = 'CHÀO MỪNG BẠN ĐẾN VỚI AI DOCGEN - NỀN TẢNG TẠO TÀI LIỆU KỸ THUẬT TỰ ĐỘNG, NHANH VÀ CHÍNH XÁC.';
  marqueeText = this.DEFAULT_MARQUEE;
  latestNews: PortalHomeNewsItem[] = [];
  portalFeedbacks: SysFeedbackEntity[] = [];
  feedbackTypes: MasterDatumEntity[] = [];
  feedbackForm = new SysFeedbackEntity({
    Star: 5,
    IsRecommend: true,
    IsShowPortal: false,
    IsAnonymous: false
  });
  feedbackSubmitting = false;
  feedbackSuccess = false;
  feedbackError = '';
  portalTargetId: string | null = null;
  readonly starOptions = [1, 2, 3, 4, 5];

  bannerIndex = 0;
  private bannerTimer: any;
  private statsAnimationFrameId: number | null = null;

  banners = [
    {
      tag: 'AI Documentation',
      title: 'Tăng tốc tạo tài liệu kỹ thuật với giao diện công nghệ trực quan và hiện đại',
      desc: 'Biến mã nguồn, kiến trúc và quy trình bàn giao thành tài liệu rõ ràng trong một không gian số chuyên nghiệp hơn.',
      cta: 'Thử ngay',
      image: 'assets/img/portal/banner/hero-tech-linear-blue.jpg',
      imageAlt: 'Banner công nghệ xanh với giao diện số và đường nét hiện đại',
    },
    {
      tag: 'Code Insight',
      title: 'Phân tích mã nguồn sâu hơn với lớp dữ liệu trực quan và ngữ cảnh rõ ràng',
      desc: 'Từ cấu trúc module đến luồng xử lý, AI hỗ trợ đội phát triển đọc hiểu hệ thống nhanh hơn và chính xác hơn.',
      cta: 'Khám phá',
      image: 'assets/img/portal/banner/hero-tech-circle-blue.jpg',
      imageAlt: 'Banner công nghệ xanh với vòng tròn dữ liệu số hiện đại',
    },
    {
      tag: 'Team Workflow',
      title: 'Chuẩn hóa quy trình tài liệu cho team kỹ thuật trong một nền tảng đồng nhất',
      desc: 'Tạo trải nghiệm tài liệu nhất quán cho phát triển, kiểm thử, vận hành và bàn giao với hình ảnh công nghệ hiện đại hơn.',
      cta: 'Tìm hiểu thêm',
      image: 'assets/img/portal/banner/hero-tech-wave-grid.jpg',
      imageAlt: 'Banner công nghệ xanh với lớp sóng dữ liệu và mạng lưới số',
    },
  ];

  features = [
    {
      icon: 'https://img.icons8.com/fluency/96/artificial-intelligence.png',
      title: 'AI Tự động hoá',
      desc: 'Tự động phân tích và tạo tài liệu kỹ thuật từ mã nguồn Python chỉ trong vài giây.',
    },
    {
      icon: 'https://img.icons8.com/fluency/96/document.png',
      title: 'Tài liệu chuẩn mực',
      desc: 'Xuất tài liệu theo chuẩn Markdown, PDF với cấu trúc rõ ràng, dễ đọc.',
    },
    {
      icon: 'https://img.icons8.com/fluency/96/rocket.png',
      title: 'Nhanh chóng & Chính xác',
      desc: 'Xử lý hàng nghìn dòng code trong thời gian thực, độ chính xác cao nhờ mô hình AI tiên tiến.',
    },
    {
      icon: 'https://img.icons8.com/fluency/96/chat.png',
      title: 'AI Chat hỗ trợ',
      desc: 'Trợ lý AI sẵn sàng giải thích, tóm tắt và trả lời câu hỏi về code của bạn.',
    },
  ];

  stats: HeroStat[] = [
    { displayValue: '0', targetValue: 10, suffix: 'K+', label: 'Tài liệu đã tạo' },
    { displayValue: '0', targetValue: 500, suffix: '+', label: 'Dự án' },
    { displayValue: '0', targetValue: 99, suffix: '%', label: 'Độ chính xác' },
    { displayValue: '0', targetValue: 24, suffix: '/7', label: 'Hoạt động' },
  ];

  constructor(
    private router: Router,
    private sysNewService: SysNewService,
    private feedbackService: SysFeedbackService,
    private masterDatumService: MasterDatumService,
    private paramService: ParamService,
    private authService: AuthService,
    private toastr: NzNotificationService,
    private title: Title
  ) {
    this.title.setTitle('Trang chủ');
  }

  ngOnInit(): void {
    this.loadMarquee();
    this.syncFeedbackUser();
    this.loadFeedbackOptions();
    this.loadPortalFeedbacks();

    this.sysNewService.get(new SysNewSearchEntity({ IsShow: true, PageSize: 3, PageNumber: 1 }))
      .subscribe((res: ApiResponse) => {
        if (!res.IsError) {
          this.latestNews = ((res.Data as any[]) ?? []).map((item) => ({
            ...item,
            thumbnail: this.extractFirstImage(item?.Content) || 'assets/img/portal/banner.svg',
            excerpt: this.buildExcerpt(item?.Description, item?.Content),
          }));
        }
      });

    this.startBannerAutoplay();
    this.animateStats();
  }

  ngOnDestroy(): void {
    clearInterval(this.bannerTimer);

    if (this.statsAnimationFrameId !== null) {
      cancelAnimationFrame(this.statsAnimationFrameId);
    }
  }

  nextBanner(): void {
    this.bannerIndex = (this.bannerIndex + 1) % this.banners.length;
  }

  prevBanner(): void {
    this.bannerIndex = (this.bannerIndex - 1 + this.banners.length) % this.banners.length;
  }

  goToApp(): void {
    this.router.navigate(['/home-chat']);
  }

  onFeedbackTypeChange(typeId: string | null): void {
    this.feedbackForm.TypeId = typeId;
    this.feedbackForm.Type = this.feedbackTypes.find((item) => item.Id === typeId) ?? null;
    this.resetFeedbackState();
  }

  submitFeedback(): void {
    if (this.feedbackSubmitting) {
      return;
    }

    this.syncFeedbackUser();
    this.feedbackError = '';

    if (!this.feedbackForm.Content?.trim()) {
      this.feedbackError = 'Vui lòng nhập nội dung phản hồi.';
      return;
    }

    if (!this.feedbackForm.FullName?.trim() && !this.authService.currentUserValue) {
      this.feedbackError = 'Vui lòng nhập họ và tên.';
      return;
    }

    this.feedbackSubmitting = true;
    const payload = new SysFeedbackEntity({
      ...this.feedbackForm,
      TargetTypeId: this.portalTargetId,
      IsShowPortal: false
    });

    this.feedbackService.add(payload).subscribe((res: ApiResponse) => {
      this.feedbackSubmitting = false;

      if (!res.IsError) {
        this.feedbackSuccess = true;
        this.toastr.success('', 'Gửi phản hồi thành công.');
        this.resetFeedbackForm();
        return;
      }

      this.feedbackError = res.Message || 'Gửi phản hồi thất bại. Vui lòng thử lại.';
    });
  }

  resetFeedbackState(): void {
    this.feedbackSuccess = false;
    this.feedbackError = '';
  }

  private loadPortalFeedbacks(): void {
    this.feedbackService.getPortal(new SysFeedbackSearchEntity({ Take: 6 })).subscribe((res: ApiResponse) => {
      if (!res.IsError) {
        this.portalFeedbacks = (res.Data as SysFeedbackEntity[]) ?? [];
      }
    });
  }

  private loadMarquee(): void {
    this.paramService.GetByCode('MARQUEE_NOTICE').subscribe((res: ApiResponse) => {
      if (!res.IsError && res.Data?.Value) {
        this.marqueeText = String(res.Data.Value).toUpperCase();
      }
    });
  }

  private loadFeedbackOptions(): void {
    this.masterDatumService.get(new MasterDatumSearchEntity({ Type: 'FEEDBACK_TYPE', Take: 20 })).subscribe((res: ApiResponse) => {
      if (!res.IsError) {
        this.feedbackTypes = (res.Data as MasterDatumEntity[]) ?? [];
        if (!this.feedbackForm.TypeId && this.feedbackTypes.length > 0) {
          this.feedbackForm.Type = this.feedbackTypes[3];
          this.feedbackForm.TypeId = this.feedbackTypes[3].Id;
        }
      }
    });

    this.masterDatumService.get(new MasterDatumSearchEntity({ Type: 'FEEDBACK_TARGET', Take: 20 })).subscribe((res: ApiResponse) => {
      if (!res.IsError) {
        const target = ((res.Data as MasterDatumEntity[]) ?? []).find((item) => item.Value === 'PORTAL');
        this.portalTargetId = target?.Id ?? null;
      }
    });
  }

  private syncFeedbackUser(): void {
    const user = this.authService.currentUserValue;
    if (!user) {
      return;
    }

    this.feedbackForm.FullName = this.feedbackForm.FullName || user.FullName || user.UserName;
    this.feedbackForm.Email = this.feedbackForm.Email || user.Email;
    this.feedbackForm.PhoneNumber = this.feedbackForm.PhoneNumber || user.PhoneNumber;
    this.feedbackForm.UserId = user.Id;
  }

  private resetFeedbackForm(): void {
    const selectedType = this.feedbackForm.Type;
    const selectedTypeId = this.feedbackForm.TypeId;
    this.feedbackForm = new SysFeedbackEntity({
      Star: 5,
      IsRecommend: true,
      IsShowPortal: false,
      IsAnonymous: false,
      Type: selectedType,
      TypeId: selectedTypeId
    });
    this.syncFeedbackUser();
  }

  private startBannerAutoplay(): void {
    this.bannerTimer = setInterval(() => this.nextBanner(), 5000);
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

  private animateStats(): void {
    const duration = 1600;
    const start = performance.now();

    const step = (currentTime: number) => {
      const progress = Math.min((currentTime - start) / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);

      this.stats = this.stats.map((stat) => {
        const currentValue = Math.round(stat.targetValue * easedProgress);
        return {
          ...stat,
          displayValue: `${currentValue}${stat.suffix}`,
        };
      });

      if (progress < 1) {
        this.statsAnimationFrameId = requestAnimationFrame(step);
      } else {
        this.statsAnimationFrameId = null;
      }
    };

    this.statsAnimationFrameId = requestAnimationFrame(step);
  }

}
