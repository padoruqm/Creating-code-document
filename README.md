# Code Documentation Generator

Hệ thống sinh tài liệu mã nguồn bằng AI. Người dùng tải file Python (`.py`) lên, backend lưu lịch sử theo phiên chat, gọi AI module để sinh nội dung tài liệu, sau đó xuất kết quả dạng Markdown, Word hoặc PDF và trả lại link tải/xem trước.

Repository này gồm 4 phần chính:

- `api/`: Backend ASP.NET Core 8.
- `fe-web/`: Web admin/client bằng Angular 17.
- `fe-app/`: App mobile/web bằng Expo React Native.
- `ai_module/`: FastAPI service phục vụ model CodeLlama fine-tuned.

## Kiến Trúc

```text
fe-web (Angular)        \
                         ->  api (ASP.NET Core 8)  -> PostgreSQL / Supabase
fe-app (Expo RN)        /             |
                                      |-> Supabase Storage / Cloudinary
                                      |-> GitHub OAuth / SMTP
                                      |-> ai_module (FastAPI + CodeLlama)
```

Luồng sinh tài liệu chính:

```text
User chọn file .py
  -> POST /api/ai/Chat/Message/Upload
  -> API upload source lên Supabase Storage
  -> API đọc code và gọi ai_module POST /generate
  -> API sinh file Markdown/Word/PDF
  -> API upload tài liệu lên Supabase Storage
  -> Web/App hiển thị message assistant và link tài liệu
```

## Công Nghệ

### Backend `api/`

- .NET 8, ASP.NET Core Web API
- Entity Framework Core 8 + Npgsql/PostgreSQL
- MediatR, CQRS handler theo module
- AutoMapper, FluentValidation, Scrutor
- JWT authentication + custom authentication filter
- SignalR notification hub: `/hubs/notification`
- Swagger/OpenAPI
- Cloudinary cho avatar/user media
- Supabase Storage cho file source/tài liệu
- OpenXML, iText7, HtmlAgilityPack, EPPlus cho tài liệu và báo cáo

Các project trong solution:

```text
api/
  Cdg.API          Controllers, Middleware, Program.cs, SignalR hub
  Cdg.Application  CQRS handlers, services, validators, document generator
  Cdg.Core         Base classes, JWT/AES helpers, shared utilities
  Cdg.Domain       Entity models, EF Core DbContext
  Cdg.Dto          Request/response DTOs
  Cdg.Repository   Repository layer
```

### Web `fe-web/`

- Angular 17
- TypeScript 5.4
- Metronic theme, Bootstrap 5
- Angular Material, PrimeNG, ng-zorro-antd
- CKEditor/Quill rich text
- ApexCharts, Chart.js
- SignalR client

### App `fe-app/`

- Expo SDK 54
- React 19, React Native 0.81
- Expo Router
- React Native Paper
- Zustand store
- AsyncStorage
- Expo Document Picker, File System, Sharing, WebBrowser

### AI Module `ai_module/`

- Python 3.11
- FastAPI + Uvicorn
- CodeLlama-7b-Instruct fine-tune bằng LoRA/QLoRA
- Transformers, PEFT, TRL, Accelerate, bitsandbytes
- MLflow tracking
- Optuna hyperparameter search
- PostgreSQL/Supabase làm nguồn dữ liệu training

## Tính Năng Chính

- Chat sinh tài liệu từ file Python.
- Hỗ trợ guest mode và tài khoản đăng nhập.
- Đăng ký, đăng nhập, quên mật khẩu bằng OTP email.
- GitHub OAuth/SSO cho web và app.
- Lưu phiên chat, message, file source và file tài liệu.
- Xuất tài liệu Markdown, Word, PDF.
- Dashboard thống kê.
- Quản trị hệ thống: user, role, permission, function, menu, operation, master data, notification.
- Portal công khai: trang chủ, tin tức, liên hệ, phản hồi, điều khoản, chính sách.
- Quản lý báo cáo/tổng hợp và export Excel.
- SignalR thông báo thời gian thực.

## Yêu Cầu Môi Trường

- .NET SDK 8.0+
- Node.js 18+ cho `fe-web`, Node.js 20+ khuyến nghị cho `fe-app`
- npm
- Python 3.11 cho `ai_module`
- PostgreSQL/Supabase
- Docker Desktop nếu chạy bằng `docker-compose`
- GPU có VRAM đủ lớn nếu chạy model CodeLlama thực tế. Nếu chưa có checkpoint/model, AI module có thể trả lỗi model chưa sẵn sàng.

## Cấu Hình Môi Trường

Copy file mẫu:

```bash
cp .env.example .env
cp ai_module/.env.example ai_module/.env
```

Các biến quan trọng trong `.env`:

| Biến | Mục đích |
|---|---|
| `CONNECTION_STRING` | Connection string PostgreSQL cho .NET API |
| `AI_DB_URL` | PostgreSQL URL cho AI module/training |
| `ENCRYP_KEY`, `ENCRYP_IVKEY` | Khóa AES, phải khớp với frontend |
| `ENCRYP_TOKENKEY`, `ENCRYP_ISSUER`, `ENCRYP_AUDIENCE` | JWT |
| `GEMINI_API_KEY`, `ANTHROPIC_API_KEY` | Sinh tiêu đề chat/tác vụ LLM phụ trợ |
| `SUPABASE_URL`, `SUPABASE_KEY`, `SUPABASE_SERVICE_KEY`, `SUPABASE_BUCKET` | Supabase Storage |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary avatar/media |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | GitHub OAuth |
| `GITHUB_WEB_FRONTEND_URL` | Callback frontend web, thường là `http://localhost:4200` |
| `GITHUB_APP_FRONTEND_URL` | Deep link app, ví dụ `myapp://auth/sso-callback` |
| `SMTP_*` | Gửi OTP/quên mật khẩu |
| `BASE_MODEL_ID`, `FINETUNED_MODEL_DIR`, `MAX_NEW_TOKENS`, `TEMPERATURE` | AI module |

Không commit `.env`, key thật, file checkpoint hoặc dữ liệu nhạy cảm.

## Chạy Bằng Docker Compose

Docker Compose hiện build 2 service: `api` và `ai_module`.

```bash
docker compose up --build
```

Port mặc định:

- API: `http://localhost:8080`
- AI module: `http://localhost:8000`

Trong Docker, API gọi AI module qua:

```text
AiModule__BaseUrl=http://ai_module:8000
```

Frontend web/app vẫn chạy riêng bằng npm nếu cần phát triển giao diện.

## Chạy Từng Thành Phần

### 1. Backend API

```bash
cd api
dotnet restore
dotnet build Cdg.sln
dotnet run --project Cdg.API
```

Swagger:

```text
https://localhost:7238/swagger
```

Tùy cấu hình launch profile, API có thể chạy ở port khác. Nếu chạy Docker, dùng `http://localhost:8080`.

API cần các cấu hình tương ứng trong `api/Cdg.API/appsettings.json`, user secrets, biến môi trường hoặc `.env` khi chạy Docker:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=...;Database=...;Username=...;Password=..."
  },
  "Encryp": {
    "Key": "32 ký tự",
    "IVKey": "16 ký tự",
    "TokenKey": "JWT secret",
    "Issuer": "issuer",
    "Audience": "audience"
  },
  "AiModule": {
    "BaseUrl": "http://localhost:8000"
  }
}
```

### 2. AI Module

```bash
cd ai_module
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m serving.api
```

Endpoints chính:

- `GET /health`
- `GET /model/info`
- `POST /generate`
- `POST /generate/batch`

Ví dụ:

```bash
curl http://localhost:8000/health
```

Training/evaluate/tuning nằm trong `ai_module/training/`. Xem thêm `ai_module/HUONG_DAN.txt` để biết chi tiết pipeline train model.

### 3. Web Angular

```bash
cd fe-web
npm install
npm start
```

Web chạy tại:

```text
http://localhost:4200
```

Cấu hình API URL trong:

```text
fe-web/src/assets/configuration.json
```

Ví dụ:

```json
{
  "ApiUrl": "https://localhost:7238/"
}
```

Nếu backend chạy Docker:

```json
{
  "ApiUrl": "http://localhost:8080/"
}
```

### 4. Expo App

```bash
cd fe-app
npm install
npm start
```

Các lệnh thường dùng:

```bash
npm run android
npm run ios
npm run web
npm run lint
```

Cấu hình API hiện nằm trong:

```text
fe-app/constants/config.ts
```

File này có hỗ trợ đọc `EXPO_PUBLIC_API_URL`, nhưng hiện `API_BASE_URL` đang hard-code về IP LAN:

```ts
API_BASE_URL: 'http://192.168.1.141:5000'
```

Khi đổi môi trường, cần cập nhật giá trị này hoặc bật lại dòng dùng biến môi trường:

```ts
API_BASE_URL: envApiUrl || defaultApiUrl
```

Gợi ý URL:

- Android emulator: `http://10.0.2.2:8080` hoặc `https://10.0.2.2:7238`
- iOS simulator/web: `http://localhost:8080` hoặc `https://localhost:7238`
- Thiết bị thật: dùng IP LAN của máy chạy backend.

## GitHub OAuth

Tạo OAuth App tại GitHub Developer Settings.

Callback backend:

```text
https://localhost:7238/api/auth/sso/callback
```

Hoặc khi chạy Docker/local HTTP:

```text
http://localhost:8080/api/auth/sso/callback
```

Frontend redirect:

- Web: `GITHUB_WEB_FRONTEND_URL=http://localhost:4200`
- App: `GITHUB_APP_FRONTEND_URL=myapp://auth/sso-callback`

API sẽ redirect theo `platform` trong state SSO.

## Cấu Trúc Thư Mục

```text
.
  api/                 ASP.NET Core backend
  ai_module/           FastAPI + model training/serving
  fe-web/              Angular frontend
  fe-app/              Expo React Native app
  data/                Dữ liệu phục vụ ML/pipeline
  docs/                Báo cáo/tài liệu dự án
  file_command_CSDL/   SQL/script khởi tạo hoặc thao tác CSDL
  qa_ba/               Test scenario, QA/BA artifacts
  docker-compose.yml   Compose cho API + AI module
  .env.example         Mẫu biến môi trường cấp repo
```

## Kiểm Tra Nhanh

Backend:

```bash
cd api
dotnet build Cdg.sln
```

Web:

```bash
cd fe-web
npm run build
```

App:

```bash
cd fe-app
npm run lint
```

AI module:

```bash
cd ai_module
python -m serving.api
```

## Ghi Chú Vận Hành

- API timeout gọi AI module là 10 phút
- `AiModule:BaseUrl` để trống sẽ làm API trả response stub thay vì gọi model thật.
- Supabase Storage cần bucket đúng với `SUPABASE_BUCKET`.
- Cloudinary hiện được dùng cho upload avatar.
- Web/App phải dùng cùng AES key/IV với backend để đăng nhập/đăng ký hoạt động đúng.
- Với app trên thiết bị thật, `localhost` là chính thiết bị, không phải máy dev. Cần dùng IP LAN hoặc domain backend.
