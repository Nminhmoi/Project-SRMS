# Hướng dẫn thêm phần Thành vào Project-SRMS

Gói này chỉ chứa các file mới (không thay thế code của Minh). Giải nén ngay tại thư mục gốc Project-SRMS sao cho `frontend/admin.html` và `frontend/src/modules/admin/` xuất hiện cùng các file hiện có.

Trước khi chỉnh sửa hoặc commit, chuyển sang nhánh riêng do nhóm thống nhất (không làm trực tiếp trên nhánh của Minh). Nếu leader đồng ý lấy nhánh Minh hiện tại làm nền:

```powershell
git switch -c feature/thanh-admin
```

Nếu nhánh đã tồn tại, dùng `git switch feature/thanh-admin` (không tạo đè).

Sau khi giải nén, chạy:

```powershell
cd frontend
npm ci
npm run dev
```

Mở http://localhost:5173/admin.html (đổi cổng theo thông báo Vite). Màn hình gốc của Minh vẫn nằm ở http://localhost:5173/.

Tài khoản demo: admin.q1 / demo123. Đây không phải thông tin tài khoản thật.

Kiểm tra logic:

```powershell
node --test src/modules/admin/tests/admin.test.js
```

Chi tiết phạm vi, kịch bản kiểm tra, giới hạn tích hợp nằm ở `frontend/src/modules/admin/README.md`.

Chưa kết nối API, CSDL hoặc WebSocket; không có thao tác đẩy GitHub tự động.
