# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Đọc `docs/specs/weekly-booking.md`, `AGENTS.md` và mã nguồn `ex11/app`, lập bảng đối chiếu từng câu trong spec cùng các tình huống biên (ngày đã qua, đổi giờ một buổi trong chuỗi, trùng tất cả tuần) với hành vi thực tế của web. Xếp loại `code sai / spec sai / spec không nói`, đánh giá mức nguy hiểm và chưa sửa code. | Bảng 8 chỗ lệch trong `answers.md` kèm thứ tự ưu tiên sửa theo mức nguy hiểm cao → thấp. | Đối chiếu trực tiếp từng dòng code trong `server/index.js`, `src/BookingForm.jsx`, `src/MyBookings.jsx` với spec. |
| 2 | Bổ sung các quy tắc chưa nói rõ vào `docs/specs/weekly-booking.md` và lập kế hoạch sửa tại `docs/plans/weekly-booking-fix-plan.md` theo thứ tự ưu tiên từ cao đến thấp. | Cập nhật `docs/specs/weekly-booking.md` (thêm mục 5, 6, 7 và tiêu chí nghiệm thu 4, 5, 6) và tạo `docs/plans/weekly-booking-fix-plan.md`. | Đọc lại spec và plan, xác nhận khớp toàn bộ bảng phân loại trong `answers.md` và quy ước `AGENTS.md`. |
| 3 | Thực hiện sửa mã theo đúng kế hoạch trong `docs/plans/weekly-booking-fix-plan.md`, không xóa dòng dữ liệu trong SQLite, giữ quy ước giao diện trong `AGENTS.md`. | Sửa `server/index.js`, `src/BookingForm.jsx`, `src/MyBookings.jsx`, `src/styles.css`. | Chạy `npm run build`, gọi kiểm thử toàn bộ 6 tiêu chí nghiệm thu, kiểm tra dữ liệu bảng `bookings` bằng `npm run show:bookings` và chụp ảnh màn hình lưu trong `evidence/`. |

## 2. Quyết định đã chốt

| Tình huống | Bạn chọn | Lý do |
|---|---|---|
| Hủy "các buổi còn lại" trong chuỗi | Chỉ hủy các buổi cùng `series_id` có `date >= ngày buổi đang chọn` (`cancelled_at` được ghi, không xóa dòng). | Đúng yêu cầu của chị Linh và Hành vi 4 của spec: giữ nguyên các buổi trước đó đã họp. |
| Đổi giờ một buổi trong chuỗi lặp | Giữ nguyên `series_id` trên dòng mới tạo ra sau khi hủy dòng cũ. | Buổi đã đổi giờ vẫn hiện nhãn `"Lặp hằng tuần"` và không bị bỏ sót khi dùng `"Hủy các buổi còn lại"`. |
| Đặt lịch vào ngày đã qua | Chặn ở máy chủ (`400`, `"Không thể đặt lịch cho ngày đã qua"`). | Tránh tạo lịch vô nghĩa trong quá khứ nhưng vẫn không đụng vào dữ liệu cũ trong DB. |
| Trùng một phần / toàn bộ tuần | Trùng một phần: trả `conflicts` (ISO) + `availableCount`, UI hiện dạng `Thứ Hai, 14/12` kèm 2 nút `"Đặt các tuần còn trống"` và `"Thôi"`. Trùng tất cả: không hiện nút đặt tuần trống. Chỉ còn 1 tuần trống: lưu lịch đơn (`series_id = NULL`). | Đáp ứng Hành vi 2 của spec, đúng định dạng ngày của `AGENTS.md` và tránh tạo chuỗi 0 hoặc 1 buổi. |

## 3. Một chỗ agent làm lệch, làm thiếu hoặc tự đoán

- Lệch gì: Mã ban đầu trong `ex11/app` mắc 3 lỗi `code sai` nghiêm trọng: (1) `PATCH /api/bookings/:id/cancel?scope=following` hủy toàn bộ `series_id` mà không lọc `date >= current.date`, làm mất luôn buổi đã họp; (2) cho đặt tối đa 52 tuần thay vì 12 tuần; (3) khi trùng một phần tuần chỉ trả thông báo lỗi text dạng `DD/MM/YYYY` mà không cho chọn `"Đặt các tuần còn trống"` hoặc `"Thôi"`. Ngoài ra `reschedule` không chép `series_id` và `POST /api/bookings` không chặn ngày quá khứ.
- Phát hiện bằng cách nào: Đọc mã `server/index.js`, `src/BookingForm.jsx`, `src/MyBookings.jsx`, đối chiếu từng câu với `docs/specs/weekly-booking.md` và `AGENTS.md`, sau đó chạy thử các tình huống và kiểm tra bằng `npm run show:bookings`.
- Đã xử lý và kiểm lại ra sao: Đã chốt phân loại vào `answers.md`, bổ sung spec và plan, rồi sửa toàn bộ ở server và frontend. Kiểm lại thấy: đặt 13 tuần trả `400`, ngày quá khứ trả `400`, trùng 1 tuần trong chuỗi 3 tuần hiện danh sách ngày trùng và đặt được 2 buổi còn trống, đổi giờ buổi tuần 2 giữ nguyên `series_id`, hủy các buổi còn lại từ tuần 2 chỉ ghi `cancelled_at` cho tuần 2 và 3 (tuần 1 vẫn `cancelled_at = null` trong `npm run show:bookings`).
