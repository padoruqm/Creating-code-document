# Luồng hoạt động AI Module & Mối liên hệ với Backend + Frontend

> **Stack:** FastAPI (AI) ↔ ASP.NET Core (Backend) ↔ Angular (Frontend Web)

---

## I. Tổng quan kiến trúc 3 tầng

```
┌─────────────────────────────────────────────────────────────────┐
│                      FRONTEND (Angular)                         │
│  HomeChatComponent → AiChatMessageService → HTTP multipart      │
│  SignalRService ← lắng nghe ReceiveNotification                 │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP POST /api/ai/Chat/Message/Upload
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                   BACKEND (ASP.NET Core)                        │
│  AiChatController → validate → Supabase upload                  │
│                   → gọi AI FastAPI                              │
│                   → chuyển định dạng → Supabase upload doc      │
│                   → lưu DB → SignalR push                       │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP POST /generate
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                   AI MODULE (FastAPI)                           │
│  api.py → Predictor → CodeLlama fine-tuned → docstring          │
│  trả về: { docstring, prompt_tokens, completion_tokens,         │
│            total_tokens }                                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## II. Chi tiết AI Module (FastAPI)

### Cấu trúc thư mục

```
ai_module/
├── config/settings.py       ← Tất cả cấu hình đọc từ .env
├── models/base_model.py     ← Load CodeLlama + LoRA adapter
├── data/
│   ├── dataset.py           ← Chuẩn bị dataset HuggingFace để train
│   └── feature_loader.py    ← Đọc dữ liệu huấn luyện từ PostgreSQL
├── training/
│   ├── train.py             ← Fine-tune model bằng SFTTrainer
│   ├── evaluate.py          ← Đánh giá BLEU / ROUGE-L / Exact-match
│   └── tune_params.py       ← Tối ưu siêu tham số
├── serving/
│   ├── api.py               ← FastAPI endpoints (phục vụ backend)
│   └── predict.py           ← Predictor – load model và sinh text
└── mlflow_utils/tracker.py  ← Ghi log experiment vào MLflow
```

---

### 1. Model sử dụng – CodeLlama + QLoRA

**Model gốc:** `CodeLlama-7b-Instruct-hf` (Meta, 7 tỷ tham số, chuyên về code)

**Kỹ thuật fine-tune:** QLoRA (Quantized LoRA)
- Load model ở **chế độ 4-bit** để tiết kiệm VRAM
- Gắn **LoRA adapter** vào 4 lớp chú ý: `q_proj, v_proj, k_proj, o_proj`
- Chỉ train ~1% tổng tham số → nhanh hơn, ít tốn GPU hơn

```
CodeLlama-7b (frozen, 4-bit)
       +
LoRA adapter (r=16, alpha=32) ← chỉ phần này được cập nhật khi train
```

---

### 2. Prompt Template

Khi sinh tài liệu, model nhận prompt theo format Instruct:

```
[INST] Generate a docstring for the following Python code:

```python
{source_code_của_user}
```
[/INST]
```

Model sẽ điền phần sau `[/INST]` — đó chính là docstring/documentation được sinh ra.

---

### 3. Quá trình Training (offline, không trong luồng real-time)

```
PostgreSQL (bảng AiDatasetItem)
    │ feature_loader.py đọc dữ liệu (prompt=code, completion=docstring)
    ▼
dataset.py: áp dụng PROMPT_TEMPLATE → HuggingFace Dataset
    │
    ▼
train.py:
  1. Load base model CodeLlama (4-bit)
  2. Gắn LoRA adapter
  3. SFTTrainer chạy fine-tune (3 epochs, lr=2e-4)
  4. EarlyStoppingCallback (patience=3) dừng sớm nếu không cải thiện
  5. Lưu checkpoint tốt nhất → FINETUNED_MODEL_DIR
  6. Merge LoRA vào base model → sẵn sàng serving
  7. MLflow ghi log toàn bộ params, metrics, artifacts
  8. Gửi thông báo về backend: POST /api/ai-training/notify
```

**Metrics đánh giá model:**

| Metric | Ý nghĩa | Cách tính |
|--------|---------|-----------|
| **BLEU** | Độ trùng n-gram với docstring chuẩn | So sánh từng cụm từ |
| **ROUGE-L** | Độ dài chuỗi con chung dài nhất | LCS với docstring chuẩn |
| **Exact Match** | % docstring sinh ra giống hệt chuẩn | So sánh sau khi trim/lower |

---

### 4. Serving – FastAPI Endpoints

| Endpoint | Method | Mô tả |
|----------|--------|-------|
| `/generate` | POST | Sinh docstring cho **1 đoạn code** |
| `/generate/batch` | POST | Sinh cho **nhiều đoạn** (tối đa 20) |
| `/health` | GET | Kiểm tra model đã load chưa |
| `/model/info` | GET | Thông tin checkpoint đang dùng |

**Request `/generate`:**
```json
{
  "code": "def add(a, b):\n    return a + b",
  "max_new_tokens": 256,
  "temperature": 0.2
}
```

**Response `/generate`:**
```json
{
  "docstring": "Adds two numbers and returns the result.\n\nArgs:\n    a: First number\n    b: Second number\nReturns:\n    Sum of a and b",
  "model": "codellama/CodeLlama-7b-Instruct-hf",
  "prompt_tokens": 48,
  "completion_tokens": 35,
  "total_tokens": 83
}
```

---

### 5. Predictor – Cơ chế Singleton

`Predictor` dùng pattern Singleton: load model **một lần duy nhất** khi FastAPI khởi động, tái sử dụng cho mọi request.

```
FastAPI startup
  → Predictor.__new__() tạo instance duy nhất
  → _load(): đọc checkpoint từ FINETUNED_MODEL_DIR
  → model.eval() (tắt dropout, chế độ inference)
  → sẵn sàng xử lý request

Mỗi request /generate:
  → predictor.generate(code, max_new_tokens, temperature)
  → tokenizer(prompt) → tensor
  → model.generate() → generated_ids
  → decode → docstring text + token counts
```

---

## III. Backend xử lý như thế nào sau khi nhận từ AI

Khi `AiChatController.UploadAndGenerate` nhận file `.py` từ Frontend:

```
1. Validate file: đúng .py, không rỗng
2. Kiểm tra quota từ SysParam (upload limit, token limit, file size)
   → Nếu vượt: trả 429 + AiChatLimitDataEntity
3. Upload file .py nguồn → Supabase Storage
   → Nhận được sourceFileUrl
4. Đọc nội dung file → gọi AI FastAPI:
   POST http://ai-service:8000/generate
   { "code": "<nội dung file>" }
5. Nhận response: { docstring, prompt_tokens, completion_tokens, total_tokens }
6. Chuyển đổi docstring sang định dạng người dùng chọn:
   - documentType=0 (Markdown): lưu file .md
   - documentType=1 (Word):    dùng thư viện tạo .docx
   - documentType=2 (PDF):     dùng thư viện tạo .pdf
7. Upload file tài liệu đã chuyển → Supabase Storage
   → Nhận được documentFileUrl
8. Tạo 2 bản ghi AiChatMessage trong DB:
   - Role="user":      FileName=tên file nguồn, FilePath=sourceFileUrl
   - Role="assistant": FileName=tên file tài liệu, FilePath=documentFileUrl,
                       PromptTokens, CompletionTokens, TotalTokens
9. Cập nhật tiêu đề Session (nếu là tin nhắn đầu tiên)
10. Đẩy thông báo realtime qua SignalR → Frontend
11. Trả response: { UserMessage, AssistantMessage, SessionTitle }
```

---

## IV. SignalR – Thông báo realtime

### Backend side

**`NotificationHub.cs`** – Hub WebSocket:
- `JoinUserGroup(userId)`: Client đăng ký nhận thông báo của chính mình
- `LeaveUserGroup(userId)`: Rời group khi logout

**`SignalRNotificationPusher.cs`** – Service gửi thông báo:
```csharp
// Gửi đến đúng userId sau khi AI xong:
_hub.Clients.Group(userId.ToString()).SendAsync("ReceiveNotification", payload);
```

### Frontend side

**`SignalRService.ts`** – Kết nối và lắng nghe:

```
Sau khi đăng nhập thành công:
  1. signalRService.connect(userId)
  2. Kết nối WebSocket → wss://server/hubs/notification
  3. Invoke "JoinUserGroup" với userId
  4. Lắng nghe event "ReceiveNotification"
     → notifState.addIncoming(payload) → badge số thông báo tăng lên

Khi mất kết nối: tự reconnect sau 0 → 2s → 5s → 10s → 30s
Khi logout: signalRService.disconnect()
```

---

## V. Frontend – Các thành phần chính

### `InterceptorService` – Bảo vệ toàn bộ HTTP request

Tự động gắn JWT vào mọi request:
```
Request → Interceptor
  → Đọc token từ localStorage
  → Clone request + thêm header: Authorization: Bearer <token>
  → Nếu response 401/403: xóa token, redirect về /home-chat
  → Nếu đang xử lý: hiển thị spinner
```

### `EncryptDecryptService` – Mã hóa mật khẩu

Trước khi gửi mật khẩu lên backend, frontend mã hóa bằng AES-256-CBC:
```
user nhập password
  → encryptUsingAES256(password)
  → chuỗi encrypted
  → gửi lên POST /api/auth/Login
```

Backend nhận chuỗi đã mã hóa, tự giải mã lại trước khi so sánh hash.

### `AiChatSessionService` – Quản lý GuestKey

```
Người dùng chưa đăng nhập:
  → GetOrCreateGuestKey()
  → Kiểm tra sessionStorage['AiChatGuestKey']
  → Nếu chưa có: tạo UUID mới, lưu vào sessionStorage
  → GuestKey tồn tại trong tab hiện tại, mất khi đóng tab
```

### `HomeChatComponent` – Màn hình chính

```
OnInit:
  → Đọc sessionId từ URL query params
  → Nếu có: LoadMessages() → hiển thị lịch sử

Chọn file:
  → OnFileSelected(): validate .py, lưu vào selectedFile

Nhấn Generate:
  → GenerateDocument()
  → isSending = true (disable nút, show spinner)
  → messageService.SendFileMessage(sessionId, file, documentType, guestKey)
  → Nhận response:
      - Thêm userMsg + assistantMsg vào messages[]
      - ScrollToBottom()
      - Emit titleUpdated$ nếu có SessionTitle mới
      - Nếu lỗi 429: ApplyLimitNotice() → hiển thị banner quota

Preview tài liệu:
  - PDF: mở trong iframe <embed>
  - Word: mở qua Office Online embed URL
  - Markdown: fetch text → render HTML

Download tài liệu:
  → fetch(msg.FilePath) → Blob → tạo <a> tag → click → download
```

---

## VI. Bảng tổng hợp luồng dữ liệu

| Bước | Từ | Đến | Dữ liệu |
|------|----|-----|---------|
| 1 | User | Frontend | Chọn file .py + document type |
| 2 | Frontend | Backend | `POST /api/ai/Chat/Message/Upload` (multipart) |
| 3 | Backend | Supabase | Upload file .py nguồn |
| 4 | Backend | AI FastAPI | `POST /generate` { code: nội dung file } |
| 5 | AI FastAPI | Backend | { docstring, prompt_tokens, completion_tokens, total_tokens } |
| 6 | Backend | Converter | docstring → .md / .docx / .pdf |
| 7 | Backend | Supabase | Upload file tài liệu đã chuyển đổi |
| 8 | Backend | PostgreSQL | Lưu 2 AiChatMessage + cập nhật Session |
| 9 | Backend | Frontend | Response: { UserMessage, AssistantMessage, SessionTitle } |
| 10 | Backend | SignalR Hub | Push "ReceiveNotification" đến userId |
| 11 | SignalR Hub | Frontend | Event "ReceiveNotification" → badge thông báo |
| 12 | User | Frontend | Nhấn Preview/Download → lấy file từ Supabase URL |
