# Activity Chia nhỏ nhiệm vụ

Đối chiếu giao diện và code hiện tại ngày 2026-11-19. Tác nhân **Sinh viên**, hai swimlane **Sinh viên – Hệ thống**. Chỉ thể hiện bước nghiệp vụ cơ bản, không thêm mainframe hoặc khối skinparam theo yêu cầu.

Nguồn: [chia-nho-nhiem-vu.puml](chia-nho-nhiem-vu.puml).

## Phạm vi

- Điều kiện trước: sinh viên đăng nhập, chọn được nhiệm vụ thuộc tài khoản và đang có dữ liệu hợp lệ để thao tác.
- “Chia nhỏ nhiệm vụ” là nghiệp vụ tạo các nhiệm vụ con. Giao diện gọi thao tác này là **Thêm bước nhỏ**; không phải chuyển mô tả sang checklist hoặc cập nhật tiến độ trực tiếp.
- Có thể nhập bước nhỏ ngay trong danh sách, phần chi tiết hoặc biểu mẫu. Sơ đồ gộp các điểm nhập này vì cùng nghiệp vụ: chọn nhiệm vụ lớn, nhập bước nhỏ, kiểm tra và lưu liên kết với nhiệm vụ lớn.
- “Xác nhận thêm” tương ứng nút Thêm/Enter ở dòng nhập hoặc Lưu thay đổi ở biểu mẫu. Biểu mẫu còn cho nhập nhiều bước cùng lần lưu; không bắt buộc người dùng tạo nhiều bước trong một lần.
- Sau bước lưu là luồng thành công. Lỗi kết nối, phiên bản cũ và quyền truy cập không mở rộng thành các nhánh kỹ thuật; ứng dụng vẫn báo lỗi, giữ dữ liệu và chưa chuyển sang kết quả thành công khi có lỗi.

## Các bước nghiệp vụ chính

1. Sinh viên chọn nhiệm vụ cần chia nhỏ, chọn Thêm bước nhỏ.
2. Hệ thống hiển thị phần nhập.
3. Sinh viên nhập thông tin và xác nhận thêm.
4. Thông tin chưa hợp lệ thì báo lỗi, sinh viên sửa và gửi lại.
5. Hệ thống lưu các bước nhỏ gắn với nhiệm vụ đã chọn.
6. Hệ thống cập nhật tiến độ của nhiệm vụ lớn từ các bước con, hiển thị kết quả.

## Quy tắc liên quan

- Tên mỗi bước bắt buộc, không chỉ có khoảng trắng, tối đa 200 ký tự; không tự thêm quy tắc cấm tên bước trùng.
- Nếu dùng biểu mẫu để thêm nhiều bước thì mỗi lần từ 1 đến 100 bước. Các trường bổ sung nếu nhập phải hợp lệ, tương tự nhiệm vụ thông thường.
- Bước nhỏ giữ cùng chủ sở hữu, học kỳ và môn với nhiệm vụ lớn; không chọn một môn khác cho bước con.
- Có thể có hạn riêng hoặc kế thừa hạn của nhiệm vụ lớn khi không có hạn riêng. Luồng thêm nhanh bước nhỏ hiện có thể điền hạn mặc định, không mặc định mọi bước luôn kế thừa hạn.
- Tiến độ nhiệm vụ lớn được tổng hợp từ tiến độ các bước con trực tiếp; trạng thái được cập nhật tương ứng. Bản thân việc thêm bước không đồng nghĩa hoàn thành nhiệm vụ.
- Cây nhiệm vụ được kiểm tra để không có vòng, tối đa độ sâu 10 và 1.000 nút theo quy tắc backend; các kiểm tra này được gộp vào hợp lệ ở mức nghiệp vụ.

## Tình huống phụ: thay đổi cấu trúc hoặc ảnh hưởng lịch

Ứng dụng xem trước ảnh hưởng trước khi thêm bước nhỏ. Nếu việc chia nhỏ làm mở lại nhiệm vụ đã hoàn thành, chuyển checklist/tiến độ hiện có sang bước bảo toàn hoặc hủy phiên tự học liên quan thì cần sinh viên xác nhận. Đồng ý mới tiếp tục lưu; hủy xác nhận thì giữ phần nhập và chưa thêm bước. Nếu ảnh hưởng phiên đang học, có thể phải kết thúc phiên trước.

Khi có checklist hoặc tiến độ hiện có ở nhiệm vụ chưa chia nhỏ, hệ thống giữ phần việc đó trong bước bảo toàn như “Công việc chung” hoặc “Phần việc đã thực hiện”, tránh mất công việc đã ghi nhận. Các trường hợp này được ghi trong mô tả phụ để sơ đồ cơ bản dễ đọc; không phải hệ thống tự bỏ qua xác nhận.

## PlantUML

Bố trí phần nhập và xác nhận trước điều kiện kiểm tra ở cuối vòng `repeat`. Lỗi nằm trên đường quay lại, không có một hàng chỉnh sửa riêng như bố cục `while` trước đây. Nội dung nghiệp vụ giữ nguyên; quay lại phần nhập vẫn giữ dữ liệu đã gõ. Không thêm khối cấu hình, không dùng hình thoi trống làm điểm bắt đầu vòng lặp. Chưa render lại bản bố cục này.

```plantuml
@startuml
|Sinh viên|
start
:Chọn nhiệm vụ cần chia nhỏ;
:Chọn Thêm bước nhỏ;
|Hệ thống|
repeat :Hiển thị phần nhập bước nhỏ;
|Sinh viên|
:Nhập hoặc chỉnh sửa thông tin bước nhỏ;
:Xác nhận thêm;
|Hệ thống|
backward :Thông báo lỗi và giữ thông tin;
repeat while (Thông tin hợp lệ?) is (Không) not (Có)

:Lưu bước nhỏ vào nhiệm vụ đã chọn;
:Cập nhật tiến độ nhiệm vụ lớn;
:Hiển thị các bước nhỏ đã tạo;
stop
@enduml
```

## Căn cứ đối chiếu

- [NhiemVuView.tsx](../../src/hoc-tap/NhiemVuView.tsx): `addChildInList`, `SuaNhiemVu` khi có parent, `addChild`, `themBuocNho`.
- [HocTapPage.tsx](../../src/hoc-tap/HocTapPage.tsx): mở phần nhập, biểu mẫu và cập nhật dữ liệu sau lưu.
- [api.ts](../../src/hoc-tap/api.ts): xem trước và xác nhận ảnh hưởng.
- Backend `D:/study-planner-datn/backend/StudyPlanner.Application/HocTap/NhiemVu`: `ThemNhiemVuConRequest`, nhánh `children` trong `NhiemVuService`, `ChuanBiChiaNho`, `QuyTacCay.TongHopTienDo`.

Chỉ tạo tài liệu activity. Đã đối chiếu nguồn; chưa render ảnh trong lượt này.
