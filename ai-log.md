# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Chỉ làm Task 1 trong `docs/plans/attendees.md` theo TDD: viết test trước cho trường hợp DB cũ chưa có cột `attendees` (chạy thấy đỏ), sau đó thêm cột `attendees` cho phép `NULL` vào `server/db.js` (chạy thấy xanh); dừng ngay sau Task 1, chưa làm Task 2–6; agent không tự commit. | Đã tạo `tests/db-attendees.test.js` (đỏ → xanh) và cập nhật `server/db.js` thêm cột `attendees INTEGER` qua `CREATE TABLE` và `ALTER TABLE`. | Làm đủ 4 việc tại điểm dừng: `npm test` (`10/10` pass), `git status` & `git diff --stat` khớp Task 1, đọc `git diff`, thử trực tiếp trên `server/data.db` cũ rồi commit `5fa7510`. |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm | `npm test` | `tests 9`, `pass 9`, `fail 0` | (không có) | `f4554dd` |
| Đỏ — Task 1 | `node --test tests/db-attendees.test.js` | `tests 1`, `pass 0`, `fail 1` | `AssertionError: assert.ok(columns.includes('attendees'))` | (trước khi sửa `server/db.js`) |
| Xanh — Lô 1 (Task 1) | `npm test` | `tests 10`, `pass 10`, `fail 0` | (không có) | `5fa7510` |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| Tạo sẵn `server/data.db` từ commit gốc `f4554dd` (chưa có cột `attendees`) rồi chạy máy chủ bản mới (`5fa7510`) trên đúng tệp DB đó | `PRAGMA table_info(bookings)` có thêm `attendees`; `GET /api/bookings` trả `200` (3 lịch cũ); `POST` trả `201`; `PATCH cancel` trả `200` | Xác nhận migration tương thích ngược an toàn, lưu log vào `evidence/legacy-db-check.txt`. |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

Không thấy chỗ lệch ở Lô 1: `git status` và `git diff` chỉ chạm `server/db.js` và `tests/db-attendees.test.js`. Tuy nhiên, trong quá trình viết test trên Windows, lần chạy đầu `rmSync` gặp `EBUSY` do `migratedDb.close()` chưa nằm trong `try/finally` khi `assert` fail; đã sửa ngay bằng `try/finally` để lỗi đỏ hiển thị đúng `AssertionError`.

## 5. Giải thích bằng lời của mình

- **Test nào canh quy tắc, nó gửi gì và mong gì?**
  - `tests/db-attendees.test.js` tạo một SQLite DB tạm mang schema cũ (không có cột `attendees`) kèm 1 lịch cũ, chạy `server/db.js` trên DB đó, và kiểm tra cột `attendees` đã xuất hiện trong `PRAGMA table_info(bookings)` đồng thời dòng lịch cũ vẫn giữ nguyên `title`, `status = 'booked'` và `attendees = null` (Quy tắc 3).
- **Bộ test còn chưa canh điều gì?**
  - Chưa canh kiểm tra `attendees` là số nguyên `>= 1` và `<= capacity` (thuộc Lô 2: Task 2, 3, 4), chưa canh hiển thị ô nhập và thẻ trên giao diện web (thuộc Lô 3: Task 5, 6).
