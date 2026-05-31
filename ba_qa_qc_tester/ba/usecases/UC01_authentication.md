# UC-01: Xác thực người dùng (Authentication)

---

## UC-01.1: Đăng ký tài khoản

| Mục | Nội dung |
|-----|----------|
| **Actor** | Guest |
| **Precondition** | Chưa có tài khoản; đang ở trang /auth register |
| **Main Flow** | 1. Guest nhập username, email, password, confirm password → 2. Hệ thống validate dữ liệu → 3. Hệ thống gửi yêu cầu POST /api/auth/Register → 4. Backend tạo tài khoản, hash password → 5. Hệ thống thông báo đăng ký thành công, chuyển sang trang đăng nhập |
| **Alt Flow** | Email đã tồn tại → Hiển thị lỗi "Email đã được sử dụng" |
| **Alt Flow** | Password không khớp → Hiển thị lỗi validation phía client |
| **Postcondition** | Tài khoản mới được tạo trong bảng SysUser |

---

## UC-01.2: Đăng nhập thường (JWT)

| Mục | Nội dung |
|-----|----------|
| **Actor** | User |
| **Precondition** | Đã có tài khoản; đang ở trang /auth/login |
| **Main Flow** | 1. User nhập username/email + password → 2. Client mã hóa password bằng AES → 3. Gửi POST /api/auth/Login → 4. Backend xác thực, trả JWT token + thông tin user → 5. Client lưu token vào AsyncStorage/localStorage → 6. Điều hướng vào /home-chat |
| **Alt Flow** | Sai credentials → Hiển thị thông báo "Tên đăng nhập hoặc mật khẩu không đúng" |
| **Alt Flow** | Tài khoản bị khóa → Hiển thị thông báo tài khoản bị khóa |
| **Postcondition** | User đã xác thực; JWT token hợp lệ trong client |

---

## UC-01.3: Đăng nhập GitHub SSO

| Mục | Nội dung |
|-----|----------|
| **Actor** | User |
| **Precondition** | Đang ở trang đăng nhập |
| **Main Flow** | 1. User click "Login with GitHub" → 2. Hệ thống redirect sang GET /api/auth/sso/login → 3. GitHub xác thực → 4. Callback về GET /api/auth/sso/callback → 5. Backend tạo/lấy tài khoản, trả JWT → 6. Client lưu token, điều hướng vào app |
| **Postcondition** | User đã xác thực qua GitHub; có thể không cần tạo tài khoản riêng |

---

## UC-01.4: Quên mật khẩu qua OTP

| Mục | Nội dung |
|-----|----------|
| **Actor** | User |
| **Precondition** | Có email hợp lệ đã đăng ký |
| **Main Flow** | 1. User nhập email → POST /api/auth/ForgotPassword → 2. Backend gửi OTP qua email → 3. User nhập OTP → POST /api/auth/VerifyForgotPasswordOtp → 4. Backend trả reset token → 5. User nhập mật khẩu mới → POST /api/auth/ResetPasswordByOtp → 6. Mật khẩu được đặt lại thành công |
| **Alt Flow** | OTP sai hoặc hết hạn → Hiển thị lỗi, yêu cầu gửi lại |
| **Alt Flow** | Email không tồn tại → Hiển thị lỗi hoặc thông báo trung tính |
| **Postcondition** | Mật khẩu mới được lưu (hash) trong SysUser |

---

## UC-01.5: Đăng xuất

| Mục | Nội dung |
|-----|----------|
| **Actor** | User |
| **Main Flow** | 1. User click Logout → 2. Client xóa JWT khỏi storage → 3. Điều hướng về trang đăng nhập hoặc portal |
| **Postcondition** | Token không còn trong client; user phải đăng nhập lại để truy cập |
