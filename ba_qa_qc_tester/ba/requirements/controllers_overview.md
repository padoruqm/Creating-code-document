# Tổng kết Controllers – Create Code Document System (Cdg.API)

> Kiến trúc backend dùng **CQRS + MediatR**: mỗi controller chỉ nhận request rồi gọi `_mediator.Send()`, không chứa business logic. Tất cả controller (trừ `GitHubAuthController`) đều kế thừa `CommonController` để lấy thông tin người dùng hiện tại (`userDto`) từ JWT token.

---

## Sơ đồ tổng quan

```
                        ┌─────────────────────────────────────────────────┐
                        │                  NGƯỜI DÙNG                     │
                        │         Guest (GuestKey) │ User (JWT)           │
                        └────────────┬─────────────┴──────────────────────┘
                                     │
              ┌──────────────────────┼──────────────────────┐
              ▼                      ▼                       ▼
      ┌──────────────┐      ┌──────────────────┐    ┌──────────────────┐
      │  AuthController│    │GitHubAuthController│   │  AiChatController│
      │ (Đăng nhập/  │      │ (SSO GitHub)       │   │ (Chat + Upload)  │
      │  Đăng ký/OTP)│      └──────────────────┘    └──────────────────┘
      └──────────────┘
              │ JWT token
              ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │                      HỆ THỐNG PHÂN QUYỀN (RBAC)                    │
  │                                                                     │
  │  SysUser ──► SysUserRole ──► SysRole ──► SysRoleMenu ──► SysMenu   │
  │     │                           │                                   │
  │     └──► SysUserPermission ──► SysPermission                        │
  │                                    │                                │
  │                         SysPermissionFunction ──► SysFunction       │
  │                                                        │            │
  │                                         SysFunctionOperation        │
  │                                                        │            │
  │                                                  SysOperation       │
  └─────────────────────────────────────────────────────────────────────┘
              │
  ┌─────────────────────────────────────────────────────────────────────┐
  │                     MODULE NGHIỆP VỤ & HỖ TRỢ                      │
  │                                                                     │
  │  Dashboard │ Report │ ActionLog │ ErrorLog │ Notifycation           │
  │  SysParam  │ SysMasterData │ SysNew │ SysContact │ SysFeedback      │
  └─────────────────────────────────────────────────────────────────────┘
```

---

## I. Nhóm Xác thực (Auth)

### 1. `AuthController` — `/api/auth`

Cổng vào đầu tiên của hệ thống. Xử lý toàn bộ vòng đời xác thực bằng tài khoản thường.

| Endpoint | Mô tả |
|----------|-------|
| `POST /Login` | Đăng nhập, nhận JWT token |
| `POST /Register` | Đăng ký tài khoản mới |
| `POST /GetToken` | Lấy lại token (refresh) |
| `POST /ForgotPassword` | Gửi OTP về email |
| `POST /VerifyForgotPasswordOtp` | Xác minh OTP, nhận reset token |
| `POST /ResetPasswordByOtp` | Đặt mật khẩu mới bằng reset token |

**Luồng quên mật khẩu:**
```
ForgotPassword → (email OTP) → VerifyForgotPasswordOtp → ResetPasswordByOtp
```

---

### 2. `GitHubAuthController` — `/api/auth/sso`

Xử lý đăng nhập qua GitHub OAuth. Hỗ trợ cả web (`clientType=web`) và mobile app (`clientType=app`).

| Endpoint | Mô tả |
|----------|-------|
| `GET /login` | Redirect sang trang xác thực GitHub |
| `GET /callback` | GitHub callback về đây, tạo/lấy tài khoản, trả JWT |

**Luồng SSO:**
```
GET /login → (redirect GitHub) → GitHub xác thực → GET /callback → JWT → Frontend
```

**Lưu ý:** Controller này encode/decode `state` dạng Base64 để truyền `clientType` và `redirectUri` qua vòng OAuth an toàn.

---

## II. Hệ thống Phân quyền RBAC

Đây là phần phức tạp nhất. Có **2 cách** gán quyền cho User: qua Role (gián tiếp) hoặc gán Permission trực tiếp.

### Chuỗi quan hệ đầy đủ

```
SysUser
  │
  ├──[SysUserRole]──► SysRole ──[SysRoleMenu]──► SysMenu
  │                                (Menu nào user thấy)
  │
  └──[SysUserPermission]──► SysPermission
                                 │
                          [SysPermissionFunction]──► SysFunction
                                                         │
                                                  [SysFunctionOperation]──► SysOperation
                                                  (Được làm gì trong Function đó)
```

> **Đọc như sau:** User thuộc Role nào → Role đó có Permission nào → Permission đó bao gồm Function nào → Function cho phép Operation nào (xem/thêm/sửa/xóa…).

---

### 3. `SysUserController` — `/api/system/SysUser`

Quản lý tài khoản người dùng trong hệ thống.

| Endpoint | Mô tả |
|----------|-------|
| `GET /` | Danh sách user (có filter) |
| `GET /{Id}` | Chi tiết một user |
| `GET /GetTreeSystem` | Lấy cây tổ chức user |
| `PUT /Save` | Tạo mới hoặc cập nhật user |
| `PUT /ResetPassword` | Đặt lại mật khẩu về mặc định (`Abc@#123`) |
| `PUT /Lock` / `Unlock` | Khóa / mở khóa tài khoản |
| `DELETE /` | Xóa user |
| `PUT /ChangePass` | User tự đổi mật khẩu |
| `PUT /SaveAccount` | User tự cập nhật hồ sơ cá nhân |
| `POST /UploadAvatar` | Upload ảnh đại diện lên Cloudinary |

---

### 4. `SysRoleController` — `/api/system/SysRole`

Quản lý danh sách vai trò (Role). Đây là **nhóm** chứa các quyền.

| Endpoint | Mô tả |
|----------|-------|
| `GET /` | Danh sách role |
| `GET /{Id}` | Chi tiết role |
| `POST /` | Tạo role mới |
| `PUT /` | Cập nhật role |
| `DELETE /{Id}` | Xóa role |

---

### 5. `SysUserRoleController` — `/api/system/SysUserRole`

**Bảng trung gian** nối User ↔ Role. Cho phép gán một user vào nhiều role hoặc gán nhiều user vào một role cùng lúc.

| Endpoint | Mô tả |
|----------|-------|
| `GET /`, `GET /{Id}` | Xem các liên kết user-role |
| `POST /`, `PUT /`, `DELETE /{Id}` | CRUD từng liên kết |
| `POST /SaveByUser` | Gán/cập nhật toàn bộ role cho **một user** |
| `POST /SaveByRole` | Gán/cập nhật toàn bộ user cho **một role** |

---

### 6. `SysPermissionController` — `/api/system/SysPermission`

Quản lý nhóm quyền (Permission). Permission là **tập hợp các Function** được phép dùng.

| Endpoint | Mô tả |
|----------|-------|
| `GET /`, `GET /{Id}` | Xem permission |
| `POST /`, `PUT /`, `DELETE /{Id}` | CRUD permission |

---

### 7. `SysUserPermissionController` — `/api/system/SysUserPermission`

**Bảng trung gian** nối User ↔ Permission. Cho phép gán quyền **trực tiếp** cho user, không cần qua Role.

| Endpoint | Mô tả |
|----------|-------|
| `GET /`, `GET /{Id}` | Xem liên kết user-permission |
| `POST /`, `PUT /`, `DELETE /{Id}` | CRUD từng liên kết |
| `POST /SaveByUser` | Gán/cập nhật toàn bộ permission cho **một user** |
| `POST /SaveByPermission` | Gán/cập nhật toàn bộ user cho **một permission** |

---

### 8. `SysPermissionFunctionController` — `/api/system/SysPermissionFunction`

**Bảng trung gian** nối Permission ↔ Function. Định nghĩa permission đó bao gồm những function nào.

| Endpoint | Mô tả |
|----------|-------|
| `GET /`, `GET /{Id}` | Xem liên kết |
| `POST /`, `PUT /`, `DELETE /{Id}` | CRUD từng liên kết |
| `POST /SaveByFunction` | Cập nhật toàn bộ permission liên quan đến **một function** |
| `POST /SaveByPermission` | Cập nhật toàn bộ function thuộc **một permission** |

---

### 9. `SysFunctionController` — `/api/system/SysFunction`

Quản lý các **chức năng** (màn hình/module) trong hệ thống. Đây là đơn vị để gán quyền.

| Endpoint | Mô tả |
|----------|-------|
| `GET /`, `GET /{Id}` | Xem function |
| `POST /`, `PUT /`, `DELETE /{Id}` | CRUD function |

---

### 10. `SysFunctionOperationController` — `/api/system/SysFunctionOperation`

**Bảng trung gian** nối Function ↔ Operation. Xác định function đó cho phép những thao tác gì.

| Endpoint | Mô tả |
|----------|-------|
| `GET /`, `GET /{Id}` | Xem liên kết |
| `POST /`, `PUT /`, `DELETE /{Id}` | CRUD từng liên kết |
| `POST /SaveByFunction` | Cập nhật toàn bộ operation của **một function** |
| `POST /SaveByOperation` | Cập nhật toàn bộ function dùng **một operation** |

---

### 11. `SysOperationController` — `/api/system/SysOperation`

Quản lý các **thao tác nguyên tử** (Xem, Thêm, Sửa, Xóa, Xuất Excel, …). Đây là mức sâu nhất của phân quyền.

| Endpoint | Mô tả |
|----------|-------|
| `GET /`, `GET /{Id}` | Xem operation |
| `POST /`, `PUT /`, `DELETE /{Id}` | CRUD operation |

---

### 12. `SysMenuController` — `/api/system/SysMenu`

Quản lý cấu trúc menu điều hướng. Menu được hiển thị dựa trên Role của user.

| Endpoint | Mô tả |
|----------|-------|
| `GET /` | Toàn bộ menu (admin) |
| `GET /GetMenuTree` | Menu dạng cây phân cấp |
| `GET /GetMenuByRole` | **Menu theo quyền của user đang đăng nhập** (dùng để render sidebar) |
| `POST /`, `PUT /`, `DELETE /{Id}` | CRUD menu |

---

### 13. `SysRoleMenuController` — `/api/system/SysRoleMenu`

**Bảng trung gian** nối Role ↔ Menu. Quyết định role nào được thấy menu nào.

| Endpoint | Mô tả |
|----------|-------|
| `GET /GetByRole` + `POST /SaveByRole` | Xem và lưu menu theo **một role** |
| `GET /GetByMenu` + `POST /SaveByMenu` | Xem và lưu role theo **một menu** |
| CRUD thông thường | Thao tác từng liên kết |

---

## III. Module Nghiệp vụ Chính

### 14. `AiChatController` — `/api/ai/Chat`

**Controller trung tâm** của sản phẩm. Đặt `[AllowAnonymous]` ở cấp controller vì hỗ trợ cả Guest lẫn User.

**Quản lý Session:**

| Endpoint | Mô tả |
|----------|-------|
| `GET /Session` | Lấy danh sách phiên chat (lọc theo userId hoặc guestKey) |
| `POST /Session` | Tạo phiên mới. Nếu đã đăng nhập thì bỏ qua GuestKey |
| `PUT /Session` | Cập nhật phiên (đổi tên) |
| `DELETE /Session` | Xóa phiên |

**Quản lý Message & AI:**

| Endpoint | Mô tả |
|----------|-------|
| `GET /Message` | Lấy lịch sử tin nhắn trong một phiên |
| `POST /Message/Upload` | **Core API**: nhận file `.py` → validate → upload Supabase → gọi AI FastAPI → sinh tài liệu (PDF/Word/Markdown) → upload tài liệu lên Supabase → trả về 2 message (user + assistant kèm link tải) |

**Luồng sinh tài liệu:**
```
Client upload .py
  → validate (đúng .py, không rỗng, còn quota)
  → upload file nguồn lên Supabase Storage
  → gọi AI FastAPI /generate (truyền source code)
  → AI trả về nội dung documentation
  → chuyển đổi sang định dạng yêu cầu (.md / .docx / .pdf)
  → upload file tài liệu lên Supabase Storage
  → tạo AiChatMessage[user] + AiChatMessage[assistant]
  → ghi token usage (prompt/completion/total)
  → cập nhật tiêu đề Session
  → đẩy thông báo realtime qua SignalR
  → trả kết quả về client
```

---

### 15. `ReportController` — `/api/report/Report`

Quản lý báo cáo tổng hợp với **workflow trạng thái**: Nháp (0) → Đã nộp (1) → Đã duyệt (2) hoặc Hủy (-1).

| Endpoint | Mô tả |
|----------|-------|
| `GET /`, `GET /{Id}` | Xem danh sách / chi tiết báo cáo |
| `POST /`, `PUT /`, `DELETE /{Id}` | Tạo / sửa / xóa báo cáo |
| `GET /Synthesize` | Tổng hợp số liệu tự động từ hệ thống vào báo cáo |
| `PUT /Submit` | **Nộp** báo cáo (Status → 1) |
| `PUT /Cancel` | **Hủy** báo cáo (Status → -1) |
| `PUT /Approve` | **Phê duyệt** báo cáo (Status → 2) |
| `POST /ExportExcel` | Xuất báo cáo ra file Excel |

**Workflow:**
```
Tạo (Nháp) ──► Submit (Đã nộp) ──► Approve (Đã duyệt)
                    │
                    └──► Cancel (Hủy)
```

---

### 16. `DashboardController` — `/api/dashboard`

Chỉ có **một endpoint** duy nhất, trả về toàn bộ dữ liệu thống kê cho màn hình dashboard (số session, file xử lý, token dùng, biểu đồ theo ngày, top user…).

| Endpoint | Mô tả |
|----------|-------|
| `GET /` | Lấy toàn bộ thống kê dashboard |

---

## IV. Nhóm Hỗ trợ & Vận hành

### 17. `NotifycationController` — `/api/system/Notifycation`

Quản lý thông báo realtime (được đẩy qua SignalR sau khi AI sinh tài liệu xong).

| Endpoint | Mô tả |
|----------|-------|
| `GET /` | Lấy danh sách thông báo của user |
| `GET /Count` | Đếm số thông báo chưa đọc (dùng để hiển thị badge) |
| `PUT /IsRead/{Id}` | Đánh dấu đã đọc một thông báo |
| `PUT /IsReadAll/{Id}` | Đánh dấu đã đọc **tất cả** thông báo |
| `DELETE /{Id}` | Xóa thông báo |

---

### 18. `SysParamController` — `/api/system/SysParam`

Cấu hình tham số động của hệ thống (quota upload, giới hạn token AI, kích thước file tối đa…). Thay đổi ở đây không cần deploy lại.

| Endpoint | Mô tả |
|----------|-------|
| `GET /`, `GET /{Id}` | Xem tham số |
| `GET /GetByCode` | **`[AllowAnonymous]`** – Lấy tham số theo mã code (frontend dùng để hiển thị giới hạn cho guest) |
| `POST /`, `PUT /`, `DELETE /{Id}` | CRUD tham số |

---

### 19. `SysMasterDataController` — `/api/system/SysMasterData`

Dữ liệu danh mục/lookup (dropdown options, loại tài liệu, trạng thái…). GET danh sách là `[AllowAnonymous]`.

| Endpoint | Mô tả |
|----------|-------|
| `GET /` | **`[AllowAnonymous]`** – Lấy danh mục (dùng cho dropdown) |
| `GET /GetByCode/{Code}` | Lấy nhóm danh mục theo mã |
| `GET /{Id}` | Chi tiết |
| `POST /`, `PUT /` | Thêm / sửa |
| `DELETE /{Id}`, `DELETE /DeleteMultiple` | Xóa một / nhiều |

---

### 20. `ActionLogController` — `/api/system/ActionLog`

Nhật ký hành động của người dùng. **Chỉ đọc** (không có POST/PUT/DELETE).

| Endpoint | Mô tả |
|----------|-------|
| `GET /` | Xem danh sách action log (filter theo user, thời gian, loại hành động) |
| `GET /ExportExcel` | Xuất action log ra Excel |

---

### 21. `ErrorLogController` — `/api/system/ErrorLog`

Nhật ký lỗi hệ thống. **Chỉ đọc**.

| Endpoint | Mô tả |
|----------|-------|
| `GET /` | Xem danh sách lỗi |

---

## V. Nhóm Portal Công khai

Ba controller phục vụ trang portal cho khách (không cần đăng nhập) với một số endpoint `[AllowAnonymous]`.

### 22. `SysNewController` — `/api/system/SysNew`

| Endpoint | Mô tả |
|----------|-------|
| `GET /` | **`[AllowAnonymous]`** – Danh sách tin tức |
| `GET /{Id}/portal-detail` | **`[AllowAnonymous]`** – Chi tiết bài viết kèm bài liên quan |
| `GET /{Id}` | Chi tiết (admin) |
| `POST /`, `PUT /`, `DELETE /` | CRUD tin tức (admin) |

---

### 23. `SysContactController` — `/api/system/SysContact`

| Endpoint | Mô tả |
|----------|-------|
| `POST /` | **`[AllowAnonymous]`** – Khách gửi form liên hệ |
| `GET /`, `GET /{Id}` | Admin xem danh sách / chi tiết liên hệ |
| `DELETE /{Id}` | Admin xóa liên hệ |

---

### 24. `SysFeedbackController` — `/api/system/SysFeedback`

| Endpoint | Mô tả |
|----------|-------|
| `POST /` | **`[AllowAnonymous]`** – Khách gửi phản hồi |
| `GET /Portal` | **`[AllowAnonymous]`** – Xem danh sách feedback công khai |
| `GET /`, `GET /{Id}` | Admin xem |
| `PUT /`, `DELETE /` | Admin sửa / xóa |

---

## VI. CommonController (Base)

Lớp cha mà **tất cả controller** (trừ `GitHubAuthController`) đều kế thừa. Vai trò duy nhất là cung cấp:
- `_mediator` – để gửi command/query theo pattern CQRS
- `userDto` – thông tin người dùng hiện tại được trích từ JWT token thông qua `MyPrincipal`

---

## VII. Tổng hợp – Bảng quan hệ bảng trung gian

| Bảng trung gian | Nối hai bảng | Controller quản lý |
|----------------|-------------|-------------------|
| `SysUserRole` | User ↔ Role | `SysUserRoleController` |
| `SysUserPermission` | User ↔ Permission | `SysUserPermissionController` |
| `SysRoleMenu` | Role ↔ Menu | `SysRoleMenuController` |
| `SysPermissionFunction` | Permission ↔ Function | `SysPermissionFunctionController` |
| `SysFunctionOperation` | Function ↔ Operation | `SysFunctionOperationController` |

> **Mẹo đọc code:** Mỗi bảng trung gian đều có thêm 2 endpoint đặc biệt dạng `SaveByX` để **ghi đè toàn bộ** một phía liên kết — thay vì thêm từng dòng một, client gửi cả mảng và backend tự diff + sync. Ví dụ: `SaveByUser` trong `SysUserRoleController` nhận `{ userId, roleIds[] }` và cập nhật toàn bộ role của user đó trong một lần gọi.

---

## VIII. Danh sách controller theo nhóm

| Nhóm | Controllers |
|------|------------|
| **Auth** | `AuthController`, `GitHubAuthController` |
| **RBAC Core** | `SysUserController`, `SysRoleController`, `SysUserRoleController` |
| **Permission** | `SysPermissionController`, `SysUserPermissionController`, `SysPermissionFunctionController` |
| **Function & Operation** | `SysFunctionController`, `SysFunctionOperationController`, `SysOperationController` |
| **Menu** | `SysMenuController`, `SysRoleMenuController` |
| **AI – Core Product** | `AiChatController` |
| **Business** | `ReportController`, `DashboardController` |
| **Vận hành** | `NotifycationController`, `SysParamController`, `SysMasterDataController`, `ActionLogController`, `ErrorLogController` |
| **Portal** | `SysNewController`, `SysContactController`, `SysFeedbackController` |
