# Activity Tạo nhiệm vụ

Đối chiếu giao diện, code frontend/backend và nghiệp vụ hiện tại ngày 2026-11-19. Hai swimlane **Sinh viên – Hệ thống**; hình thoi chỉ chứa điều kiện, không dùng hình thoi trống gộp đường.

Nguồn: [tao-nhiem-vu.puml](tao-nhiem-vu.puml).

Sơ đồ ở mức nghiệp vụ cơ bản, gồm **hai cách tạo**: Thêm nhanh ngay trên danh sách và Tạo nhiệm vụ qua biểu mẫu. Hai cách nhập nối về kiểm tra, lưu và hiển thị nhiệm vụ. Không triển khai các chi tiết nội bộ hoặc mọi tình huống phụ thành ô/nhánh trong sơ đồ. Các phần dưới dùng để đối chiếu quy tắc, không yêu cầu vẽ hết lên activity.

## Phạm vi

- Sinh viên đã đăng nhập; dữ liệu học tập, phiên bản và múi giờ đã đọc thành công để mở form. Không yêu cầu phải có học kỳ/môn vì có thể tạo việc cá nhân.
- **Thêm nhanh:** nhập tên ngay trên danh sách và nhấn “Thêm nhanh”. Học kỳ/môn lấy theo phạm vi đang xem, ưu tiên mặc định Medium, loại mặc định Assignment nếu có môn, còn lại Personal. Không mở form chi tiết, không yêu cầu nhập hạn hoặc thời lượng.
- **Qua biểu mẫu:** nhấn “Tạo nhiệm vụ”, hộp thoại có tiêu đề “Thêm nhiệm vụ”; nhập tên và các thông tin khác theo nhu cầu rồi nhấn **“Lưu thay đổi”**. Không bao gồm Thêm bước nhỏ trong activity này.
- Lỗi nhập liệu quay lại đúng ô thêm nhanh hoặc biểu mẫu đang sử dụng; “gửi lại” tương ứng với nút Thêm nhanh hoặc Lưu thay đổi, không bắt buộc đổi cách tạo.
- Lỗi kết nối/máy chủ, dữ liệu phiên bản cũ và việc tải lại không triển khai thành các nhánh kỹ thuật riêng; ứng dụng báo lỗi và giữ form. Nếu chưa tạo được nhiệm vụ thì không sang kết quả thành công. Một số lỗi như phiên bản cũ cần tải lại dữ liệu, không chỉ nhấn lưu lại.
- Tình huống phụ khi giờ sự kiện ảnh hưởng phiên tự học được mô tả riêng bên dưới, không vẽ trong sơ đồ tạo thông thường. Khi hủy xác nhận, nhiệm vụ chưa được tạo và form vẫn giữ dữ liệu.

## Quy tắc kiểm tra

| Nội dung | Hành vi theo code |
| --- | --- |
| Tên nhiệm vụ | Bắt buộc, không chỉ có khoảng trắng, tối đa 200 ký tự; không có quy tắc cấm trùng tên nhiệm vụ |
| Nội dung | Tùy chọn, tối đa 20.000 ký tự |
| Phạm vi | Có thể không gắn học kỳ/môn (việc cá nhân), chỉ gắn học kỳ (việc chung kỳ), hoặc gắn môn; nếu có thì tài nguyên phải thuộc tài khoản và môn phải đúng học kỳ |
| Loại công việc và mức ưu tiên | Giá trị thuộc danh sách hợp lệ; form có giá trị mặc định. Không chọn môn mặc định Personal; có môn mặc định Assignment; ưu tiên mặc định Medium |
| Hạn hoàn thành | Tùy chọn; nếu nhập phải chuyển đổi được theo múi giờ tài khoản. Không tự thêm ràng buộc “bắt buộc hạn” hoặc “hạn phải ở tương lai” không có trong code |
| Thời gian ước lượng | Tùy chọn; nếu nhập phải là số nguyên từ 1 đến 100.000 phút |
| Giờ diễn ra sự kiện | Tùy chọn; nếu nhập phải đủ bắt đầu/kết thúc, kết thúc sau bắt đầu |
| Nhiệm vụ mới | Backend gắn chủ sở hữu từ phiên đăng nhập; mặc định chưa bắt đầu, tiến độ 0; không tự chia nhỏ hoặc tự xếp lịch khi tạo |

Form không có ô chọn “Cá nhân/Học kỳ/Môn” riêng: “phạm vi” trong sơ đồ tổng hợp lựa chọn học kỳ và môn đang có trên giao diện. Có thể giữ lựa chọn được điền sẵn theo nơi mở form.

## Kết quả thành công

Backend lưu nhiệm vụ và lịch sử tạo. Frontend chọn nhiệm vụ mới để hiển thị chi tiết, đóng biểu mẫu và tải lại dữ liệu. Không thêm ô “Thông báo tạo thành công” vào sơ đồ vì luồng này không gọi thông báo thành công riêng.

## Luồng mở rộng: có giờ sự kiện ảnh hưởng phiên tự học

Nếu giờ sự kiện mới làm ảnh hưởng các phiên tự học dự kiến, backend yêu cầu xác nhận trước khi commit. Frontend hiển thị ảnh hưởng, sinh viên có thể đồng ý hủy các phiên liên quan để tiếp tục hoặc hủy xác nhận để giữ form và chưa tạo nhiệm vụ. Đây là nghiệp vụ có thật trong `ThemAsync`/`thayDoi`, không đồng nghĩa nhiệm vụ thông thường phải kiểm tra trùng tên hoặc phải đặt lịch. Lỗi lưu, thay đổi lịch hoặc xác nhận không được đồng ý không chuyển sang kết quả thành công.

Chọn phạm vi được gộp vào bước nhập vì tạo cá nhân/chung kỳ/thuộc môn không cần ba luồng riêng trong sơ đồ cơ bản. Nếu sự kiện ảnh hưởng phiên đang học, ứng dụng có thể yêu cầu kết thúc phiên trước; không phải mọi xung đột đều được phép xác nhận hủy phiên. Chi tiết này chỉ nằm ở tình huống phụ.

## PlantUML

Giữ hai điều kiện có nội dung: chọn cách tạo và kiểm tra dữ liệu. Hai nhánh nhập có điểm nối chung bằng đường, không dùng hình thoi trống để gộp. Dữ liệu sai thì báo lỗi, chỉnh sửa và gửi lại theo cách đã chọn. Luồng sau bước lưu minh họa trường hợp thành công; lỗi lưu không được hiểu là tạo thành công. Kết thúc ở Hệ thống sau khi hiển thị nhiệm vụ mới.

```plantuml
@startuml
mainframe Tạo nhiệm vụ
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontColor black
skinparam shadowing false
skinparam ArrowColor black
skinparam activityBackgroundColor white
skinparam activityBorderColor black
skinparam activityDiamondBackgroundColor white
skinparam activityDiamondBorderColor black
skinparam conditionStyle InsideDiamond
skinparam ConditionEndStyle hline
skinparam activityStartColor black
skinparam activityEndColor black
skinparam SwimlaneBorderColor black
skinparam SwimlaneTitleBackgroundColor white
skinparam SwimlaneTitleFontColor black

|Sinh viên|
start
if (Cách tạo\nnhiệm vụ?) then (Thêm nhanh)
  :Nhập tên nhiệm vụ\nvà nhấn Thêm nhanh;
else (Qua biểu mẫu)
  :Chọn Tạo nhiệm vụ;
  |Hệ thống|
  :Hiển thị form tạo nhiệm vụ;
  |Sinh viên|
  :Nhập thông tin nhiệm vụ\nvà nhấn Lưu thay đổi;
endif

|Hệ thống|
while (Thông tin\nhợp lệ?) is (Không)
  :Thông báo lỗi nhập liệu;
  |Sinh viên|
  :Chỉnh sửa thông tin\nvà gửi lại theo cách đã chọn;
  |Hệ thống|
endwhile (Có)

:Lưu nhiệm vụ mới;
:Hiển thị nhiệm vụ vừa tạo;
stop
@enduml
```

## Căn cứ đối chiếu

- [AppLayout.tsx](../../src/layouts/AppLayout.tsx): nút Tạo nhiệm vụ.
- [HocTapPage.tsx](../../src/hoc-tap/HocTapPage.tsx): mở form, `BieuMau`, nút Lưu thay đổi, `ChonPhamVi`, `hienNhiemVuMoi`.
- [NhiemVuView.tsx](../../src/hoc-tap/NhiemVuView.tsx): `SuaNhiemVu` không có task/parent tạo nhiệm vụ gốc, trường nhập và gọi POST `/tasks`.
- [api.ts](../../src/hoc-tap/api.ts): `thayDoi`, lỗi API và xác nhận ảnh hưởng lịch.
- Backend repo `D:/study-planner-datn`: `NhiemVuRequest.cs`, `NhiemVuService.ThemAsync/KiemTra/PhamViAsync/Gan/XuLyPhienAsync`, entity `NhiemVu`.

Chỉ tạo tài liệu activity, không sửa chức năng ứng dụng.

Đã đối chiếu lại nguồn và đồng bộ code trong Markdown với file `.puml`. Chưa render ảnh cho bản sửa này; yêu cầu render qua máy chủ PlantUML trước đó không được cấp quyền, không gửi lại yêu cầu trong lượt này.

