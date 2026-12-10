# Quản lý tài khoản sinh viên

Trang quản lý tài khoản cho phép tra cứu, xem chi tiết, sửa thông tin và kích hoạt/vô hiệu hóa tài khoản. Đã bỏ chức năng Thêm sinh viên trên giao diện admin; sinh viên tạo tài khoản qua trang đăng ký. Mỗi dòng dùng menu ba chấm dọc chứa Xem chi tiết, Sửa thông tin (với tài khoản sinh viên) và Kích hoạt/Vô hiệu hóa. Menu đóng khi chọn xem/sửa, nhấn Escape hoặc bấm ra ngoài; thao tác đổi trạng thái giữ menu mở để hiển thị tiến trình và lỗi nếu có.

Biểu mẫu admin chỉ sửa hồ sơ đã có: họ tên, email, mã sinh viên, trường, lớp và ngành. Không đọc hoặc gửi lại mật khẩu, không ghi dữ liệu form vào log/localStorage. Khóa/mở khóa là thao tác riêng, không có xóa tài khoản hoặc đổi vai trò. Mock không giả vờ lưu tài khoản thật. Mọi quyền vẫn phải được backend xác nhận.

Giao diện sửa gọi `PUT /api/v1/admin/users/{id}`, gửi `ngayCapNhatMongDoi` của lần đọc hồ sơ; backend kiểm tra mốc này trong transaction. Khi nhận 409/ACCOUNT_CHANGED, hủy form, tải lại và sửa từ dữ liệu mới. Không gọi API tạo tài khoản từ giao diện quản lý. Cần backend hỗ trợ mốc cập nhật để tránh ghi đè thay đổi đồng thời.

Code: `src/admin/StudentAccountEditor.tsx`, `src/admin/StudentAccountsPage.tsx`, `src/admin/StudentDetails.tsx`, `src/api/admin.ts`. Comment nghiệp vụ mới viết bằng tiếng Việt.

Kiểm chứng frontend: `npm.cmd run build`, các kiểm tra API admin và Chrome `npm.cmd run test:auth:browser -- --admin-accounts`. Kịch bản trình duyệt dùng fixture, kiểm tra không còn tạo tài khoản, menu từng dòng, sửa từ danh sách/chi tiết, email trùng, giữ form khi lỗi, đổi trạng thái và payload được phép. Luồng đăng ký và quyền backend vẫn được kiểm tra riêng.
