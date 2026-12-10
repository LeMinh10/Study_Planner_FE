# Activity Thêm lịch học vào thời khóa biểu

Đối chiếu giao diện và code hiện tại ngày 2026-11-19. Hai swimlane **Sinh viên – Hệ thống**, không thêm mainframe/skinparam. Giữ bước nghiệp vụ cơ bản và nhánh quan trọng **trùng lịch nhưng có thể xác nhận vẫn lưu**.

Nguồn: [them-lich-hoc.puml](them-lich-hoc.puml).

## Phạm vi

- Sinh viên đã đăng nhập, có học kỳ và môn để chọn, dữ liệu đã sẵn sàng cho thao tác thêm lịch.
- Tên nghiệp vụ là Thêm lịch học vào thời khóa biểu. Giao diện có nút **Thêm buổi học** ở Lịch học theo môn; hộp thoại **Buổi học theo môn**, nút gửi **Lưu thay đổi**. Cũng có thể mở từ lựa chọn Lịch học theo môn trong hộp Thêm vào thời khóa biểu.
- Đây là thêm lịch lớp theo môn, không phải đặt phiên tự học, giờ rảnh hay tạo nhiệm vụ sự kiện.
- Sơ đồ bắt đầu ở thao tác thêm. Tải dữ liệu, quyền, phiên bản, múi giờ và HTTP không tách thành các ô riêng.

## Luồng nghiệp vụ

1. Sinh viên mở phần thêm buổi học.
2. Hệ thống hiển thị phần nhập; sinh viên chọn môn/thứ/giờ, phạm vi áp dụng và nhập phòng nếu cần, gửi lưu.
3. Dữ liệu sai thì báo lỗi, sửa và gửi lại.
4. Hệ thống kiểm tra trùng với lịch lớp đã có.
5. Không trùng thì lưu; có trùng thì cảnh báo và hỏi sinh viên có vẫn muốn lưu.
6. Đồng ý thì lưu lịch và cập nhật dữ liệu thời khóa biểu. Hủy xác nhận thì không lưu, vẫn giữ biểu mẫu đang nhập.

Chỉ có **một bước lưu và một điểm kết thúc thành công**. Không trùng lịch hoặc đồng ý vẫn lưu đều về bước lưu chung. Hủy xác nhận thì giữ form để chỉnh sửa, không kết thúc activity bằng một kết quả thành công. Nếu sinh viên rời hẳn chức năng, đó là luồng hủy ngoài phạm vi sơ đồ này.

Điều kiện “Thông tin hợp lệ và đã xác nhận nếu trùng?” gộp hai kiểm tra nghiệp vụ để giảm nhánh: dữ liệu phải hợp lệ; nếu không trùng thì không cần xác nhận, nếu trùng thì cần đồng ý. Dữ liệu sai không thể được bỏ qua bằng cách chọn vẫn lưu. Nút “Vẫn lưu lịch học” chỉ xuất hiện khi có cảnh báo trùng; với lỗi nhập liệu chỉ có đường sửa và gửi lại. Hủy cảnh báo dẫn về phần nhập đang giữ dữ liệu, nằm trong bước chỉnh sửa của sơ đồ.

## Quy tắc liên quan

| Nội dung | Quy tắc hiện tại |
| --- | --- |
| Môn học | Bắt buộc, thuộc tài khoản; học kỳ trên form dùng lọc đúng môn |
| Thứ trong tuần | Chọn từ thứ Hai đến Chủ nhật |
| Giờ học | Có giờ bắt đầu và kết thúc; kết thúc phải sau bắt đầu, không tạo buổi qua đêm bằng cùng một mẫu này |
| Phạm vi áp dụng | Có thể áp dụng cả học kỳ; nếu nhập riêng thì phải đủ ngày bắt đầu/kết thúc, trong học kỳ, đúng thứ có ít nhất một lần học |
| Phòng học | Tùy chọn, tối đa 200 ký tự |
| Trùng lịch lớp | So khung giờ, thứ và khoảng ngày áp dụng thực tế với lịch lớp của tài khoản; có thể trùng giữa các môn/học kỳ có thời gian giao nhau; hai buổi liền nhau không tính là giao giờ |
| Xác nhận trùng | Có cảnh báo “Lịch học bị trùng”; đồng ý bằng “Vẫn lưu lịch học” thì vẫn được lưu, hủy thì giữ form |

Sơ đồ không giả định mọi lần trùng lịch đều là dữ liệu sai và cũng không tự xếp lại giờ cho sinh viên. Sau khi lưu, frontend chọn môn vừa thêm, đóng form và đọc lại dữ liệu; không có bước thông báo thành công riêng trong luồng `SuaLich` hiện tại.

## Tình huống phụ

Nếu lịch mới ảnh hưởng phiên tự học dự kiến, ứng dụng có thể yêu cầu xác nhận hủy các phiên liên quan trước khi tiếp tục; hủy xác nhận thì chưa lưu và giữ form. Nếu ảnh hưởng phiên đang học thì yêu cầu kết thúc phiên trước. Nhánh này được mô tả riêng để sơ đồ giữ ở mức nghiệp vụ cơ bản, không có nghĩa mọi trùng lịch đều chỉ cần xác nhận là lưu được trong mọi trạng thái.

Lỗi kết nối, máy chủ hoặc dữ liệu đã đổi không vẽ thành nhánh riêng; hệ thống vẫn báo lỗi và chưa đi tới kết quả thành công. Luồng sau hành động lưu trong sơ đồ là trường hợp lưu thành công.

## PlantUML

```plantuml
@startuml
|Sinh viên|
start
:Chọn Thêm buổi học;
|Hệ thống|
:Hiển thị form buổi học theo môn;
|Sinh viên|
:Chọn môn, thứ và giờ học,\nnhập thông tin áp dụng;
:Nhấn Lưu thay đổi;
|Hệ thống|
:Kiểm tra thông tin và trùng lịch;
while (Thông tin hợp lệ và\nđã xác nhận nếu trùng?) is (Không)
  :Báo lỗi hoặc cảnh báo trùng lịch;
  |Sinh viên|
  :Chỉnh sửa và gửi lại\nhoặc chọn Vẫn lưu lịch học;
  |Hệ thống|
  :Kiểm tra lại;
endwhile (Có)

:Lưu lịch học và cập nhật thời khóa biểu;
stop
@enduml
```

## Căn cứ đối chiếu

- [LichView.tsx](../../src/hoc-tap/LichView.tsx): nút Thêm buổi học, `ThemVaoLich`, `SuaLich` với kind classes.
- [HocTapPage.tsx](../../src/hoc-tap/HocTapPage.tsx): `BieuMau`, `ChonPhamVi`, nút lưu và giữ form khi lỗi/hủy xác nhận.
- [api.ts](../../src/hoc-tap/api.ts): `CLASS_OVERLAP_CONFIRMATION_REQUIRED`, xác nhận vẫn lưu và xử lý ảnh hưởng phiên tự học.
- Backend `D:/study-planner-datn/backend/StudyPlanner.Application/HocTap/ThoiKhoaBieu`: `LichHocRequest`, `LichHocService.LuuAsync/KiemTra/Trung/TinhAnhHuongAsync`, `QuyTacAnhHuongLich`.

Chỉ tạo tài liệu activity; chưa render ảnh trong lượt này.
