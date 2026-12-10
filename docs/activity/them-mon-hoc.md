# Activity Thêm môn học

Hai swimlane **Sinh viên – Hệ thống**. Đối chiếu giao diện, frontend/backend và quy tắc hiện tại ngày 2026-11-18. File nguồn: [them-mon-hoc.puml](them-mon-hoc.puml).

## Phạm vi và quy tắc

- Điều kiện trước: sinh viên đã đăng nhập, có học kỳ hợp lệ và dữ liệu học kỳ/môn đã tải thành công. Nếu chưa có học kỳ, trang hiện yêu cầu tạo học kỳ và liên kết Quản lý học kỳ, chưa hiển thị form; không tự tạo học kỳ trong luồng này.
- Sinh viên tự nhập môn hoặc chọn gợi ý. Chọn gợi ý điền tên, mã và tín chỉ, cho phép sửa; không tự lưu và không đổi học kỳ đang chọn. Danh sách không tự mở khi mới vào form; mở khi tương tác ô tên.
- Bắt buộc tên, tín chỉ, học kỳ; mã môn và giảng viên tùy chọn. Tên 2–200 ký tự theo tập ký tự cho phép; tín chỉ nguyên 1–30; học kỳ phải tồn tại và thuộc tài khoản. Trường tùy chọn có nhập thì vẫn phải hợp lệ.
- Không cho trùng tên hoặc mã môn trong cùng học kỳ. Kiểm tra được thực hiện trên frontend và backend; sơ đồ gộp kiểm tra dữ liệu và trùng môn vào một điều kiện, giữ riêng bước lưu.
- Sau khi bấm Tạo môn học, nếu có lỗi thì giữ nội dung để chỉnh sửa/thử lại. Môn chỉ xuất hiện trong danh sách sau khi lưu thành công. Backend kiểm tra quyền, chuẩn hóa dữ liệu và lưu; lỗi kết nối/API vẫn được web xử lý nhưng không vẽ thành nhánh riêng trong bản rút gọn.
- Thành công chọn học kỳ của môn vừa lưu, trở về danh sách môn học và hiện “Đã thêm môn học vào học kỳ.”
- Nút Hủy đưa về danh sách; sơ đồ tập trung luồng thêm hoàn tất, không triển khai riêng nhánh rời form.

## PlantUML

Bản rút gọn giữ một điều kiện **Dữ liệu hợp lệ và không trùng?**. Hình thoi chỉ dùng cho điều kiện, không có hình thoi trống gộp đường. Nhập sai/trùng quay về chỉnh sửa; dữ liệu hợp lệ đi tới lưu môn và kết quả thành công. Luồng sau bước lưu thể hiện trường hợp lưu thành công; nhánh lỗi máy chủ, mất mạng và thử lưu lại được mô tả bằng lời phía trên, không triển khai trong sơ đồ để tránh kéo dài. Chọn môn gợi ý là lựa chọn trong bước nhập, không tách nhánh riêng.




```plantuml
@startuml
mainframe Thêm môn học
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
:Chọn Thêm môn học;
|Hệ thống|
:Hiển thị form thêm môn học;
|Sinh viên|
:Nhập thông tin môn học\n(có thể chọn môn gợi ý);
:Nhấn Tạo môn học;
|Hệ thống|
while (Dữ liệu hợp lệ\nvà không trùng?) is (Không)
  :Thông báo lỗi và giữ thông tin;
  |Sinh viên|
  :Chỉnh sửa và nhấn Tạo môn học;
  |Hệ thống|
endwhile (Có)

:Lưu môn học vào học kỳ đã chọn;
:Hiển thị danh sách môn học\nvà thông báo thêm thành công;
|Sinh viên|
:Xem môn học vừa thêm;
stop
@enduml
```

## Căn cứ

- [CreateSubjectPage.tsx](../../src/pages/CreateSubjectPage.tsx): điều kiện học kỳ, điều hướng sau lưu/hủy.
- [SubjectForm.tsx](../../src/components/SubjectForm.tsx): nhập dữ liệu, chọn gợi ý, submit, giữ nội dung khi lỗi.
- [CourseNameInput.tsx](../../src/components/CourseNameInput.tsx): tìm/chọn môn gợi ý.
- [subjectValidation.ts](../../src/utils/subjectValidation.ts): trường bắt buộc, giới hạn và trùng trong học kỳ.
- [academic.ts](../../src/api/academic.ts): API thêm môn.
- Backend `D:/study-planner-datn/backend/StudyPlanner.Application/Academic/AcademicService.cs`: `CreateCourseAsync`, `SemesterAsync`, `CheckDuplicateCourseAsync`; ràng buộc request trong `Contracts.cs`.

