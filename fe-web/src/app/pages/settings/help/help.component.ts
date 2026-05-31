import { Component } from '@angular/core';

@Component({
  selector: 'app-help',
  templateUrl: './help.component.html',
  styleUrl: './help.component.scss',
})
export class HelpComponent {
  faqs = [
    {
      question: 'Làm thế nào để tạo tài liệu từ mã nguồn?',
      answer: 'Vào mục "Home Chat", tải lên file mã nguồn hoặc dán code vào ô nhập liệu, sau đó chọn "Tạo tài liệu". Hệ thống sẽ tự động phân tích và sinh tài liệu cho bạn.',
    },
    // {
    //   question: 'Hệ thống hỗ trợ những ngôn ngữ lập trình nào?',
    //   answer: 'Hiện tại hệ thống hỗ trợ C#, Java, Python, JavaScript/TypeScript, Go và nhiều ngôn ngữ phổ biến khác.',
    // },
    {
      question: 'Hệ thống hỗ trợ những ngôn ngữ lập trình nào?',
      answer: 'Hiện tại hệ thống hỗ trợ Python',
    },
    {
      question: 'Tôi có thể xuất tài liệu ra định dạng nào?',
      answer: 'Tài liệu có thể được xuất dưới dạng PDF, Word (.docx), hoặc Markdown tùy theo nhu cầu sử dụng.',
    },
    {
      question: 'Làm thế nào để thay đổi mật khẩu?',
      answer: 'Truy cập phần "Thông tin hồ sơ" và chọn "Đổi mật khẩu". Nhập mật khẩu cũ và mật khẩu mới để xác nhận.',
    },
    {
      question: 'Tôi quên mật khẩu, phải làm gì?',
      answer: 'Tại trang đăng nhập, chọn "Quên mật khẩu" và nhập email đăng ký. Hệ thống sẽ gửi hướng dẫn đặt lại mật khẩu qua email.',
    },
  ];

  openItems = new Set<number>();

  toggle(index: number): void {
    if (this.openItems.has(index)) {
      this.openItems.delete(index);
    } else {
      this.openItems.add(index);
    }
  }

  isOpen(index: number): boolean {
    return this.openItems.has(index);
  }
}
