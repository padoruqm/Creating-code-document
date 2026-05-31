import { AppConfig, AppConfiguration } from '@/app/services/configuration';
import { Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { embedDashboard } from '@superset-ui/embedded-sdk';
import { SupersetBiService } from '@/app/services/bi/superset-bi.service';

@Component({
  selector: 'app-bi-dashboard',
  templateUrl: './bi-dashboard.component.html',
  styleUrl: './bi-dashboard.component.scss',
})
export class BiDashboardComponent implements OnInit {
  @ViewChild('embeddedDashboard', { static: false }) embeddedDashboard?: ElementRef<HTMLDivElement>;

  supersetUrl = '';
  dashboardPath = '';
  embeddedDashboardId = '';
  dashboardUrl: SafeResourceUrl | null = null;
  hasConfig = false;
  useEmbeddedSdk = false;
  isLoading = false;
  errorMessage = '';

  constructor(
    @Inject(AppConfig) private readonly appConfig: AppConfiguration,
    private readonly sanitizer: DomSanitizer,
    private readonly supersetService: SupersetBiService,
  ) { }

  ngOnInit(): void {
    this.supersetUrl = this.trimEndSlash(this.appConfig.SupersetUrl ?? '');
    this.dashboardPath = this.normalizePath(this.appConfig.SupersetDashboardPath ?? '');
    this.embeddedDashboardId = this.appConfig.SupersetEmbeddedDashboardId ?? '';
    this.useEmbeddedSdk = !!this.supersetUrl && !!this.embeddedDashboardId;
    this.hasConfig = !!this.supersetUrl && (!!this.dashboardPath || !!this.embeddedDashboardId);

    if (this.hasConfig && this.dashboardPath) {
      this.dashboardUrl = this.sanitizer.bypassSecurityTrustResourceUrl(`${this.supersetUrl}${this.dashboardPath}`);
    }
  }

  ngAfterViewInit(): void {
    if (this.useEmbeddedSdk) {
      this.embedSupersetDashboard();
    }
  }

  get directUrl(): string {
    return this.hasConfig ? `${this.supersetUrl}${this.dashboardPath}` : '';
  }

  private embedSupersetDashboard(): void {
    if (!this.embeddedDashboard?.nativeElement) return;

    this.isLoading = true;
    this.errorMessage = '';

    embedDashboard({
      id: this.embeddedDashboardId,
      supersetDomain: this.supersetUrl,
      mountPoint: this.embeddedDashboard.nativeElement,
      fetchGuestToken: () => this.fetchGuestToken(),
      dashboardUiConfig: {
        hideTitle: true,
        hideChartControls: false,
        filters: {
          expanded: false,
        },
      },
    })
      .then(() => {
        this.isLoading = false;
        const iframe = this.embeddedDashboard?.nativeElement.querySelector('iframe');
        if (iframe) {
          iframe.style.width = '100%';
          iframe.style.minHeight = 'calc(100vh - 178px)';
          iframe.style.border = '0';
        }
      })
      .catch(() => {
        this.isLoading = false;
        this.errorMessage = 'Không nhúng được dashboard Superset.';
      });
  }

  private fetchGuestToken(): Promise<string> {
    return new Promise((resolve, reject) => {
      this.supersetService.getGuestToken(this.embeddedDashboardId).subscribe({
        next: res => {
          if (res.IsError) {
            reject(res.Message);
            return;
          }

          const token = res.Data?.Token ?? res.Data?.token;
          if (!token) {
            reject('Superset không trả guest token.');
            return;
          }

          resolve(token);
        },
        error: err => reject(err),
      });
    });
  }

  private trimEndSlash(value: string): string {
    return value.replace(/\/+$/, '');
  }

  private normalizePath(value: string): string {
    if (!value) return '';
    return value.startsWith('/') ? value : `/${value}`;
  }
}
