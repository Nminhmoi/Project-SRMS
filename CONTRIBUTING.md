# Quy ước đóng góp

## Trước khi code

1. Đọc `docs/business-flows.md` và `docs/architecture.md`.
2. Xác nhận issue/module, người phụ trách, UC liên quan và phần nằm ngoài phạm vi.
3. Nếu cần đổi quy tắc nghiệp vụ, API, schema hoặc trạng thái dùng chung, đề xuất trước để nhóm chốt; không âm thầm sửa riêng trong module.

## Branch và review

- Không làm trực tiếp trên `main`.
- Đặt tên branch dễ hiểu, ví dụ `feature/customer-menu`, `feature/kitchen-kds`, `fix/payment-confirmation`.
- Mỗi thay đổi nên tập trung vào một module hoặc một mục tiêu có thể review.
- Trước khi nhập vào `main`, nhờ ít nhất một thành viên khác review. Nếu nền tảng Git của nhóm chưa hỗ trợ pull request, gửi branch/commit và checklist thay đổi để leader review.

## Checklist bàn giao

- Nêu UC và luồng nghiệp vụ được triển khai.
- Liệt kê API, bảng/field hoặc sự kiện realtime đã thêm/sửa.
- Ghi rõ xử lý lỗi và các trạng thái liên quan.
- Cập nhật tài liệu khi thay đổi hợp đồng dùng chung.
- Nêu lệnh hoặc thao tác kiểm tra đã thực hiện; báo rõ nếu chưa kiểm tra được.
- Không commit mật khẩu, connection string thật, token hoặc dữ liệu cá nhân.
