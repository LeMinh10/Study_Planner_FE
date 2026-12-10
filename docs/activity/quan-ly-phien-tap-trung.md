# Activity Quản lý phiên tập trung

Đối chiếu giao diện và code ngày 19/11/2026. Sơ đồ mô tả vòng đời một phiên tập trung mới, từ bắt đầu đến lưu hoặc bỏ phiên. Hai swimlane Sinh viên và Hệ thống, một điểm kết thúc; không thêm khối cấu hình.

## Luồng nghiệp vụ

- Sinh viên mở trang Tập trung, chọn Pomodoro hoặc Đếm lên; có thể gắn nhiệm vụ hoặc tập trung tự do, rồi nhấn Bắt đầu.
- Trong phiên, sinh viên tập trung và có thể tạm dừng, tiếp tục hoặc kết thúc. Các thao tác này được gộp thành một hoạt động, không triển khai thành cây điều kiện riêng cho từng nút.
- Tạm dừng không cộng thêm thời gian tập trung. Tiếp tục thì đồng hồ chạy lại.
- Khi nhấn Kết thúc, hộp thoại có Quay lại, Bỏ phiên và Lưu và kết thúc. Quay lại giữ phiên đang mở; hai lựa chọn còn lại kết thúc phiên. Nhãn “lưu hoặc bỏ phiên” trong sơ đồ chỉ những lựa chọn đã xác nhận này.
- Pomodoro đủ thời lượng tự kết thúc và lưu; Đếm lên không tự kết thúc theo thời lượng Pomodoro. Điều kiện vòng lặp là tiếp tục khi chưa xác nhận lưu/bỏ phiên và chưa hết giờ Pomodoro. “Chưa hết giờ Pomodoro” không áp dụng giới hạn thời gian cho chế độ Đếm lên.
- Phiên được lưu ghi nhận thời gian thực sự tập trung vào lịch sử và thống kê; phiên bị bỏ không cộng thời gian vào lịch sử/thống kê.
- Hệ thống hiển thị kết quả và sinh viên xem kết quả. Kết thúc phiên không tự hoàn thành nhiệm vụ; cập nhật tiến độ nhiệm vụ là thao tác riêng.

## Phạm vi rút gọn

Điều kiện đầu vào: đã đăng nhập, dữ liệu và cấu hình học đã tải, chưa có phiên đang mở. Mỗi tài khoản chỉ có một phiên tập trung đang mở; nếu đã có thì tiếp tục hoặc kết thúc phiên đó trước. Không vẽ lại luồng bắt đầu mới cho trường hợp này.

Không tách cấu hình đồng hồ, ghi chú, nghỉ giữa phiên, xem thống kê chi tiết, nhập bản ghi thủ công hay mở từ phiên tự học thành nhánh riêng. Những thao tác này không bắt buộc để hoàn tất vòng đời phiên tập trung chính. Lỗi mạng, kiểm tra phiên bản dữ liệu và đồng bộ nhiều tab cũng không được triển khai thành bước kỹ thuật. Chỉ hiển thị kết quả thành công sau khi thao tác thực sự thành công.

## PlantUML

```plantuml
@startuml
|Sinh viên|
start
:Mở trang Tập trung;
|Hệ thống|
:Hiển thị đồng hồ tập trung;
|Sinh viên|
:Chọn Pomodoro hoặc Đếm lên,\ngắn nhiệm vụ nếu muốn;
:Nhấn Bắt đầu;
|Hệ thống|
repeat :Hiển thị phiên đang mở;
  |Sinh viên|
  :Tập trung và thao tác khi cần\n(tạm dừng, tiếp tục, lưu hoặc bỏ phiên);
  |Hệ thống|
  :Cập nhật đồng hồ và trạng thái;
repeat while (Đã chọn lưu/bỏ phiên\nhoặc Pomodoro hết giờ?) is (Không) not (Có)

:Ghi nhận thời gian nếu lưu phiên,\nkhông tính thời gian nếu bỏ phiên;
:Hiển thị kết quả phiên;
|Sinh viên|
:Xem kết quả;
stop
@enduml
```

## Căn cứ

- [FocusPage.tsx](../../src/focus/FocusPage.tsx): lựa chọn chế độ/nhiệm vụ, Bắt đầu, Tạm dừng/Tiếp tục, hộp thoại Kết thúc, tự lưu Pomodoro khi đủ thời lượng, lịch sử và kết quả.
- [focus.ts](../../src/focus/focus.ts): các trạng thái Running/Paused/Completed/Discarded, cách tính thời gian loại trừ tạm dừng và giới hạn Pomodoro.
- Backend `D:/study-planner-datn/backend/StudyPlanner.Application/HocTap/TapTrung/TapTrungService.cs`: bắt đầu một phiên, tạm dừng/tiếp tục, kết thúc/bỏ phiên, chỉ tổng hợp thời gian phiên đã lưu.

Nguồn PlantUML: [quan-ly-phien-tap-trung.puml](quan-ly-phien-tap-trung.puml). Chưa render ảnh; không thay đổi chức năng web.
