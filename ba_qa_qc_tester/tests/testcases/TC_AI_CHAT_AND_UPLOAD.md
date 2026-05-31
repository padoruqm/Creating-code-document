# Test Cases – TC-CHAT & TC-UPLOAD: AI Chat & Sinh tài liệu
**Module:** AI Chat Session + Upload & Generate  
**Platform:** Web (Angular) + Mobile (React Native)  

---

# PHẦN A: Quản lý phiên Chat

## TC-CHAT-001: Tạo phiên chat mới (User đã đăng nhập)

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-CHAT-001 |
| **Liên quan FR** | FR-02.1 |
| **Mức độ** | High |
| **Precondition** | Đã đăng nhập, đang ở /home-chat |
| **Các bước** | 1. Nhấn "New Chat" (hoặc dấu +) |
| **Kết quả mong đợi** | Phiên mới được tạo với title "New Chat"; xuất hiện trong danh sách session; khung chat trống sẵn sàng |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-CHAT-002: Tạo phiên chat (Guest – chưa đăng nhập)

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-CHAT-002 |
| **Liên quan FR** | FR-02.1, FR-01.7 |
| **Mức độ** | High |
| **Precondition** | Chưa đăng nhập; GuestKey được sinh sẵn |
| **Các bước** | 1. Truy cập /home-chat → 2. Nhấn "New Chat" |
| **Kết quả mong đợi** | Phiên được tạo gắn với GuestKey; chức năng upload file hoạt động bình thường |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-CHAT-003: Xem danh sách lịch sử phiên

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-CHAT-003 |
| **Liên quan FR** | FR-02.3 |
| **Mức độ** | High |
| **Precondition** | Đã đăng nhập; có ít nhất 2 phiên đã tạo |
| **Các bước** | 1. Vào /home-chat |
| **Kết quả mong đợi** | Danh sách session hiển thị đúng thứ tự mới nhất; tiêu đề session hiển thị (hoặc "New Chat" nếu chưa upload) |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-CHAT-004: Chuyển đổi giữa các phiên

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-CHAT-004 |
| **Liên quan FR** | FR-02.4 |
| **Mức độ** | High |
| **Precondition** | Có ít nhất 2 phiên với nội dung khác nhau |
| **Các bước** | 1. Click vào session A → 2. Xem messages → 3. Click sang session B |
| **Kết quả mong đợi** | Nội dung messages hiển thị đúng theo từng session; không bị lẫn lộn |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-CHAT-005: Tiêu đề session tự động cập nhật sau upload đầu tiên

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-CHAT-005 |
| **Liên quan FR** | FR-02.2 |
| **Mức độ** | Medium |
| **Precondition** | Phiên mới tạo, title = "New Chat" |
| **Các bước** | 1. Upload file .py đầu tiên vào phiên → 2. Chờ kết quả → 3. Xem lại danh sách session |
| **Kết quả mong đợi** | Tiêu đề phiên được cập nhật tự động (không còn là "New Chat") |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

# PHẦN B: Upload file & Sinh tài liệu

## TC-UPLOAD-001: Upload file .py hợp lệ – Markdown output (User)

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-UPLOAD-001 |
| **Liên quan FR** | FR-03.1, FR-03.4, FR-03.5 |
| **Mức độ** | High |
| **Precondition** | Đã đăng nhập; đang trong một phiên chat; còn trong quota |
| **Test Data** | File: `sample_functions.py` (chứa 2-3 function Python có logic rõ ràng) |
| **Các bước** | 1. Chọn file `sample_functions.py` → 2. Chọn định dạng "Markdown" → 3. Nhấn "Upload / Send" |
| **Kết quả mong đợi** | - Message user hiển thị tên file nguồn · - Message assistant hiển thị DocumentCard với tài liệu Markdown · - Có nút Preview và Download · - Tiêu đề session được cập nhật |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |
| **Ghi chú** | Kiểm tra cả web lẫn mobile |

---

## TC-UPLOAD-002: Upload file .py hợp lệ – Word output

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-UPLOAD-002 |
| **Liên quan FR** | FR-03.4 |
| **Mức độ** | High |
| **Test Data** | File .py hợp lệ; chọn format "Word" |
| **Các bước** | Tương tự TC-UPLOAD-001, chọn định dạng Word |
| **Kết quả mong đợi** | File tài liệu .docx được sinh và có thể tải xuống |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-UPLOAD-003: Upload file .py hợp lệ – PDF output

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-UPLOAD-003 |
| **Liên quan FR** | FR-03.4 |
| **Mức độ** | High |
| **Test Data** | File .py hợp lệ; chọn format "PDF" |
| **Các bước** | Tương tự TC-UPLOAD-001, chọn định dạng PDF |
| **Kết quả mong đợi** | File tài liệu .pdf được sinh và có thể tải xuống |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-UPLOAD-004: Upload file .py hợp lệ (Guest)

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-UPLOAD-004 |
| **Liên quan FR** | FR-03.1 |
| **Mức độ** | High |
| **Precondition** | Chưa đăng nhập; đang dùng GuestKey |
| **Các bước** | Upload file .py trong phiên guest |
| **Kết quả mong đợi** | Tài liệu được sinh thành công trong giới hạn quota khách |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-UPLOAD-005: Upload file sai định dạng (không phải .py)

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-UPLOAD-005 |
| **Liên quan FR** | FR-03.2 |
| **Mức độ** | High |
| **Test Data** | File: `document.txt` hoặc `image.png` hoặc `script.js` |
| **Các bước** | 1. Chọn file không phải .py → 2. Nhấn Upload |
| **Kết quả mong đợi** | Không chấp nhận file |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-UPLOAD-006: Upload file .py rỗng (không có code)

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-UPLOAD-006 |
| **Liên quan FR** | FR-03.2 |
| **Mức độ** | High |
| **Test Data** | File: `empty.py` (0 byte hoặc chỉ có comment) |
| **Các bước** | 1. Chọn file rỗng → 2. Nhấn Upload |
| **Kết quả mong đợi** | Hiển thị lỗi 'File không hợp lệ'|
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-UPLOAD-007: Vượt quota upload (rate limit)

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-UPLOAD-007 |
| **Liên quan FR** | FR-03.3, FR-03.10 |
| **Mức độ** | High |
| **Precondition** | Đã upload đến giới hạn quota cấu hình trong SysParam |
| **Các bước** | 1. Upload thêm một file khi đã hết quota |
| **Kết quả mong đợi** | HTTP 429; hiển thị thông báo vượt giới hạn; hướng dẫn rõ ràng (đăng nhập/nâng quyền) |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-UPLOAD-008: Preview tài liệu Markdown

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-UPLOAD-008 |
| **Liên quan FR** | FR-03.8 |
| **Mức độ** | High |
| **Precondition** | Đã có tài liệu Markdown sinh thành công |
| **Các bước** | 1. Nhấn "Preview" trên DocumentCard |
| **Kết quả mong đợi** | Nội dung Markdown được render đúng trong modal/màn hình preview |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-UPLOAD-009: Preview tài liệu PDF

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-UPLOAD-009 |
| **Liên quan FR** | FR-03.8 |
| **Mức độ** | Medium |
| **Precondition** | Đã có tài liệu PDF sinh thành công |
| **Các bước** | 1. Nhấn "Preview" trên DocumentCard PDF |
| **Kết quả mong đợi** | PDF viewer mở và hiển thị nội dung tài liệu |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-UPLOAD-010: Tải xuống tài liệu

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-UPLOAD-010 |
| **Liên quan FR** | FR-03.9 |
| **Mức độ** | High |
| **Precondition** | Có ít nhất 1 tài liệu trong session |
| **Các bước** | 1. Nhấn "Download" trên DocumentCard |
| **Kết quả mong đợi** | File được tải về thiết bị đúng định dạng đã chọn (.md / .docx / .pdf) |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-UPLOAD-011: Kiểm tra token usage được ghi nhận

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-UPLOAD-011 |
| **Liên quan FR** | FR-03.7 |
| **Mức độ** | Medium |
| **Precondition** | Đã có quyền Admin hoặc xem DB |
| **Các bước** | 1. Upload file .py thành công → 2. Kiểm tra bản ghi AiChatMessage của assistant |
| **Kết quả mong đợi** | PromptTokens, CompletionTokens, TotalTokens > 0 và có giá trị hợp lý |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-UPLOAD-012: Thông báo realtime sau khi sinh tài liệu (User đăng nhập)

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-UPLOAD-012 |
| **Liên quan FR** | FR-05.1, FR-05.2 |
| **Mức độ** | Medium |
| **Precondition** | Đã đăng nhập; SignalR kết nối |
| **Các bước** | 1. Upload file .py → 2. Quan sát khu vực notification |
| **Kết quả mong đợi** | Thông báo realtime xuất hiện khi tài liệu sẵn sàng (không cần reload) |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

