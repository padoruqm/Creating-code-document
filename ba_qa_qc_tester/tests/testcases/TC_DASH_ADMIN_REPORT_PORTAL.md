# Test Cases – TC-DASH / TC-ADMIN / TC-REPORT / TC-PORTAL
**Người kiểm thử:** _______________  **Ngày:** _______________

---

# PHẦN C: Dashboard
---

## TC-DASH-001: Biểu đồ session theo ngày (30 ngày)

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-DASH-002 |
| **Liên quan FR** | FR-04.2 |
| **Mức độ** | Medium |
| **Các bước** | 1. Vào /dashboard → 2. Xem biểu đồ "Session theo ngày" |
| **Kết quả mong đợi** | Biểu đồ hiển thị 30 ngày gần nhất; trục thời gian đúng; giá trị không âm |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-DASH-002: Dashboard Admin – Top người dùng

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-DASH-003 |
| **Liên quan FR** | FR-04.5 |
| **Mức độ** | Low |
| **Precondition** | Đã đăng nhập với quyền Admin |
| **Các bước** | 1. Vào /dashboard (admin view) |
| **Kết quả mong đợi** | Danh sách top users theo số phiên chat hiển thị đúng thứ tự giảm dần |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

# PHẦN D: Quản trị hệ thống (Admin)

## TC-ADMIN-001: Xem danh sách người dùng

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-ADMIN-001 |
| **Liên quan FR** | FR-06.1 |
| **Mức độ** | High |
| **Precondition** | Đăng nhập Admin |
| **Các bước** | 1. Vào /manage/system/user |
| **Kết quả mong đợi** | Danh sách người dùng hiển thị đúng; phân trang hoạt động; tìm kiếm theo từ khóa hoạt động |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-ADMIN-002: Tạo người dùng mới

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-ADMIN-002 |
| **Liên quan FR** | FR-06.1 |
| **Mức độ** | High |
| **Test Data** | username: `newadmintest`, email: `newadmin@test.com`, role: User |
| **Các bước** | 1. /manage/system/user → 2. Nhấn "Thêm mới" → 3. Nhập thông tin → 4. Lưu |
| **Kết quả mong đợi** | User mới xuất hiện trong danh sách; tài khoản có thể đăng nhập |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-ADMIN-003: Khóa tài khoản người dùng

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-ADMIN-003 |
| **Liên quan FR** | FR-06.1 |
| **Mức độ** | High |
| **Các bước** | 1. Tìm user → 2. Nhấn "Khóa" → 3. Xác nhận |
| **Kết quả mong đợi** | IsLock = true; user không thể đăng nhập (kiểm tra bằng TC-AUTH-006) |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-ADMIN-004: Gán Role cho người dùng

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-ADMIN-004 |
| **Liên quan FR** | FR-06.2 |
| **Mức độ** | High |
| **Các bước** | 1. Vào module Role → 2. Gán Role mới cho user → 3. Đăng nhập lại bằng tài khoản đó |
| **Kết quả mong đợi** | Menu và quyền thao tác cập nhật đúng theo role mới |
| **Kết quả thực tế** | Gán role thành công |
| **Trạng thái** | Fail |
| **Trạng thái** | Tuy nhiên sau khi gán role thì  quyền thao tác cập nhật không đúng theo role mới, vẫn chỉ đúng thao tác của User chứ không phải của quản trị |

---

## TC-ADMIN-005: Cập nhật quota trong SysParam

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-ADMIN-005 |
| **Liên quan FR** | FR-06.4 |
| **Mức độ** | High |
| **Test Data** | Đặt giới hạn upload guest = 1 lượt |
| **Các bước** | 1. /manage/system/param → 2. Tìm tham số upload limit cho guest → 3. Sửa về 1 → 4. Lưu → 5. Vào guest mode upload 2 lần |
| **Kết quả mong đợi** | Lần thứ 2 bị từ chối với lỗi quota; lần 1 thành công |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-ADMIN-006: Xem Action Log

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-ADMIN-006 |
| **Liên quan FR** | FR-06.5 |
| **Mức độ** | Medium |
| **Precondition** | Đã thực hiện một số thao tác như login, upload |
| **Các bước** | 1. /manage/system/action-log → 2. Lọc theo user hoặc thời gian |
| **Kết quả mong đợi** | Các thao tác được ghi nhận đúng với timestamp, userId, mô tả hành động |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-ADMIN-007: User thường không truy cập được trang Admin

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-ADMIN-007 |
| **Liên quan FR** | FR-06.1 (security) |
| **Mức độ** | High |
| **Precondition** | Đăng nhập với tài khoản thường (không phải Admin) |
| **Các bước** | 1. Truy cập trực tiếp URL /manage/system/user |
| **Kết quả mong đợi** | Bị từ chối truy cập (403 hoặc redirect về trang không có quyền) |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

# PHẦN E: Báo cáo (Report)

## TC-REPORT-001: Tạo báo cáo mới

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-REPORT-001 |
| **Liên quan FR** | FR-07.1 |
| **Mức độ** | Medium |
| **Precondition** | Đăng nhập với quyền tạo báo cáo |
| **Test Data** | Name: "Báo cáo tháng 5/2026", TypeReport: 1, Year: 2026 |
| **Các bước** | 1. /report → 2. Tạo mới → 3. Nhập thông tin + thêm detail → 4. Lưu nháp |
| **Kết quả mong đợi** | Báo cáo được tạo với Status = "Nháp"; xuất hiện trong danh sách |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-REPORT-002: Nộp báo cáo

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-REPORT-002 |
| **Liên quan FR** | FR-07.3 |
| **Mức độ** | Medium |
| **Precondition** | Có báo cáo ở trạng thái Nháp |
| **Các bước** | 1. Chọn báo cáo → 2. Nhấn "Nộp" → 3. Xác nhận |
| **Kết quả mong đợi** | Status chuyển thành "Đã nộp"; nút Sửa bị vô hiệu hóa |
| **Kết quả thực tế** | Status vẫn giữ nguyên là "Nháp", vẫn có thể sửa |
| **Trạng thái** | Fail |

---

## TC-REPORT-003: Admin duyệt báo cáo

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-REPORT-003 |
| **Liên quan FR** | FR-07.4 |
| **Mức độ** | Medium |
| **Precondition** | Có báo cáo ở trạng thái "Đã nộp"; đăng nhập Admin |
| **Các bước** | 1. Xem danh sách báo cáo → 2. Chọn báo cáo "Đã nộp" → 3. Nhấn "Duyệt" |
| **Kết quả mong đợi** | Status = "Đã duyệt" |
| **Kết quả thực tế** | Duyệt thành công, như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-REPORT-004: Hủy báo cáo

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-REPORT-004 |
| **Liên quan FR** | FR-07.5 |
| **Mức độ** | Medium |
| **Các bước** | 1. Chọn báo cáo "Đã nộp" → 2. Nhấn "Hủy" |
| **Kết quả mong đợi** | Status = "Hủy"; báo cáo không thể nộp lại |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-REPORT-005: Xuất báo cáo Excel

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-REPORT-005 |
| **Liên quan FR** | FR-07.6 |
| **Mức độ** | Medium |
| **Các bước** | 1. Chọn báo cáo → 2. Nhấn "Xuất Excel" |
| **Kết quả mong đợi** | File .xlsx được tải về; mở được bằng Excel/LibreOffice; dữ liệu đúng |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

# PHẦN F: Portal Công khai

## TC-PORTAL-001: Xem trang chủ portal

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-PORTAL-001 |
| **Liên quan FR** | FR-08.1 |
| **Mức độ** | Low |
| **Precondition** | Không cần đăng nhập |
| **Các bước** | 1. Truy cập /portal |
| **Kết quả mong đợi** | Trang giới thiệu hiển thị đúng nội dung; không lỗi layout |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-PORTAL-002: Gửi form liên hệ

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-PORTAL-002 |
| **Liên quan FR** | FR-08.3 |
| **Mức độ** | Low |
| **Test Data** | Tên: "Test User", Email: `visitor@test.com`, Nội dung: "Câu hỏi test" |
| **Các bước** | 1. /portal/contact → 2. Điền form → 3. Gửi |
| **Kết quả mong đợi** | Thông báo gửi thành công; bản ghi xuất hiện trong SysContact (admin có thể xem) |
| **Kết quả thực tế** | Như kết quả mong đợi |
| **Trạng thái** | Pass |

---

## TC-PORTAL-003: Gửi phản hồi/góp ý

| Trường | Nội dung |
|--------|----------|
| **ID** | TC-PORTAL-003 |
| **Liên quan FR** | FR-08.4 |
| **Mức độ** | Low |
| **Các bước** | 1. /portal/feedback → 2. Nhập góp ý → 3. Gửi |
| **Kết quả mong đợi** | Thông báo gửi thành công; admin thấy trong module Feedback |
| **Kết quả thực tế** | Không có phần góp ý |
| **Trạng thái** | Fail |
