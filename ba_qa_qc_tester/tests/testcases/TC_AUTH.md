# Test Cases – TC-AUTH: Xác thực người dùng
**Module:** Authentication  
**Platform:** Web (Angular) + Mobile (React Native)  

---

## TC-AUTH-001: Đăng ký tài khoản thành công

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-AUTH-001 |
| **Liên quan FR** | FR-01.1 |
| **Mức độ** | High |
| **Precondition** | Email chưa tồn tại trong hệ thống |
| **Test Data** | username: `testuser01`, email: `test01@gmail.com`, password: `Test@1234`, confirm: `Test@1234` |
| **Các bước** | 1. Truy cập /auth/register → 2. Nhập đầy đủ thông tin hợp lệ → 3. Nhấn "Đăng ký" |
| **Kết quả mong đợi** | Tài khoản được tạo; hiển thị thông báo thành công; chuyển sang trang đăng nhập |
| **Kết quả thực tế** | Như kết quả mong đợi|
| **Trạng thái** | Pass |
| **Ghi chú** | |

---

## TC-AUTH-002: Đăng ký – Email đã tồn tại

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-AUTH-002 |
| **Liên quan FR** | FR-01.1 |
| **Mức độ** | High |
| **Test Data** | Email đã có trong hệ thống |
| **Các bước** | 1. /auth/register → 2. Nhập email đã tồn tại → 3. Nhấn "Đăng ký" |
| **Kết quả mong đợi** | Hiển thị lỗi "Email đã được sử dụng"; không tạo tài khoản mới |
| **Kết quả thực tế** | Không tạo tài khoản mới, tuy nhiên lại chỉ hiển thị thông báo "Thông tin đăng ký không hợp lệ, vui lòng kiểm tra lại" |
| **Trạng thái** | Fail|
| **Ghi chú** | Bị sai thông báo validate |


---

## TC-AUTH-003: Đăng ký – Password không khớp

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-AUTH-003 |
| **Test Data** | password: `Test@1234`, confirm: `Test@9999` |
| **Các bước** | 1. /auth/register → 2. Nhập password và confirm khác nhau → 3. Nhấn "Đăng ký" |
| **Kết quả mong đợi** | Hiển thị lỗi validation ngay phía client; không gửi request lên server |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-AUTH-004: Đăng nhập thành công

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-AUTH-004 |
| **Liên quan FR** | FR-01.2 |
| **Mức độ** | High |
| **Precondition** | Tài khoản đã tồn tại và đang hoạt động |
| **Test Data** | username: `testuser01`, password: `Test@1234` |
| **Các bước** | 1. /auth/login → 2. Nhập thông tin hợp lệ → 3. Nhấn "Đăng nhập" |
| **Kết quả mong đợi** | Đăng nhập thành công; JWT token được lưu; chuyển vào /home-chat |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-AUTH-005: Đăng nhập – Sai password

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-AUTH-005 |
| **Mức độ** | High |
| **Test Data** | password: `WrongPass!` |
| **Các bước** | 1. /auth/login → 2. Nhập đúng username, sai password → 3. Nhấn "Đăng nhập" |
| **Kết quả mong đợi** | Hiển thị lỗi "Tên đăng nhập hoặc mật khẩu không đúng"; không đăng nhập |
| **Kết quả thực tế** | Hiển thị "Không tìm thấy người dùng" dù đã đúng tên đăng nhập |
| **Trạng thái** | Fail |

---

## TC-AUTH-006: Đăng nhập – Tài khoản bị khóa

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-AUTH-006 |
| **Mức độ** | High |
| **Precondition** | Admin đã đặt IsLock = true cho tài khoản |
| **Các bước** | 1. Đăng nhập bằng tài khoản bị khóa |
| **Kết quả mong đợi** | Thông báo tài khoản bị khóa; từ chối truy cập |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-AUTH-007: GitHub SSO Login

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-AUTH-007 |
| **Liên quan FR** | FR-01.3 |
| **Mức độ** | Medium |
| **Precondition** | Có tài khoản GitHub hợp lệ |
| **Các bước** | 1. Nhấn "Login with GitHub" → 2. Xác thực trên GitHub → 3. Callback về app |
| **Kết quả mong đợi** | Đăng nhập thành công; JWT được cấp; chuyển vào app |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-AUTH-008: Quên mật khẩu – Luồng đầy đủ

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-AUTH-008 |
| **Liên quan FR** | FR-01.4, FR-01.5 |
| **Mức độ** | High |
| **Precondition** | Có email hợp lệ đã đăng ký; kiểm tra được hòm thư |
| **Các bước** | 1. Nhấn "Quên mật khẩu" → 2. Nhập email → 3. Nhận OTP qua email → 4. Nhập OTP → 5. Nhập mật khẩu mới → 6. Xác nhận |
| **Kết quả mong đợi** | Mật khẩu mới được cập nhật; đăng nhập thành công với mật khẩu mới |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-AUTH-009: Quên mật khẩu – OTP sai

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-AUTH-009 |
| **Mức độ** | High |
| **Các bước** | 1. Nhập email → 2. Nhận OTP → 3. Nhập OTP sai |
| **Kết quả mong đợi** | Hiển thị lỗi "OTP không hợp lệ hoặc đã hết hạn" |
| **Kết quả thực tế** | Hiển thị "OTP không hợp lệ, bạn còn … lần thử" |
| **Trạng thái** | Pass |

---

## TC-AUTH-010: Đăng xuất

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-AUTH-010 |
| **Liên quan FR** | FR-01.6 |
| **Mức độ** | High |
| **Precondition** | Đã đăng nhập |
| **Các bước** | 1. Nhấn "Logout" |
| **Kết quả mong đợi** | Token bị xóa khỏi storage; chuyển về trang login; không thể truy cập route cần xác thực |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |
