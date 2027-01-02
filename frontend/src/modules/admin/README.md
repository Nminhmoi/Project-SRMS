# SRMS — Admin (Thành)

Phạm vi UC12, UC13, UC14, UC15 theo Form 3 và thiết kế Figma đã thực hiện; module React độc lập theo cấu trúc repo. Không thay đổi module customer của Minh, backend, schema, hợp đồng API hay dependency.

## Chạy thử

Từ thư mục gốc repo (PowerShell):

```powershell
cd frontend
npm ci
npm run dev
```

Mở đường dẫn Local mà Vite in ra, thêm `/admin.html` (ví dụ http://localhost:5173/admin.html). Trang mặc định `/` của Minh vẫn hoạt động như cũ. Phiên bản Node/npm theo tài liệu kiến trúc của nhóm. Tài khoản demo: `admin.q1` / `demo123`. Thông tin giả, không phải credential sản xuất.

```powershell
node --test src/modules/admin/tests/admin.test.js
```

Có cấu hình build riêng (không đổi build hiện tại của Minh):

```powershell
npx vite build --config src/modules/admin/vite.admin.config.mjs
```

Kết quả dự kiến: `dist/admin/`; chưa kiểm chứng Vite build trong môi trường tạo gói vì không có các dependency đã ghim trong cache.

## Kiểm tra demo

1. **UC15:** Đăng nhập mặc định. Nhập mật khẩu sai, hoặc chef.old/demo123 (tài khoản đã khóa) để kiểm tra cảnh báo. Tài khoản Chef/Cashier không được truy cập Back-Office.
2. **UC12:** Tìm/lọc món; thêm Nước suối (nhập tên ảnh hoặc chọn ảnh cục bộ); sửa giá Thịt bò Mỹ từ 120.000 thành 125.000đ, xem lịch sử giá. Xóa Nấm kim châm (xóa mềm). Xóa Lẩu Thái Tomyum hoặc Thịt bò Mỹ được chặn vì đang thuộc DH005; giữ nguyên giá gọi món cũ, tổng 490.000đ.
3. **UC13:** Tạo/sửa tài khoản, gán vai trò và chi nhánh; thử trùng username, khóa chef.q1, mở khóa chef.old. Chef/Cashier phải có một chi nhánh; Admin có thể để trống. Bộ demo áp dụng giới hạn chi nhánh cho tài khoản Admin được gán chi nhánh.
4. **UC14:** Thêm/sửa chi nhánh. Xem sơ đồ, thêm bàn, sửa mã thiết bị, xóa bàn trống; trùng mã bàn trong cùng chi nhánh hoặc trùng mã thiết bị toàn hệ thống được chặn. Không xóa Bàn 05 vì phiên đang mở.
5. Các nút Hủy, Đóng, Đăng xuất, bộ lọc và tìm kiếm đều có xử lý.

## Cấu trúc

- `AdminModule.jsx`: điều hướng, phiên đăng nhập, dialog và cập nhật state.
- `pages/`: giao diện 5 màn hình chính (Đăng nhập, món ăn, tài khoản, chi nhánh, bàn).
- `components/`: nút, badge, ô nhập, form/dialog.
- `domain/adminDomain.js`: kiểm tra dữ liệu và quy tắc nghiệp vụ demo.
- `services/demoAdminService.js`: dữ liệu mock in-memory và các hành động bất đồng bộ.
- `main.jsx`: entry độc lập.
- `admin.css`: style phạm vi Admin, theo màu và kích thước Figma.
- `tests/`: 19 test Node cho logic demo.

## Giới hạn tích hợp

Đây là **frontend demo**, không xác thực bảo mật thật. Dữ liệu nhập mới chỉ tồn tại trong bộ nhớ trình duyệt, bị reset khi tải lại trang. Ảnh 2 món mẫu dùng asset có sẵn của Minh; các món khác có hình ảnh placeholder, có thể chọn tệp để xem trước trong phiên demo. Không tải ảnh lên server; không lưu mật khẩu trong localStorage hoặc hồ sơ người dùng. Mật khẩu demo giả chỉ giữ trong bộ nhớ mock.

Service được truyền qua prop `service` của AdminModule; sau khi nhóm thống nhất API và xác thực, thay adapter mock bằng API thật. Backend phải tự kiểm tra quyền, trạng thái phiên, tính duy nhất, xóa mềm, giao dịch và lưu lịch sử giá; không tin dữ liệu kiểm tra phía frontend. Chưa tự đặt endpoint, DTO hoặc thay đổi mô hình UML/ERD. Đăng nhập liên phân hệ và chính sách quyền thực tế cần nhóm chốt khi tích hợp.

Theo quy tắc nhóm đã chốt: Admin không gắn chi nhánh quản lý toàn chuỗi; Admin gắn chi nhánh chỉ quản lý tài khoản và bàn trong phạm vi đó. Giao diện ẩn mục món/chi nhánh cho Admin chi nhánh; service demo cũng chặn sửa cấu hình toàn chuỗi.

Đã kiểm tra 19 test logic demo bằng Node.js, chưa chạy build/render giao diện bằng React do cache npm không có gói Vite đã ghim. Cần chạy `npm ci`, `npm run dev` và kiểm tra bằng trình duyệt trên máy thành viên.

