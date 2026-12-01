# Activity Đăng nhập

Đối chiếu use case được cung cấp, giao diện và code frontend/backend ngày 2026-11-18. Sơ đồ dùng hai swimlane **Người dùng – Hệ thống**; Người dùng gồm **Sinh viên và Quản trị viên**, vì cả hai cùng dùng form Đăng nhập.

## Phạm vi

- Điều kiện trước: chưa có phiên đăng nhập hợp lệ và truy cập màn hình Đăng nhập. Người đã có phiên hợp lệ được chuyển thẳng đến trang theo vai trò; không phải nhập lại.
- Nhập sai, xác thực thất bại hoặc lỗi xác minh phiên đều giữ form để người dùng sửa/thử lại. Người dùng cũng có thể rời trang hoặc chọn Đăng ký; sơ đồ tập trung vào luồng hoàn tất đăng nhập.
- Thành công: thiết lập phiên sau khi kiểm tra token và đọc thông tin người dùng; Student tới `/today`, Admin tới `/admin/overview`.
- Mô tả luồng API thật; chế độ demo/mock phục vụ xem thử, không nằm trong sơ đồ nghiệp vụ này.

## PlantUML

Sơ đồ rút gọn ở mức nghiệp vụ. Bước **Kiểm tra thông tin đăng nhập** bao gồm kiểm tra dữ liệu, tài khoản/mật khẩu, trạng thái hoạt động và xác minh token/thông tin người dùng theo code. Nhánh Không bao gồm cả lỗi nhập liệu, xác thực và lỗi xử lý/kết nối. Chỉ khi tất cả kiểm tra thành công mới thiết lập phiên. Các chi tiết kỹ thuật được giữ trong bảng quy tắc bên dưới.

Nguồn: [dang-nhap.puml](dang-nhap.puml).

### Bố cục khung

Dùng `mainframe` để bao toàn bộ sơ đồ, nền trắng và đường viền/mũi tên đen. Giữ nguyên hoạt động, điều kiện, đường lỗi quay lại, nút bắt đầu ở Người dùng và nút kết thúc ở Hệ thống.

Đây là bố cục gần nhất bằng swimlane Activity chuẩn: tiêu đề mainframe nằm trong nhãn ở góc trên trái, không phải hàng tiêu đề bảng gộp căn giữa. Cú pháp swimlane chuẩn không cung cấp tùy chọn dựng nguyên bảng có hai hàng tiêu đề và các đường ngang giống hệt ảnh mẫu. Nếu cần khớp ảnh hoàn toàn, cần biên tập khung trên SVG sau xuất hoặc dùng công cụ vẽ UML cho phép bố trí thủ công.

Căn cứ: [mainframe cho Activity](https://plantuml.com/commons), [swimlane Activity](https://plantuml.com/activity-diagram-beta). Chưa render bằng PlantUML tại máy trong lượt này vì không tìm thấy Java/PlantUML cục bộ; đã đối chiếu cú pháp chính với tài liệu chính thức.

Bản tối giản gộp thao tác nhập và nhấn Đăng nhập; không vẽ riêng bước thiết lập phiên hoặc quyết định vai trò. Hiển thị trang theo vai trò vẫn chỉ diễn ra sau khi toàn bộ kiểm tra và thiết lập phiên trong code đã thành công. Các xử lý này vẫn tồn tại trong ứng dụng, chỉ được lược khỏi sơ đồ mức nghiệp vụ.

```plantuml
@startuml
mainframe Đăng nhập
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontColor black
skinparam shadowing false
skinparam ArrowColor black
skinparam activityBackgroundColor white
skinparam activityBorderColor black
skinparam activityDiamondBackgroundColor white
skinparam activityDiamondBorderColor black
skinparam activityStartColor black
skinparam activityEndColor black
skinparam SwimlaneBorderColor black
skinparam SwimlaneTitleBackgroundColor white
skinparam SwimlaneTitleFontColor black

|Người dùng|
start
:Mở màn hình đăng nhập;
|Hệ thống|
:Hiển thị form đăng nhập;

repeat
  |Người dùng|
  :Nhập email hoặc MSSV, mật khẩu\nvà nhấn Đăng nhập;
  |Hệ thống|
  :Kiểm tra thông tin đăng nhập;
backward :Thông báo lỗi và giữ thông tin;
repeat while (Đăng nhập hợp lệ?) is (Không) not (Có)

:Hiển thị trang theo vai trò\n(Sinh viên: Hôm nay;\nQuản trị viên: Tổng quan quản trị);
stop
@enduml
```

## Quy tắc hiện có

| Nội dung | Hành vi trong code |
| --- | --- |
| Email hoặc MSSV | Bắt buộc; tối đa 320 ký tự; trim đầu/cuối, không có khoảng trắng ở giữa hoặc dấu nháy. Email đúng định dạng; MSSV gồm chữ Unicode, số hoặc dấu gạch dưới. Không ép MSSV thành số để giữ số 0 đầu. |
| Mật khẩu | Bắt buộc, không chỉ có khoảng trắng, tối đa 128 ký tự. Đăng nhập không kiểm tra tối thiểu 8 ký tự như đăng ký. Không trim mật khẩu. |
| Xác thực | Backend tìm theo email chuẩn hóa hoặc MSSV, yêu cầu đúng một tài khoản, mật khẩu đúng và tài khoản đang hoạt động. Email không phân biệt hoa/thường; MSSV được so sau trim và phân biệt hoa/thường. |
| Lỗi xác thực | Backend hiện trả cùng lỗi xác thực cho tài khoản không tồn tại, mật khẩu sai hoặc tài khoản không hoạt động; frontend ánh xạ 401 thông thường thành “Sai tài khoản hoặc mật khẩu.” Không vẽ thêm nhánh thông báo tài khoản bị khóa riêng cho trường hợp này. |
| Lỗi yêu cầu | Lỗi mạng, máy chủ hoặc giới hạn số yêu cầu được hiển thị theo lỗi nhận được và cho thử lại; nằm trong nhánh chưa nhận kết quả xác thực thành công. |
| Xác minh phiên | Sau khi nhận token, kiểm tra hạn, gọi `/users/me`, kiểm tra vai trò/trạng thái và hạn token lần nữa; nếu lỗi thì chưa thiết lập phiên đăng nhập. |
| Lưu phiên | Lưu token/hạn trong sessionStorage; nếu trình duyệt không cho lưu thì giữ phiên trong bộ nhớ. |
| Vai trò | Lấy từ thông tin đã xác minh; người dùng không tự chọn vai trò trên form. Admin tới Tổng quan quản trị, Student tới Hôm nay. |

Lỗi nhập liệu có thể hiện khi rời ô và khi nhấn Đăng nhập. Sơ đồ biểu diễn lần kiểm tra khi gửi form; trong lúc gửi, form bị khóa để tránh gửi lặp. Thành công được thể hiện bằng điều hướng trang, không thêm một hộp thông báo thành công không có trong giao diện.

## Căn cứ đối chiếu

- [AuthPage.tsx](../../src/pages/Auth/AuthPage.tsx): form, lỗi, gửi đăng nhập và điều hướng.
- [validation.ts](../../src/auth/validation.ts): kiểm tra email/MSSV và mật khẩu.
- [auth.ts](../../src/api/auth.ts): gọi đăng nhập, kiểm tra token, đọc `/users/me`, ánh xạ lỗi.
- [AuthProvider.tsx](../../src/contexts/AuthProvider.tsx): thiết lập phiên sau xác minh.
- [session.ts](../../src/auth/session.ts): lưu phiên và chọn trang theo vai trò.
- Backend repo `D:/study-planner-datn`: `DangNhapRequest.cs`, `XacThucService.DangNhapAsync`, `XacThucController`.

Chỉ thêm tài liệu activity, không thay đổi chức năng đăng nhập.
