import { Component, OnInit } from '@angular/core';
import { ApexAxisChartSeries, ApexChart, ApexDataLabels, ApexFill,
         ApexLegend, ApexNonAxisChartSeries, ApexPlotOptions,
         ApexStroke, ApexTooltip, ApexXAxis, ApexYAxis } from 'ng-apexcharts';
import { ApiResponse } from '@/app/services/apiresponse';
import { DashboardDto } from '@/app/services/dashboard/dashboard.entity';
import { DashboardService } from '@/app/services/dashboard/dashboard.service';
import { NzNotificationService } from 'ng-zorro-antd/notification';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  data: DashboardDto = new DashboardDto();
  isLoading = false;

  // Animated display values
  animTotalSessions = 0;
  animTotalFiles = 0;
  animTotalUsers = 0;
  animTodaySessions = 0;

  // Line chart: sessions / ngày 
  lineChart = {
    series:      [] as ApexAxisChartSeries,
    chart:       { type: 'area', height: 260, toolbar: { show: false },
                   sparkline: { enabled: false } } as ApexChart,
    xaxis:       { categories: [] as string[], labels: { rotate: -45, style: { fontSize: '11px' } } } as ApexXAxis,
    yaxis:       { labels: { formatter: (v: number) => v.toFixed(0) } } as ApexYAxis,
    stroke:      { curve: 'smooth', width: 2 } as ApexStroke,
    fill:        { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05 } } as ApexFill,
    dataLabels:  { enabled: false } as ApexDataLabels,
    tooltip:     { x: { format: 'dd/MM' } } as ApexTooltip,
    colors:      ['#3b82f6'],
  };

  // Bar chart: files theo thứ
  barChart = {
    series:     [] as ApexAxisChartSeries,
    chart:      { type: 'bar', height: 260, toolbar: { show: false } } as ApexChart,
    xaxis:      { categories: [] as string[] } as ApexXAxis,
    plotOptions: { bar: { borderRadius: 4, columnWidth: '55%', distributed: true } } as ApexPlotOptions,
    dataLabels: { enabled: false } as ApexDataLabels,
    legend:     { show: false },
    colors:     ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#f97316'],
  };

  // Donut chart: guest vs logged-in
  donutChart = {
    series:    [] as ApexNonAxisChartSeries,
    chart:     { type: 'donut', height: 260 } as ApexChart,
    labels:    ['Khách (chưa đăng nhập)', 'Đã đăng nhập'],
    colors:    ['#f59e0b', '#3b82f6'],
    legend:    { position: 'bottom' } as ApexLegend,
    dataLabels:{ enabled: true, formatter: (val: number) => val.toFixed(1) + '%' } as ApexDataLabels,
  };

  // Bar chart ngang: top users
  topUsersChart = {
    series:     [] as ApexAxisChartSeries,
    chart:      { type: 'bar', height: 260, toolbar: { show: false } } as ApexChart,
    xaxis:      { categories: [] as string[] } as ApexXAxis,
    plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: '55%' } } as ApexPlotOptions,
    dataLabels: { enabled: true } as ApexDataLabels,
    colors:     ['#10b981'],
  };

  constructor(
    private service: DashboardService,
    private toastr: NzNotificationService,
  ) {}

  ngOnInit(): void {
    this.Load();
  }

  Load(): void {
    this.isLoading = true;
    this.service.GetDashboard().subscribe({
      next: (res: ApiResponse) => {
        this.isLoading = false;
        if (!res.IsError) {
          this.data = res.Data as DashboardDto;
          this.BuildCharts();
          this.AnimateStats();
        } else {
          this.toastr.error('', res.Message);
        }
      },
      error: () => {
        this.isLoading = false;
        this.toastr.error('', 'Không tải được dữ liệu dashboard');
      },
    });
  }

  private AnimateStats(): void {
    const duration = 1500;
    const targets: { key: keyof DashboardComponent; target: number }[] = [
      { key: 'animTotalSessions',  target: this.data.TotalSessions  },
      { key: 'animTotalFiles',     target: this.data.TotalFiles     },
      { key: 'animTotalUsers',     target: this.data.TotalUsers     },
      { key: 'animTodaySessions',  target: this.data.TodaySessions  },
    ];

    targets.forEach(({ key, target }) => {
      const start = performance.now();
      const step = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // ease-out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        (this as any)[key] = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  private BuildCharts(): void {
    // Line
    this.lineChart.series  = [{ name: 'Sessions', data: this.data.SessionsPerDay.map(d => d.Count) }];
    this.lineChart.xaxis   = { ...this.lineChart.xaxis, categories: this.data.SessionsPerDay.map(d => d.Date) };

    // Bar thứ
    this.barChart.series  = [{ name: 'File đã xử lý', data: this.data.FilesPerDayOfWeek.map(d => d.Count) }];
    this.barChart.xaxis   = { categories: this.data.FilesPerDayOfWeek.map(d => d.Day) };

    // Donut
    this.donutChart.series = [this.data.GuestSessions, this.data.LoggedInSessions];

    // Top users
    this.topUsersChart.series  = [{ name: 'Sessions', data: this.data.TopUsers.map(u => u.Count) }];
    this.topUsersChart.xaxis   = { categories: this.data.TopUsers.map(u => u.Name) };
  }
}
