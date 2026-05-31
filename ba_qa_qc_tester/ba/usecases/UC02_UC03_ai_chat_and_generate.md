# UC-02 & UC-03: Phiên AI Chat & Sinh tài liệu

---

## UC-02.1: Tạo phiên chat mới

| Mục | Nội dung |
|-----|----------|
| **Actor** | Guest / User |
| **Precondition** | Đang ở màn hình /home-chat |
| **Main Flow** | 1. Actor nhấn "New Chat" → 2. POST /api/ai/Chat/Session với GuestKey hoặc JWT → 3. Backend tạo AiChatSession (title = "New Chat") → 4. Frontend hiển thị session mới, sẵn sàng nhận upload |
| **Postcondition** | Bản ghi AiChatSession mới trong database |

---

## UC-02.2: Xem danh sách lịch sử phiên

| Mục | Nội dung |
|-----|----------|
| **Actor** | User |
| **Precondition** | Đã đăng nhập |
| **Main Flow** | 1. Vào /home-chat → 2. GET /api/ai/Chat/Session → 3. Hiển thị danh sách session theo thứ tự mới nhất |
| **Postcondition** | Người dùng thấy toàn bộ lịch sử |

---

## UC-02.3: Xem lại tin nhắn trong một phiên

| Mục | Nội dung |
|-----|----------|
| **Actor** | Guest / User |
| **Main Flow** | 1. Chọn một session từ danh sách → 2. GET /api/ai/Chat/Message?sessionId=… → 3. Hiển thị xen kẽ message user và message assistant |
| **Postcondition** | Toàn bộ lịch sử hội thoại của session được hiển thị |

---

## UC-03.1: Upload file .py và sinh tài liệu

| Mục | Nội dung |
|-----|----------|
| **Actor** | Guest / User |
| **Precondition** | Đang trong một AiChatSession |
| **Main Flow** | 1. Actor chọn file .py từ thiết bị → 2. Chọn định dạng đầu ra (Markdown / Word / PDF) → 3. POST /api/ai/Chat/Message/Upload (FormData: file, sessionId, documentType, guestKey/token) → 4. Backend validate file và quota → 5. Upload file nguồn lên Supabase Storage → 6. Gọi AI FastAPI /generate với source code → 7. AI trả về docstring/documentation → 8. Backend chuyển đổi sang định dạng yêu cầu → 9. Upload file tài liệu lên Supabase → 10. Tạo 2 AiChatMessage (user + assistant) → 11. Trả kết quả về frontend → 12. Frontend hiển thị DocumentCard |
| **Alt Flow A** | File không phải .py → Hiển thị lỗi "Chỉ chấp nhận file .py" |
| **Alt Flow B** | File rỗng → Hiển thị lỗi "File không có nội dung" |
| **Alt Flow C** | Vượt quota upload → HTTP 429 → Hiển thị thông báo "Đã vượt giới hạn sử dụng" |
| **Alt Flow D** | AI service không phản hồi → Hiển thị lỗi "Không thể kết nối AI service" |
| **Postcondition** | 2 bản ghi AiChatMessage; file tài liệu lưu trên Supabase; token usage được ghi nhận |

---

## UC-03.2: Preview tài liệu

| Mục | Nội dung |
|-----|----------|
| **Actor** | Guest / User |
| **Precondition** | Đã có tài liệu sinh thành công trong session |
| **Main Flow** | 1. Actor nhấn "Preview" trên DocumentCard → 2. Ứng dụng mở màn hình preview (PDF viewer / Markdown render / Office embed) → 3. Hiển thị nội dung tài liệu |
| **Postcondition** | Người dùng xem được nội dung tài liệu |

---

## UC-03.3: Tải xuống tài liệu

| Mục | Nội dung |
|-----|----------|
| **Actor** | Guest / User |
| **Main Flow** | 1. Actor nhấn "Download" trên DocumentCard → 2. Tải file từ link Supabase Storage → 3. File được lưu vào thiết bị hoặc mở ứng dụng tương ứng |
| **Postcondition** | File tài liệu (.md / .docx / .pdf) được lưu về thiết bị của người dùng |
