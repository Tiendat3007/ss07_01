# Spec: Đặt lịch lặp hằng tuần

## Vấn đề
Họp giao ban tuần nào cũng có mà phải đặt từng tuần.

## Phạm vi
- Làm: đặt chuỗi 2 đến 12 tuần cùng thứ, cùng giờ; hủy một buổi hoặc các buổi còn lại.
- Không làm: chọn nhiều thứ trong tuần; ngày kết thúc; sửa hàng loạt.

## Hành vi
1. Số tuần mặc định 1 (không lặp). Chuỗi lặp từ 2 đến 12 tuần.
2. Một vài tuần bị trùng: chưa đặt gì, liệt kê ngày trùng (hiện dạng `Thứ Hai, 14/12`, API trả `YYYY-MM-DD`), cho chọn "Đặt các tuần còn trống" hoặc "Thôi".
3. Mỗi buổi trong chuỗi có từ 2 buổi trở lên là một thẻ có nhãn "Lặp hằng tuần". Nếu sau khi bỏ các tuần trùng chỉ còn đúng 1 buổi trống, tạo như lịch đơn (không gắn nhãn "Lặp hằng tuần").
4. "Hủy các buổi còn lại" hủy từ buổi đang chọn về sau (`date >= ngày buổi đang chọn`); các buổi trước đó giữ nguyên.
5. *(Bổ sung)* Nếu tất cả các tuần trong chuỗi đều bị trùng (0 tuần trống), báo danh sách ngày trùng và không hiện lựa chọn "Đặt các tuần còn trống".
6. *(Bổ sung)* Không cho đặt lịch mới vào ngày đã qua (`date < hôm nay` theo ngày địa phương máy chủ); máy chủ trả lỗi 400.
7. *(Bổ sung)* Khi đổi giờ một buổi thuộc chuỗi lặp, buổi mới giữ nguyên `series_id` để vẫn thuộc chuỗi và vẫn nằm trong phạm vi "Hủy các buổi còn lại".

## Tiêu chí nghiệm thu
1. Đặt 13 tuần bị từ chối.
2. Có lịch ở tuần thứ hai, đặt 3 tuần: thấy ngày trùng và hai lựa chọn; chọn đặt tuần trống thì có 2 buổi.
3. Chuỗi 3 tuần, hủy các buổi còn lại từ tuần 2: tuần 1 còn, tuần 2 và 3 mất (buổi tuần 1 không bị ghi `cancelled_at`).
4. Đặt lịch vào ngày đã qua bị từ chối ở máy chủ.
5. Đổi giờ một buổi trong chuỗi: buổi mới vẫn hiện nhãn "Lặp hằng tuần" và giữ nguyên `series_id`.
6. Toàn bộ các tuần đều trùng: không tạo buổi nào, không hiện nút "Đặt các tuần còn trống".
