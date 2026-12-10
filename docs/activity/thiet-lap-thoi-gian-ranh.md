# Activity Thiết lập thời gian rảnh

Dựa trên giao diện và code hiện tại, đối chiếu ngày 2026-11-19. Hai swimlane **Sinh viên – Hệ thống**, không thêm mainframe/skinparam. Chỉ giữ các bước nghiệp vụ và điều kiện cần thiết.

Nguồn: [thiet-lap-thoi-gian-ranh.puml](thiet-lap-thoi-gian-ranh.puml).

## Phạm vi và luồng

- Mô tả thiết lập **khung giờ rảnh mới** qua Giờ rảnh của tôi → Thêm giờ rảnh. Form có tên “Giờ rảnh để tự học”, nút gửi “Lưu thay đổi”. Cũng có thể mở từ lựa chọn Giờ rảnh trong hộp Thêm vào thời khóa biểu.
- Sinh viên đã đăng nhập và dữ liệu đã sẵn sàng. Giờ rảnh thuộc tài khoản, không bắt buộc có môn/học kỳ và không yêu cầu chọn môn trên form.
- Chọn một hoặc nhiều thứ, nhập giờ bắt đầu/kết thúc và khoảng ngày hiệu lực. Các thứ được chọn dùng chung các thông tin này, tự lặp mỗi tuần trong khoảng ngày đã nhập.
- Có lựa chọn “Sử dụng khung giờ này”, mặc định bật. Bỏ chọn vẫn lưu được mẫu nhưng chưa dùng mẫu đó khi sinh giờ rảnh.
- Thông tin sai hoặc mẫu đã tồn tại thì báo lỗi và giữ form để sửa. Khi hợp lệ, lưu các khung cho các thứ đã chọn, hiển thị danh sách; sinh viên xem kết quả.
- Khung giờ đang sử dụng là đầu vào để đề xuất lịch tự học về sau. Thao tác thiết lập giờ rảnh **không tự áp dụng gợi ý hoặc tạo phiên tự học**.

## Quy tắc chính

| Nội dung | Kiểm tra theo code |
| --- | --- |
| Ngày trong tuần | Chọn từ 1 đến 7 thứ khác nhau, có nút chọn thứ Hai–thứ Sáu hoặc cả tuần |
| Khung giờ | Có bắt đầu và kết thúc, kết thúc sau bắt đầu |
| Khoảng ngày áp dụng | Có ngày bắt đầu/kết thúc, kết thúc không trước bắt đầu; mỗi thứ được chọn phải có ít nhất một lần xuất hiện trong khoảng này |
| Mẫu đã tồn tại | Không thêm lại mẫu giống hoàn toàn thứ, giờ, khoảng ngày và trạng thái sử dụng của tài khoản; không đồng nghĩa cấm mọi khung giao nhau |

Việc kiểm tra trong sơ đồ gộp lỗi nhập liệu và mẫu trùng thành một điều kiện để dễ đọc. Khi có một mẫu trùng trong lần thêm nhiều thứ, ứng dụng không tự lưu riêng các thứ còn lại; sinh viên cần điều chỉnh lựa chọn rồi gửi lại.

## Các trường hợp không triển khai thành nhánh riêng

- Lỗi mạng, máy chủ, quyền, múi giờ và dữ liệu đã đổi không tách thành các bước xử lý kỹ thuật. Chỉ sang kết quả thành công khi lưu được; lỗi vẫn giữ form và được thông báo.
- Sửa/xóa mẫu cũ hoặc điều chỉnh một ngày cụ thể là các thao tác khác. Những thao tác làm mất khung giờ bao phủ phiên tự học có thể phải xác nhận ảnh hưởng, hủy phiên liên quan hoặc kết thúc phiên đang học trước. Không áp nhánh xác nhận đó vào mọi lần thêm mới nhiều ngày.
- Không vẽ riêng nút Đóng/hủy form và phím tắt chọn ngày. Sơ đồ tập trung luồng thiết lập thành công, với một điểm kết thúc.

## PlantUML

```plantuml
@startuml
|Sinh viên|
start
:Mở Giờ rảnh của tôi;
:Chọn Thêm giờ rảnh;
|Hệ thống|
:Hiển thị form giờ rảnh;
|Sinh viên|
:Chọn các ngày trong tuần;
:Nhập khung giờ, khoảng ngày áp dụng\nvà chọn trạng thái sử dụng;
:Nhấn Lưu thay đổi;
|Hệ thống|
:Kiểm tra thông tin giờ rảnh;
while (Có thông tin sai\nhoặc trùng mẫu đã có?) is (Có)
  :Thông báo nội dung cần sửa;
  |Sinh viên|
  :Điều chỉnh và gửi lại;
  |Hệ thống|
  :Kiểm tra lại;
endwhile (Không)

:Lưu khung giờ cho các ngày đã chọn;
:Hiển thị các khung giờ đã thiết lập;
|Sinh viên|
:Xem thời gian rảnh đã lưu;
stop
@enduml
```

## Căn cứ đối chiếu

- [LichView.tsx](../../src/hoc-tap/LichView.tsx): `LichView`, nút Thêm giờ rảnh, `SuaLich` với kind free, chọn nhiều thứ, ngày áp dụng và trạng thái sử dụng.
- [HocTapPage.tsx](../../src/hoc-tap/HocTapPage.tsx): `BieuMau`, nút Lưu thay đổi, đóng và đọc lại dữ liệu sau lưu, giữ form khi lỗi.
- Backend `D:/study-planner-datn/backend/StudyPlanner.Application/HocTap/ThoiKhoaBieu`: `NhieuKhungGioRanhRequest`, `KhungGioRanhService.ThemNhieuAsync/KiemTra/Giong`, `QuyTacGioRanh.Sinh`.

Chỉ tạo tài liệu activity, không thay đổi chức năng web. Chưa render ảnh trong lượt này.
