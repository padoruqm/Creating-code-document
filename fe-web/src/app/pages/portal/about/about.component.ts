import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-portal-about',
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss'
})
export class AboutComponent implements OnInit {
  config: any = {};

  techStack = [
    { name: 'Angular 17', icon: 'code', desc: 'Frontend SPA hiện đại' },
    { name: '.NET 8', icon: 'server', desc: 'Backend Clean Architecture' },
    { name: 'Python AI', icon: 'robot', desc: 'Module phân tích mã nguồn' },
    { name: 'PostgreSQL', icon: 'database', desc: 'Cơ sở dữ liệu quan hệ' },
    { name: 'React Native', icon: 'mobile', desc: 'Phát triển ứng dụng mobile đa nền tảng' },
    { name: 'Docker', icon: 'box', desc: 'Triển khai container hóa' },
  ];

  values = [
    { icon: 'bullseye', title: 'Chính xác', desc: 'Tài liệu được tạo ra phản ánh đúng logic và cấu trúc thực tế của mã nguồn.' },
    { icon: 'bolt', title: 'Nhanh chóng', desc: 'Phân tích và xuất tài liệu trong vài giây, không làm gián đoạn quy trình phát triển.' },
    { icon: 'shield-halved', title: 'Bảo mật', desc: 'Mã nguồn của bạn được xử lý an toàn, không lưu trữ lại sau khi phân tích.' },
    { icon: 'users', title: 'Cộng tác', desc: 'Tài liệu được chia sẻ dễ dàng trong nhóm, hỗ trợ làm việc nhóm hiệu quả.' },
  ];

  constructor(
    private http: HttpClient,
    private title: Title
  ) {
    this.title.setTitle('Giới thiệu');
  }

  ngOnInit(): void {
    this.http.get('assets/configuration.json').subscribe((cfg: any) => {
      this.config = cfg;
    });
  }
}
