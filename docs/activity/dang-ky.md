# Activity Đăng ký tài khoản

Bản rút gọn theo giao diện và code hiện tại, gồm hai swimlane **Sinh viên – Hệ thống**. File nguồn: [dang-ky.puml](dang-ky.puml).

Giữ riêng hai quyết định nghiệp vụ: **Thông tin hợp lệ?** và **Email hoặc MSSV đã tồn tại?**. Chỉ tạo tài khoản khi dữ liệu hợp lệ và không trùng. Bước tạo/lưu bao gồm băm mật khẩu và lưu tài khoản sinh viên đang hoạt động. Nhánh quay lại giữ thông tin để chỉnh sửa hoặc thử lại; lỗi kết nối/lưu được gộp vào trường hợp đăng ký chưa thành công để tránh thêm nhiều nhánh kỹ thuật.


Chỉ khi nhận phản hồi đăng ký thành công mới chuyển đến Đăng nhập và hiển thị thông báo. Không có bước OTP hoặc đăng nhập tự động. Mật khẩu xác nhận chỉ được kiểm tra ở giao diện, không gửi lên API. Lỗi mất phản hồi không đủ để kết luận tài khoản chưa được lưu.

```plantuml
@startuml
mainframe Đăng ký tài khoản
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

|Sinh viên|
start
:Mở màn hình đăng ký;
|Hệ thống|
:Hiển thị form đăng ký;

repeat
  |Sinh viên|
  :Nhập thông tin\nvà nhấn Đăng ký;
  |Hệ thống|
  if (Thông tin hợp lệ?) then (Không)
    :Thông báo lỗi nhập liệu;
  else (Có)
    if (Email hoặc MSSV đã tồn tại?) then (Có)
      :Thông báo email hoặc MSSV\nđã được sử dụng;
    else (Không)
      :Tạo và lưu tài khoản sinh viên;
    endif
  endif
backward :Giữ thông tin để chỉnh sửa\nhoặc thử lại;
repeat while (Đăng ký thành công?) is (Không) not (Có)

:Chuyển đến Đăng nhập\nvà thông báo đăng ký thành công;
|Sinh viên|
:Xem thông báo đăng ký thành công;
stop
@enduml
```
