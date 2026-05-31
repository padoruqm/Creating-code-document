# Functional Requirements – Create Code Document System
**Project:** Hệ thống Tự động Sinh Tài liệu Mã nguồn  
---

## FR-01: Xác thực người dùng (Authentication)

|    ID   | Mô tả | Độ ưu tiên |
|---------|-------|------------|
| FR-01.1 | Người dùng có thể đăng ký tài khoản bằng username, email, password | High |
| FR-01.2 | Người dùng có thể đăng nhập bằng tài khoản thường (JWT) | High |
| FR-01.3 | Người dùng có thể đăng nhập qua GitHub SSO (OAuth callback) | Medium |
| FR-01.4 | Người dùng có thể yêu cầu đặt lại mật khẩu qua email OTP | High |
| FR-01.5 | Người dùng có thể xác minh OTP và đặt lại mật khẩu mới | High |
| FR-01.6 | Người dùng có thể đăng xuất khỏi hệ thống | High |
| FR-01.7 | Hệ thống cấp GuestKey cho khách truy cập chưa đăng nhập | Medium |

---

## FR-02: Quản lý phiên AI Chat (Session Management)

| ID | Mô tả | Độ ưu tiên |
|----|-------|------------|
| FR-02.1 | Người dùng (kể cả khách) có thể tạo phiên chat mới | High |
| FR-02.2 | Hệ thống tự động sinh tiêu đề phiên sau lượt tương tác đầu tiên | Medium |
| FR-02.3 | Người dùng đã đăng nhập có thể xem danh sách lịch sử phiên | High |
| FR-02.4 | Người dùng có thể chuyển đổi giữa các phiên chat | High |
| FR-02.5 | Người dùng có thể xóa phiên chat | Medium |

---

## FR-03: Sinh tài liệu từ mã nguồn (AI Documentation Generation)

| ID | Mô tả | Độ ưu tiên |
|----|-------|------------|
| FR-03.1 | Người dùng có thể upload file .py vào một phiên chat | High |
| FR-03.2 | Hệ thống kiểm tra định dạng file (chỉ chấp nhận .py) | High |
| FR-03.3 | Hệ thống kiểm tra dung lượng và quota upload trước khi xử lý | High |
| FR-03.4 | Người dùng có thể chọn định dạng đầu ra: Markdown, Word, PDF | High |
| FR-03.5 | AI module sinh tài liệu và trả về kết quả cho backend | High |
| FR-03.6 | Backend lưu file tài liệu lên Supabase Storage | High |
| FR-03.7 | Hệ thống ghi nhận token usage (prompt, completion, total) | Medium |
| FR-03.8 | Người dùng có thể xem preview tài liệu sinh ra | High |
| FR-03.9 | Người dùng có thể tải xuống tài liệu đã sinh | High |
| FR-03.10 | Hệ thống hiển thị cảnh báo khi vượt quota | High |

---

## FR-04: Dashboard & Thống kê

| ID | Mô tả | Độ ưu tiên |
|----|-------|------------|
| FR-04.1 | Người dùng đã đăng nhập xem được tổng số session, file xử lý, token | Medium |
| FR-04.2 | Dashboard hiển thị biểu đồ số session theo ngày (30 ngày gần nhất) | Medium |
| FR-04.3 | Dashboard hiển thị phân bố file xử lý theo thứ trong tuần | Low |
| FR-04.4 | Dashboard hiển thị tỉ lệ session khách vs người dùng đăng nhập | Low |
| FR-04.5 | Admin xem được top người dùng theo số phiên chat | Low |

---

## FR-05: Thông báo thời gian thực (Realtime Notification)

| ID | Mô tả | Độ ưu tiên |
|----|-------|------------|
| FR-05.1 | Hệ thống đẩy thông báo qua SignalR sau khi sinh tài liệu thành công | Medium |
| FR-05.2 | Người dùng đã đăng nhập nhận được thông báo realtime | Medium |

---

## FR-06: Quản trị hệ thống (Admin Management)

| ID | Mô tả | Độ ưu tiên |
|----|-------|------------|
| FR-06.1 | Admin quản lý danh sách người dùng (xem, thêm, sửa, khóa) | High |
| FR-06.2 | Admin quản lý Role, Permission theo mô hình RBAC | High |
| FR-06.3 | Admin quản lý cấu trúc Menu và Function theo quyền | Medium |
| FR-06.4 | Admin cấu hình tham số hệ thống (quota, giới hạn upload) | High |
| FR-06.5 | Admin xem Action Log và Error Log | Medium |
| FR-06.6 | Admin quản lý nội dung Portal (tin tức, liên hệ, góp ý) | Low |

---

## FR-07: Phân hệ Báo cáo (Report)

| ID | Mô tả | Độ ưu tiên |
|----|-------|------------|
| FR-07.1 | Người dùng có thể tạo mới báo cáo tổng hợp | Medium |
| FR-07.2 | Người dùng có thể cập nhật báo cáo ở trạng thái Nháp | Medium |
| FR-07.3 | Người dùng nộp báo cáo (trạng thái → Đã nộp) | Medium |
| FR-07.4 | Admin có thể duyệt hoặc từ chối báo cáo | Medium |
| FR-07.5 | Người dùng có thể hủy báo cáo | Medium |
| FR-07.6 | Xuất dữ liệu báo cáo ra file Excel | Medium |

---

## FR-08: Portal Công khai

| ID | Mô tả | Độ ưu tiên |
|----|-------|------------|
| FR-08.1 | Khách truy cập xem được trang giới thiệu hệ thống | Low |
| FR-08.2 | Khách truy cập xem được tin tức | Low |
| FR-08.3 | Khách gửi được form liên hệ | Low |
| FR-08.4 | Khách gửi được phản hồi/góp ý | Low |
