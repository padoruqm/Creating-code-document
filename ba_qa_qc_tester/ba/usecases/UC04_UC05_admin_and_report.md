# UC-04: Quản trị hệ thống & Báo cáo

---

## UC-04.1: Quản lý người dùng

| Mục | Nội dung |
|-----|----------|
| **Actor** | Admin |
| **Precondition** | Đã đăng nhập với quyền Admin |
| **Main Flow** | 1. Vào /manage/system/user → 2. GET /api/system/user (danh sách) → 3. Admin có thể: Thêm user mới (POST), Sửa thông tin (PUT), Khóa/mở khóa (PUT IsLock), Xem chi tiết |
| **Postcondition** | Thay đổi được lưu vào bảng SysUser |

---

## UC-04.2: Phân quyền RBAC

| Mục | Nội dung |
|-----|----------|
| **Actor** | Admin |
| **Main Flow** | 1. Vào module Role → 2. Tạo/sửa Role → 3. Gán Permission vào Role → 4. Gán Role cho User → 5. Hệ thống cập nhật quyền truy cập theo RBAC |
| **Postcondition** | SysUserRole và SysUserPermission được cập nhật; menu hiển thị theo quyền mới |

---

## UC-04.3: Cấu hình tham số hệ thống

| Mục | Nội dung |
|-----|----------|
| **Actor** | Admin |
| **Main Flow** | 1. Vào module SysParam → 2. Tìm kiếm tham số quota (upload limit, token limit, file size limit) → 3. Cập nhật giá trị → 4. Lưu lại |
| **Postcondition** | Hệ thống áp dụng quota mới cho các lượt upload tiếp theo |

---

## UC-04.4: Xem Action Log & Error Log

| Mục | Nội dung |
|-----|----------|
| **Actor** | Admin |
| **Main Flow** | 1. Vào module ActionLog hoặc ErrorLog → 2. Lọc theo thời gian, người dùng, loại hành động → 3. Xem chi tiết từng bản ghi |

---

## UC-05.1: Tạo và nộp báo cáo

| Mục | Nội dung |
|-----|----------|
| **Actor** | User |
| **Precondition** | Có quyền tạo báo cáo |
| **Main Flow** | 1. Vào /report → 2. Nhấn "Tạo mới" → 3. Nhập thông tin báo cáo (Name, TypeReport, Year) → 4. Thêm các dòng ReportDetail (Indicator, Value) → 5. Lưu nháp (Status = Nháp) → 6. Nhấn "Nộp" → PUT /api/report/Report/Submit → Status = Đã nộp |
| **Postcondition** | Báo cáo ở trạng thái "Đã nộp", Admin có thể duyệt |

---

## UC-05.2: Duyệt báo cáo

| Mục | Nội dung |
|-----|----------|
| **Actor** | Admin |
| **Main Flow** | 1. Xem danh sách báo cáo có status "Đã nộp" → 2. Xem chi tiết → 3. PUT /api/report/Report/Approve → Status = Đã duyệt |
| **Alt Flow** | Từ chối → PUT /api/report/Report/Cancel → Status = Hủy |
| **Postcondition** | Báo cáo được cập nhật trạng thái |

---

## UC-05.3: Xuất báo cáo Excel

| Mục | Nội dung |
|-----|----------|
| **Actor** | User / Admin |
| **Main Flow** | 1. Chọn báo cáo → 2. Nhấn "Xuất Excel" → POST /api/report/Report/ExportExcel → 3. File .xlsx được tải về |
| **Postcondition** | File Excel chứa dữ liệu báo cáo |
