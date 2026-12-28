# Kế hoạch theo TDD: ghi số người dự và không vượt sức chứa

## Quy tắc

1. Mỗi lịch có số người dự là số nguyên từ 1.
2. Số người dự không vượt sức chứa của phòng.
3. Lịch cũ chưa có số người dự vẫn xem và hủy được.

## Task & Điểm dừng (chia theo rủi ro)

| Lô | Task | Nội dung | File chính | Điểm dừng & Kiểm tra |
|---|---|---|---|---|
| Lô 1 | 1 | Thêm cột `attendees` (`INTEGER`, cho phép `NULL`) vào bảng `bookings`, cơ sở dữ liệu cũ vẫn chạy | `server/db.js`, `tests/db-attendees.test.js` | **Điểm dừng 1 (sau Task 1)**: chạy `npm test`, `git status`, `git diff`, thử trực tiếp trên `server/data.db` cũ, commit. |
| Lô 2 | 2 | Hàm kiểm số người theo sức chứa | `src/date.js` (hoặc file mới trong `src/`), test unit | — |
| Lô 2 | 3 | API đặt một lịch nhận, kiểm số người và trả thêm `b.attendees` trong `GET /api/bookings` (cập nhật default `attendees` ở `tests/support/app-server.js` nếu cần) | `server/index.js`, `tests/support/app-server.js` | — |
| Lô 2 | 4 | Đặt lặp hằng tuần cũng kiểm và lưu số người | `server/index.js`, test API | **Điểm dừng 2 (sau Task 4)**: chạy `npm test`, kiểm `git diff`, thử API với dữ liệu cũ (`attendees = null`), commit. |
| Lô 3 | 5 | Ô nhập "Số người" trên form Đặt phòng | `src/BookingForm.jsx` | — |
| Lô 3 | 6 | Hiện số người trên thẻ ở "Lịch của tôi" (bỏ qua hoặc hiển thị phù hợp khi lịch cũ có `attendees == null`) | `src/MyBookingsView.jsx` | **Điểm dừng 3 (sau Task 6)**: chạy `npm test`, `npm run build`, mở web kiểm tra form, thẻ lịch mới và lịch cũ. |
