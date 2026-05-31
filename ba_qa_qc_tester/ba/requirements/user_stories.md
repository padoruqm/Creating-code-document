# User Stories – Create Code Document System
---

## Actors
- **Guest:** Khách chưa đăng nhập, truy cập với GuestKey
- **User:** Người dùng đã đăng nhập
- **Admin:** Quản trị viên hệ thống

---

## US-01: Authentication

| ID | As a… | I want to… | So that… |
|----|--------|------------|----------|
| US-01.1 | Guest | Đăng ký tài khoản mới | Tôi có thể lưu lịch sử và dùng đầy đủ tính năng |
| US-01.2 | User | Đăng nhập bằng tài khoản | Tôi có thể truy cập lịch sử phiên và tài liệu đã tạo |
| US-01.3 | User | Đăng nhập bằng GitHub SSO | Tôi không cần tạo thêm tài khoản mới |
| US-01.4 | User | Đặt lại mật khẩu qua email OTP | Tôi có thể lấy lại quyền truy cập khi quên mật khẩu |
| US-01.5 | User | Đăng xuất khỏi hệ thống | Phiên làm việc của tôi được kết thúc an toàn |

---

## US-02: AI Chat & Sinh tài liệu

| ID | As a… | I want to… | So that… |
|----|--------|------------|----------|
| US-02.1 | Guest/User | Tạo phiên chat mới | Tôi có thể bắt đầu một luồng sinh tài liệu mới |
| US-02.2 | Guest/User | Upload file .py vào phiên chat | AI có thể phân tích và sinh tài liệu cho mã nguồn của tôi |
| US-02.3 | Guest/User | Chọn định dạng đầu ra (Markdown / Word / PDF) | Tôi nhận được tài liệu đúng định dạng mình cần |
| US-02.4 | Guest/User | Xem preview tài liệu ngay trong ứng dụng | Tôi có thể đánh giá kết quả trước khi tải xuống |
| US-02.5 | Guest/User | Tải xuống tài liệu đã sinh | Tôi lưu lại tài liệu để sử dụng ngoài ứng dụng |
| US-02.6 | User | Xem lại lịch sử phiên chat và tài liệu đã tạo | Tôi không bị mất kết quả từ các phiên trước |
| US-02.7 | User | Nhận thông báo realtime khi tài liệu đã sẵn sàng | Tôi biết ngay khi có thể xem kết quả |
| US-02.8 | Guest/User | Thấy thông báo rõ ràng khi vượt quota | Tôi hiểu tại sao upload thất bại và cần làm gì tiếp theo |

---

## US-03: Dashboard

| ID | As a… | I want to… | So that… |
|----|--------|------------|----------|
| US-03.1 | User | Xem tổng số phiên chat và file đã xử lý (không có)| Tôi nắm được mức độ sử dụng của mình |
| US-03.2 | Admin | Xem thống kê toàn hệ thống | Tôi giám sát được hoạt động của người dùng |

---

## US-04: Quản trị hệ thống

| ID | As a… | I want to… | So that… |
|----|--------|------------|----------|
| US-04.1 | Admin | Quản lý tài khoản người dùng | Tôi có thể kiểm soát quyền truy cập hệ thống |
| US-04.2 | Admin | Phân quyền theo Role (RBAC) | Mỗi người dùng chỉ thấy và làm được đúng phần việc của mình |
| US-04.3 | Admin | Cấu hình quota AI chat và upload | Tôi điều chỉnh giới hạn hệ thống không cần deploy lại |
| US-04.4 | Admin | Xem Action Log và Error Log | Tôi truy vết được lỗi và hành vi bất thường |

---

## US-05: Báo cáo

| ID | As a… | I want to… | So that… |
|----|--------|------------|----------|
| US-05.1 | User | Tạo và nộp báo cáo tổng hợp | Dữ liệu được tổng hợp và gửi đến người phê duyệt |
| US-05.2 | Admin | Duyệt hoặc từ chối báo cáo | Quy trình kiểm soát chất lượng báo cáo được duy trì |
| US-05.3 | User/Admin | Xuất báo cáo ra Excel | Dữ liệu có thể sử dụng ngoài hệ thống |

---

## US-06: Portal Công khai

| ID | As a… | I want to… | So that… |
|----|--------|------------|----------|
| US-06.1 | Guest | Xem giới thiệu và hướng dẫn sử dụng hệ thống | Tôi hiểu sản phẩm trước khi đăng ký |
| US-06.2 | Guest | Gửi liên hệ hoặc góp ý | Nhóm phát triển nhận được phản hồi của tôi |
