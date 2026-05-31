# Non-Functional Requirements – Create Code Document System
---

## NFR-01: Hiệu năng (Performance)

| ID | Mô tả | Ngưỡng chấp nhận |
|----|-------|-----------------|
| NFR-01.1 | Thời gian phản hồi API thông thường (login, session list…) | ≤ 2 giây |
| NFR-01.2 | Thời gian sinh tài liệu từ file .py (AI processing end-to-end) | ≤ 60 giây |
| NFR-01.3 | Thời gian upload file .py lên Supabase Storage | ≤ 5 giây |
| NFR-01.4 | Dashboard load chart dữ liệu | ≤ 3 giây |

---

## NFR-02: Bảo mật (Security)

| ID | Mô tả |
|----|-------|
| NFR-02.1 | Mật khẩu được mã hóa AES trên client trước khi gửi và lưu dạng hash tại backend |
| NFR-02.2 | JWT token có thời hạn hợp lý; refresh token hoặc yêu cầu đăng nhập lại khi hết hạn |
| NFR-02.3 | Các endpoint nhạy cảm (/api/system/*) yêu cầu xác thực và phân quyền Admin |
| NFR-02.4 | File upload chỉ chấp nhận đúng định dạng .py; từ chối các định dạng khác |
| NFR-02.5 | GuestKey được sinh ngẫu nhiên và không thể đoán được |
| NFR-02.6 | OTP quên mật khẩu có thời hạn sử dụng (expire) |

---

## NFR-03: Khả dụng (Availability)

| ID | Mô tả | Ngưỡng |
|----|-------|--------|
| NFR-03.1 | Hệ thống web/app hoạt động bình thường khi AI service tạm thời không sẵn sàng (có thông báo lỗi rõ ràng) | – |
| NFR-03.2 | Ứng dụng hiển thị thông báo lỗi thân thiện khi mất kết nối mạng | – |

---

## NFR-04: Khả năng mở rộng (Scalability)

| ID | Mô tả |
|----|-------|
| NFR-04.1 | AI Service (FastAPI) có thể mở rộng độc lập với backend ASP.NET Core |
| NFR-04.2 | Storage (Supabase) tách biệt khỏi API server, hỗ trợ tải xuống trực tiếp qua link |

---

## NFR-05: Khả năng sử dụng (Usability)

| ID | Mô tả |
|----|-------|
| NFR-05.1 | Thông báo lỗi vượt quota phải rõ ràng và hướng dẫn người dùng bước tiếp theo |
| NFR-05.2 | Tiêu đề phiên chat được tự động sinh sau lượt upload đầu tiên (không cần user đặt tên thủ công) |
| NFR-05.3 | Ứng dụng mobile hoạt động trên cả Android và iOS |

---

## NFR-06: Giới hạn hệ thống (Constraints)

| ID | Mô tả |
|----|-------|
| NFR-06.1 | Chỉ hỗ trợ file mã nguồn Python (.py) trong luồng upload hiện tại |
| NFR-06.2 | Batch generate tối đa 20 items trong một lần gọi AI service |
| NFR-06.3 | Quota upload và token AI được cấu hình động qua bảng SysParam |
