# SRMS — Admin V3 (Thành)

Bản sửa review dựa trên Admin V2 đã kiểm tra 43/43 test trên máy Thành, nền nhánh `feature/kitchen-kds` (`6a90e14`). Không đổi code Customer/KDS, dependency, schema/ERD, endpoint hay hợp đồng API dùng chung.

## Cập nhật vào repo hiện tại

1. Dừng Vite bằng Ctrl+C nếu đang chạy.
2. Đảm bảo đang ở nhánh `feature/thanh-admin-v2` (không tạo nhánh nếu đã tồn tại). Kiểm tra `git status`; sao lưu thay đổi riêng nếu có giao thoa file.
3. Giải nén ZIP V3 ngay tại thư mục gốc `Project-SRMS`, chọn ghi đè. Đây là bản **cập nhật trên V2**, không phải toàn bộ repo.
4. Chạy từ thư mục frontend:

```powershell
node --test src/modules/admin/tests/admin.test.js src/modules/kitchen/tests/kitchen.test.js
npm.cmd run dev
```

Mở http://localhost:5173/admin.html (cổng theo thông báo Vite). Nếu bạn chưa cài dependency, chạy `npm.cmd ci` trước. Sau khi kiểm tra UI, đề nghị leader review trước khi push/merge.

## Nội dung xử lý phản hồi

- Không xóa vật lý bàn. Ngừng sử dụng giữ nguyên ID, mã nhận diện, phiên và đơn đã đóng. Bàn đang có phiên hoặc đơn chưa đóng bị chặn. Kích hoạt lại dùng cùng bản ghi. Thống kê và bộ lọc phân biệt vòng đời bàn với Available/Occupied.
- `deviceCode` chỉ là mã nhận diện công khai; cấp, cấp lại, thu hồi credential qua hộp thoại xác thực riêng. V3 chỉ mô phỏng trạng thái/revision; **không sinh, hiển thị hay lưu token/hash thật trên frontend**.
- Boss và Admin chi nhánh giữ nguyên phân quyền V2. Kiểm tra quyền ở service cho các hành động mới. Theo quy trình đề xuất cục bộ, ngừng sử dụng sẽ thu hồi trạng thái credential đang cấp; kích hoạt lại không tự cấp credential.
- Hợp đồng hiện có tại `docs/api-contracts/customer-ordering.md` yêu cầu backend lưu hash credential; chưa chốt endpoint quản trị. Cần leader duyệt chính sách vòng đời bàn, quy trình quản lý credential và giới hạn cấp quyền Admin trước khi tích hợp thật. Không tự thêm field vào ERD.

## Tài khoản mẫu (mật khẩu demo123)

| Tài khoản | Quyền |
| --- | --- |
| admin.q1 | Boss — Toàn chuỗi |
| admin.thanhtri | Admin CN001 — Thanh Trì |
| admin.haibatrung | Admin CN002 — Hai Bà Trưng |
| admin.tanmai | Admin CN003 — Tân Mai |

## Test nhanh UC14

- Boss → Chi nhánh & bàn ăn → Thanh Trì → Xem sơ đồ bàn.
- Bàn 01 có trạng thái credential đã cấp trong dữ liệu mẫu. Ngừng sử dụng: bản ghi còn trong bộ lọc Ngừng sử dụng, credential chuyển Đã thu hồi. Kích hoạt lại: vẫn giữ mã bàn/thiết bị, credential vẫn thu hồi.
- Bàn 02 mặc định chưa cấp. Quản lý xác thực → Cấp credential → Cấp lại → Thu hồi → Cấp lại. Mã nhận diện không đổi qua các thao tác; không hiển thị token thật.
- Bàn 05 đang có DH005 (490.000đ) không được ngừng sử dụng.
- Admin Thanh Trì chỉ giao diện/dữ liệu bàn của Thanh Trì. Đăng xuất và đăng nhập Boss để kiểm tra dữ liệu cả chuỗi trong cùng lần tải trang.

Đã chạy 32 test Admin và 18 test KDS (50/50 đạt). Đã cập nhật hai test cũ về xóa bàn và thêm 7 test mới. Chưa chạy Vite build/render vì môi trường đóng gói không có dependency đã ghim. Các hành động trong frontend vẫn là mock in-memory; refresh reset dữ liệu. Chưa tích hợp backend hoặc thay đổi Figma. Chi tiết trong `frontend/src/modules/admin/README.md`.
