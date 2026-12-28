# Bài 11 — Đặt điểm dừng ở đâu cho sáu task

## 1. Đề xuất hai cách chia lô

| Tiêu chí | Cách 1: Chia đều (2-2-2) | Cách 2: Chia theo rủi ro (1 — 2+3+4 — 5+6) |
|---|---|---|
| **Các lô & điểm dừng** | - Lô 1: Task 1, 2 (DB + hàm kiểm)<br>- Lô 2: Task 3, 4 (API đặt đơn + đặt lặp)<br>- Lô 3: Task 5, 6 (UI form + thẻ lịch) | - **Lô 1**: Task 1 (Migration cột `attendees` trên DB cũ)<br>- **Lô 2**: Task 2, 3, 4 (Hàm kiểm + API đặt đơn + API đặt lặp)<br>- **Lô 3**: Task 5, 6 (UI form Đặt phòng + thẻ "Lịch của tôi") |
| **Số lần phải kiểm** | 3 lần (sau Task 2, 4, 6) | 3 lần (sau Task 1, 4, 6) |
| **Lỗi ở task nào lan sang đâu** | - Lỗi Task 1 (DB) hoặc Task 2 (hàm kiểm) nếu không chặn sớm sẽ lan sang Task 3, 4 và làm gãy toàn bộ API.<br>- Lỗi Task 3 lan sang Task 4 và Task 5. | - Lỗi Task 1 (rủi ro cao nhất: hỏng `server/data.db` cũ) bị chặn ngay ở Điểm dừng 1 trước khi viết bất kỳ API nào.<br>- Lỗi Task 2 lan sang Task 3, 4 nhưng nằm gọn trong Lô 2 và được test API chặn trước khi lên UI (Lô 3). |
| **Lúc nào nhìn thấy web đổi** | Sau Điểm dừng 3 (hoàn thành Task 6) | Sau Điểm dừng 3 (hoàn thành Task 6) |

---

## 2. Cách được chọn, lý do và nội dung kiểm ở từng điểm dừng

- **Chọn Cách 2 (chia theo rủi ro: Lô 1 = Task 1, Lô 2 = Task 2+3+4, Lô 3 = Task 5+6)**.
- **Lý do**:
  - Task 1 đụng trực tiếp vào schema SQLite (`server/db.js`) với ràng buộc "cơ sở dữ liệu đang có lịch cũ phải chạy tiếp được". Đây là rủi ro cao nhất: nếu dùng `NOT NULL` không mặc định hoặc thiếu `ALTER TABLE`, lịch cũ sẽ lỗi ngay từ lúc khởi động. Tách riêng Task 1 thành Lô 1 giúp kiểm chứng tương thích ngược trên `server/data.db` cũ ngay lập tức, tách biệt hoàn toàn khỏi logic API và UI.

**Kiểm tra cụ thể tại từng điểm dừng:**
1. **Điểm dừng 1 (sau Task 1)**:
   - Chạy `npm test` (gồm test migration DB cũ `tests/db-attendees.test.js` và toàn bộ test gốc).
   - Xem `git status`, `git diff --stat`, `git diff` đối chiếu chỉ sửa `server/db.js` và thêm `tests/db-attendees.test.js`.
   - Thử trực tiếp trên `server/data.db` được tạo từ commit gốc: kiểm tra cột `attendees` được thêm, lịch cũ còn nguyên, xem và đặt lịch mới không lỗi.
2. **Điểm dừng 2 (sau Task 4)**:
   - Chạy `npm test` (kiểm tra hàm sức chứa, `POST /api/bookings` cả đơn lẻ và lặp tuần: từ chối `attendees < 1`, không nguyên, hoặc `> capacity`; trả `attendees` trong `GET /api/bookings`).
   - Kiểm tra `git diff` và xác nhận lịch cũ (`attendees = null`) vẫn xem và hủy được.
3. **Điểm dừng 3 (sau Task 6)**:
   - Chạy `npm test` và `npm run build`.
   - Mở web kiểm tra: nhập số người hợp lệ/vượt sức chứa trên form, xem thẻ ở "Lịch của tôi" (cả lịch mới có `attendees` và lịch cũ `attendees = null`).

---

## 3. Giao Lô 1 & Bốn việc tại Điểm dừng 1

- **Lời giao Lô 1**: Chỉ làm Task 1 trong `docs/plans/attendees.md` theo TDD (viết test trước cho DB cũ rồi mới sửa `server/db.js` thêm cột `attendees` cho phép `NULL`), dừng ngay sau Task 1, không làm Task 2–6, không tự commit.
- **Bốn việc đã làm ở Điểm dừng 1**:
  1. `npm test`: `tests 10`, `pass 10`, `fail 0` (lưu tại `evidence/test-batch1.txt`).
  2. `git status` & `git diff --stat`: chỉ thêm `tests/db-attendees.test.js` và sửa `server/db.js` (`5 insertions(+), 1 deletion(-)`), khớp hoàn toàn phạm vi Task 1.
  3. Đọc `git diff`: `CREATE TABLE` và `ALTER TABLE bookings ADD COLUMN attendees INTEGER` (cho phép `NULL`, an toàn cho dòng cũ).
  4. Commit điểm dừng tại `5fa7510` (`Checkpoint: complete Batch 1 (Task 1 - add attendees column)`).

---

## 4. Thử riêng với dữ liệu cũ (`server/data.db`)

- **Bước 1 (ở commit gốc `f4554dd`)**: Chạy `server/db.js` tạo `server/data.db` với 9 cột cũ (`id`, `room_id`, `owner`, `title`, `date`, `start_time`, `end_time`, `status`, `series_id` — chưa có `attendees`) và 3 lịch mẫu.
- **Bước 2 (ở bản mới sau Lô 1)**: Chạy `server/index.js` trên đúng tệp `server/data.db` đó:
  - Bảng `bookings` tự động có thêm cột `attendees` (tổng 10 cột), không báo lỗi.
  - `GET /api/bookings` trả `200`, đủ 3 lịch cũ (`count: 3`).
  - `POST /api/bookings` tạo lịch mới trả `201` và `PATCH /api/bookings/4/cancel` trả `200`.
- Kết quả đầy đủ lưu tại `evidence/legacy-db-check.txt`.

---

## 5. Cập nhật Plan sau Lô 1

Sau Lô 1, đã cập nhật [docs/plans/attendees.md](docs/plans/attendees.md) để bổ sung:
1. **3 điểm dừng rõ ràng** theo Cách 2 (sau Task 1, Task 4, Task 6) kèm nội dung kiểm tra tại mỗi điểm dừng.
2. **Lưu ý cho Task 3 & Task 6**: `GET /api/bookings` cần trả thêm `b.attendees`; `Task 6` (`MyBookingsView.jsx`) cần xử lý trường hợp lịch cũ có `attendees == null`; và `tests/support/app-server.js` cần bổ sung `attendees` mặc định khi Task 3 bắt buộc kiểm tra `attendees` ở `POST /api/bookings` để các test cũ không bị gãy ngoài ý muốn.
