# Plan sửa lỗi và bổ sung đặt lịch lặp hằng tuần

Căn cứ phân tích tại `answers.md` và spec đã bổ sung tại `docs/specs/weekly-booking.md`.

## Thứ tự thực hiện (theo mức nguy hiểm giảm dần)

### Bước 1: Sửa hủy "các buổi còn lại" (Ưu tiên cao)
- **Tệp:** `server/index.js`, `src/MyBookings.jsx`.
- **Server:** Trong `PATCH /api/bookings/:id/cancel`, lấy cả `series_id` và `date` của buổi đang chọn. Khi `scope === 'following'` và có `series_id`, chỉ `UPDATE bookings SET cancelled_at = ? WHERE series_id = ? AND date >= ? AND cancelled_at IS NULL`.
- **Client:** Khi hủy `scope === 'following'`, chỉ loại khỏi state các buổi cùng `seriesId` có `item.date >= target.date`, giữ nguyên các buổi trước đó.

### Bước 2: Chặn số tuần lặp tối đa 12 và chặn ngày quá khứ (Ưu tiên cao)
- **Tệp:** `server/index.js`, `src/BookingForm.jsx`.
- **Server:**
  - Sửa kiểm tra `weeks`: `weeks < 1 || weeks > 12` trả `400` với `{ error: 'Số tuần lặp phải từ 1 đến 12' }`.
  - Thêm kiểm tra ngày quá khứ bằng ngày địa phương `todayLocal()`: nếu `date < todayLocal()` trả `400` với `{ error: 'Không thể đặt lịch cho ngày đã qua' }`.
- **Client:** Sửa `max="12"` trên input số tuần, đặt ngày mặc định hợp lệ không ở quá khứ.

### Bước 3: Hoàn thiện xử lý trùng một phần / toàn bộ tuần (Ưu tiên cao)
- **Tệp:** `server/index.js`, `src/BookingForm.jsx`, `src/styles.css`.
- **Server:**
  - Trong `POST /api/bookings`, nhận thêm `skipConflicts = false`.
  - Tách `dates` thành `busy` và `available`.
  - Nếu `busy.length > 0 && !skipConflicts`: trả `409` với `{ error, conflicts: busy, availableCount: available.length }`.
  - Nếu `skipConflicts && available.length === 0`: trả `409` với `{ error: 'Tất cả các tuần đều đã có người đặt', conflicts: busy, availableCount: 0 }`.
  - Chọn danh sách ngày cần tạo (`targetDates = skipConflicts ? available : dates`), chỉ cấp `seriesId = targetDates.length > 1 ? randomUUID() : null`, bọc `INSERT` trong transaction `BEGIN ... COMMIT`.
- **Client:**
  - Khi nhận `409` có `conflicts`, hiển thị danh sách ngày trùng theo định dạng `Thứ Hai, 14/12` (đúng `AGENTS.md`).
  - Nếu `availableCount > 0`, hiển thị 2 nút: `"Đặt các tuần còn trống"` (gửi lại với `skipConflicts: true`) và `"Thôi"` (đóng cảnh báo, không đặt).
  - Nếu `availableCount === 0`, chỉ báo không còn tuần nào trống và nút `"Đóng"`.

### Bước 4: Giữ `series_id` khi đổi giờ buổi trong chuỗi (Ưu tiên cao)
- **Tệp:** `server/index.js`.
- Trong `PATCH /api/bookings/:id/reschedule`, `SELECT` thêm `series_id` từ dòng cũ và `INSERT` kèm `series_id` vào dòng mới để buổi sau khi đổi giờ vẫn giữ nhãn `"Lặp hằng tuần"` và thuộc chuỗi.

### Bước 5: Kiểm chứng & ghi nhật ký
- Chạy `npm run build` để kiểm tra biên dịch.
- Chạy server + frontend, thử tất cả các tình huống trong spec gốc và spec bổ sung.
- Chạy `npm run show:bookings` để xác minh dữ liệu trong `server/data.db`.
- Chụp ảnh màn hình lưu vào `evidence/` và điền `ai-log.md`.
