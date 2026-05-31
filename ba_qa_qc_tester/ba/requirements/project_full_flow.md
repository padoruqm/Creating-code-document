# Luồng hoàn chỉnh dự án – Create Code Document System

---

## Bức tranh tổng thể

```
┌──────────────┐   HTTP/HTTPS    ┌──────────────────┐   HTTP     ┌─────────────┐
│   FRONTEND   │ ◄─────────────► │    BACKEND        │ ◄────────► │  AI MODULE  │
│  (Angular)   │   REST API      │  (ASP.NET Core)   │            │  (FastAPI)  │
│  Web Browser │   WebSocket     │   JWT · CQRS      │            │  CodeLlama  │
└──────────────┘   (SignalR)     └────────┬─────────┘            └─────────────┘
                                          │
                              ┌───────────┴───────────┐
                         ┌────┴────┐           ┌──────┴──────┐
                         │  PostgreSQL│         │   Supabase  │
                         │ (dữ liệu) │         │  (file .py  │
                         └──────────┘          │  + tài liệu)│
                                               └─────────────┘
```

**Giải thích đơn giản:**
- **Frontend** = giao diện người dùng trên trình duyệt (Angular)
- **Backend** = trung tâm xử lý, nhận request từ Frontend và điều phối
- **AI Module** = dịch vụ AI (FastAPI) chứa model CodeLlama, chỉ làm một việc: nhận code Python → trả về tài liệu
- **PostgreSQL** = cơ sở dữ liệu lưu thông tin user, session, message, quyền...
- **Supabase Storage** = kho lưu file (file .py nguồn + file tài liệu sinh ra)
- **SignalR** = kênh thông báo realtime (như WebSocket), dùng để báo ngay khi AI xong việc

---

## LUỒNG 1: Đăng nhập / Đăng ký

### Đăng nhập thường

```
User nhập username + password
    │
    │ (Frontend mã hóa password bằng AES-256 trước khi gửi)
    ▼
Backend nhận → giải mã → kiểm tra trong DB
    │
    ├── Sai thông tin → trả lỗi → Frontend hiển thị thông báo
    ├── Tài khoản bị khóa → trả lỗi khóa
    └── Đúng → tạo JWT Token → trả về Frontend
                    │
                    └── Frontend lưu token vào localStorage
                        → Mọi request sau đều kèm token này
                        → Vào màn hình /home-chat
```

> **Token JWT** là gì? Giống như "thẻ thành viên" điện tử. Mỗi lần gọi API, Frontend tự gắn thẻ này vào (qua `InterceptorService`), Backend kiểm tra thẻ để biết ai đang gọi.

### Đăng nhập GitHub SSO

```
User nhấn "Login with GitHub"
    → Frontend redirect sang GitHub
    → User xác nhận trên GitHub
    → GitHub gửi code về Backend (/api/auth/sso/callback)
    → Backend đổi code lấy thông tin user GitHub
    → Tạo/lấy tài khoản → tạo JWT → trả về Frontend
```

### Quên mật khẩu

```
Bước 1: Nhập email → Backend gửi OTP về hòm thư
Bước 2: Nhập OTP (có thời hạn) → Backend xác nhận → cấp reset token
Bước 3: Nhập mật khẩu mới → Backend cập nhật → xong
```

---

## LUỒNG 2: Truy cập với tư cách Khách (Guest)

Người dùng **không cần đăng nhập** vẫn dùng được tính năng upload, nhưng bị giới hạn số lần.

```
Lần đầu vào trang web
    → Frontend tự tạo GuestKey (UUID ngẫu nhiên)
    → Lưu vào sessionStorage (mất khi đóng tab)
    → Gắn GuestKey vào mọi request AI thay cho JWT token
```

> **GuestKey** giống như số vé khách tham quan: tạm thời, mất sau khi đóng cửa sổ trình duyệt.

---

## LUỒNG 3: Tạo phiên chat & Sinh tài liệu (Luồng cốt lõi)

Đây là luồng **quan trọng nhất** của cả hệ thống.

### Bước 1: Tạo phiên mới

```
User nhấn "New Chat"
    → Frontend gọi POST /api/ai/Chat/Session
    → Backend tạo bản ghi AiChatSession { title: "New Chat" }
    → Frontend nhận sessionId, cập nhật URL: /home-chat?sessionId=...
```

### Bước 2: Chọn file và định dạng

```
User chọn file .py từ máy tính
    → Frontend kiểm tra: có phải đuôi .py không?
    → Nếu không phải .py: báo lỗi ngay, không gửi lên server

User chọn định dạng tài liệu muốn nhận:
    → PDF (mặc định) / Word / Markdown
```

### Bước 3: Gửi lên Backend

```
User nhấn "Generate"
    → Frontend gọi POST /api/ai/Chat/Message/Upload
      kèm theo: file .py (multipart) + sessionId + documentType + guestKey/token
    → Nút Generate bị disable, hiện spinner "Đang xử lý..."
```

### Bước 4: Backend xử lý

```
Backend nhận request
    │
    ├─ Kiểm tra quota từ SysParam:
    │   ├── Số lần upload còn không? (Guest giới hạn ít hơn User)
    │   ├── Kích thước file có vượt không?
    │   └── Nếu vượt → trả HTTP 429 + thông tin giới hạn → Frontend hiện banner cảnh báo
    │
    ├─ Upload file .py lên Supabase Storage → lấy link lưu trữ
    │
    ├─ Đọc nội dung file .py → gọi AI Module:
    │   POST http://ai-service/generate
    │   { "code": "<toàn bộ code trong file>" }
    │
    ├─ AI Module xử lý (xem chi tiết bên dưới) → trả về docstring + token counts
    │
    ├─ Backend chuyển đổi docstring sang định dạng người dùng chọn:
    │   ├── Markdown → lưu file .md
    │   ├── Word     → tạo file .docx bằng thư viện
    │   └── PDF      → tạo file .pdf bằng thư viện
    │
    ├─ Upload file tài liệu vừa tạo lên Supabase Storage → lấy link
    │
    ├─ Lưu vào PostgreSQL:
    │   ├── AiChatMessage[user]:      { role:"user",      filePath: link file .py }
    │   └── AiChatMessage[assistant]: { role:"assistant", filePath: link tài liệu,
    │                                   promptTokens, completionTokens, totalTokens }
    │
    ├─ Cập nhật tiêu đề Session (nếu là tin nhắn đầu tiên)
    │
    ├─ Đẩy thông báo qua SignalR → Frontend nhận ngay lập tức
    │
    └─ Trả response về Frontend: { UserMessage, AssistantMessage, SessionTitle }
```

### Bước 5: AI Module xử lý bên trong

```
Backend gửi code Python đến AI FastAPI
    │
    ├─ Predictor (Singleton – load model 1 lần duy nhất khi khởi động)
    │
    ├─ Ghép code vào prompt template:
    │   [INST] Generate a docstring for the following Python code:
    │   ```python
    │   {code}
    │   ```
    │   [/INST]
    │
    ├─ Tokenizer chuyển text → numbers (tensor)
    │
    ├─ CodeLlama model.generate() → sinh ra các token mới
    │   (model đã được fine-tune riêng trên dữ liệu code Python)
    │
    ├─ Tokenizer decode ngược → text docstring
    │
    └─ Trả về: { docstring, prompt_tokens, completion_tokens, total_tokens }
```

### Bước 6: Frontend hiển thị kết quả

```
Frontend nhận response thành công
    → Thêm 2 tin nhắn vào khung chat:
        [User]:     "📄 sample.py" (icon file Python)
        [AI]:       "📋 sample.pdf" (DocumentCard với nút Preview + Download)
    → Cuộn xuống cuối danh sách
    → Cập nhật tiêu đề phiên chat trong sidebar
    → Hiển thị thông báo realtime (từ SignalR) ở góc màn hình
```

### Bước 7: Preview & Download

```
Nhấn Preview:
    ├── PDF:      mở trong iframe ngay trong trang
    ├── Word:     mở qua Microsoft Office Online embed
    └── Markdown: fetch file text → render HTML trong modal

Nhấn Download:
    → Fetch file từ link Supabase
    → Tạo blob → tạo link ảo → click → trình duyệt tải file về máy
```

---

## LUỒNG 4: Thông báo Realtime (SignalR)

```
Sau khi đăng nhập:
    Frontend ──WebSocket──► Backend Hub (hubs/notification)
    Frontend gọi: JoinUserGroup(userId)
    → Backend ghi nhận: kết nối này thuộc về userId này

Sau khi AI sinh tài liệu xong:
    Backend ──► SignalR Hub ──► gửi "ReceiveNotification" đến group userId
    Frontend nhận event ──► badge thông báo tăng ──► hiện toast thông báo

Khi logout:
    Frontend gọi: LeaveUserGroup(userId)
    → Ngắt kết nối WebSocket
```

---

## LUỒNG 5: Hệ thống phân quyền (RBAC)

Mỗi lần User truy cập vào một chức năng nào đó trong hệ thống quản trị:

```
User gửi request (kèm JWT token)
    │
    ▼
Backend đọc token → lấy userId
    │
    ▼
Kiểm tra phân quyền theo chuỗi:
    User → có Role gì?
         → Role đó có Permission gì?
         → Permission đó cho phép Function nào?
         → Function đó cho phép Operation nào? (Xem/Thêm/Sửa/Xóa...)
    │
    ├── Có quyền → cho phép thực hiện
    └── Không có quyền → trả 403 → Frontend hiện thông báo "Không có quyền"

Menu hiển thị theo quyền:
    GET /api/system/SysMenu/GetMenuByRole
    → Chỉ trả về những menu mà Role của user được phép thấy
    → Sidebar tự động ẩn/hiện đúng menu
```

---

## LUỒNG 6: Báo cáo (Report Workflow)

```
Người dùng tạo báo cáo
    │ (Status = 0: Nháp)
    ▼
Chỉnh sửa, thêm dữ liệu chi tiết
    │
    ▼ Nhấn "Nộp"
    │ (Status = 1: Đã nộp) → không sửa được nữa
    ▼
Admin xem danh sách báo cáo "Đã nộp"
    │
    ├── Nhấn "Duyệt" → Status = 2: Đã duyệt
    └── Nhấn "Hủy"   → Status = -1: Hủy

Xuất Excel:
    → POST /api/report/Report/ExportExcel
    → Nhận file .xlsx tải về
```

---

## LUỒNG 7: Quản trị Admin

```
Admin đăng nhập với tài khoản Admin
    │
    ├── Quản lý User:
    │   → Tạo/sửa/khóa tài khoản
    │   → Reset mật khẩu về mặc định (Abc@#123)
    │
    ├── Phân quyền:
    │   → Tạo Role → gán Permission → gán Function → gán Operation
    │   → Gán Role cho User → User tự động có quyền theo Role
    │
    ├── Cấu hình hệ thống (SysParam):
    │   → Giới hạn upload Guest: X lần/ngày
    │   → Giới hạn upload User: Y lần/ngày
    │   → Kích thước file tối đa: Z MB
    │   → Giới hạn token AI: ...
    │   (Thay đổi có hiệu lực ngay, không cần deploy lại)
    │
    └── Xem log:
        → Action Log: ai làm gì, lúc nào
        → Error Log:  lỗi gì xảy ra, ở đâu
```

---

## Tóm tắt 1 trang – Luồng chính

```
┌─────────────────────────────────────────────────────────────────┐
│                    NGƯỜI DÙNG                                   │
│  1. Vào web → tạo phiên chat (hoặc dùng Guest)                 │
│  2. Chọn file .py + chọn định dạng (PDF/Word/Markdown)         │
│  3. Nhấn Generate → chờ...                                      │
│  4. Thấy DocumentCard với file tài liệu                         │
│  5. Preview ngay trong trang HOẶC Download về máy              │
└────────────────────────────┬────────────────────────────────────┘
                             │
                   ┌─────────▼──────────┐
                   │ BACKEND kiểm tra:  │
                   │ ✓ Đúng .py?        │
                   │ ✓ Còn quota?       │
                   │ ✓ File hợp lệ?     │
                   └─────────┬──────────┘
                             │ Tất cả OK
              ┌──────────────┼──────────────┐
              ▼              ▼              ▼
       Upload .py      Gọi AI Module    Lưu DB
       Supabase        /generate        (session,
                           │            message)
                           ▼
                   CodeLlama sinh
                   docstring
                           │
              ┌────────────┘
              ▼
       Chuyển sang PDF/Word/MD
       Upload tài liệu → Supabase
              │
              ▼
       Trả kết quả + Push SignalR
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ FRONTEND hiển thị: File tài liệu + thông báo realtime          │
└─────────────────────────────────────────────────────────────────┘
```

---

## Bảng nhanh – Ai làm gì?

| Thành phần | Nhiệm vụ | Ví dụ |
|------------|---------|-------|
| **Frontend** | Giao diện, gửi/nhận dữ liệu, mã hóa mật khẩu, quản lý GuestKey | Màn hình chat, nút Generate, modal Preview |
| **Interceptor** | Tự gắn JWT vào mọi request, bắt lỗi 401/403 | Không cần tự thêm token khi gọi API |
| **Backend** | Điều phối toàn bộ: validate, gọi AI, chuyển định dạng, lưu DB, push notify | Kiểm tra quota, tạo file PDF |
| **AI Module** | Nhận code Python → sinh docstring bằng CodeLlama | Tạo nội dung documentation |
| **SignalR** | Thông báo realtime khi AI xong | Toast thông báo góc màn hình |
| **Supabase** | Lưu file (nguồn + tài liệu), cấp link tải xuống | Link download file PDF |
| **PostgreSQL** | Lưu tất cả dữ liệu cấu trúc | User, Session, Message, Role, Permission |
| **SysParam** | Cấu hình động (quota, giới hạn) | Upload guest tối đa 3 lần/ngày |

---

## Các lỗi thường gặp cần test

| Tình huống | Backend trả | Frontend hiển thị |
|------------|------------|------------------|
| File không phải .py | 400 | "Chỉ hỗ trợ file .py" |
| File rỗng | 400 | "File không có nội dung" |
| Vượt quota upload | 429 + LimitData | Banner giới hạn + thông tin còn bao nhiêu lần |
| AI service tắt | 503 | "Không thể kết nối AI" |
| Token hết hạn | 401 | Xóa token, redirect login |
| Không có quyền | 403 | "Không có quyền truy cập" |
| Mạng mất kết nối | Network error | Spinner mãi không tắt / toast lỗi |
