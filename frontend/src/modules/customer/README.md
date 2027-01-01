# Module khách tại bàn

Phụ trách: Minh.

Phạm vi: xem thực đơn tại bàn, chọn/gửi order, xem hóa đơn tạm tính và theo dõi trạng thái món theo Form 3. Quy tắc nghiệp vụ chung nằm trong [business-flows.md](../../../../docs/business-flows.md); frontend không tự quyết định giá cuối cùng hoặc trạng thái có thẩm quyền.

## Giao diện Figma

`CustomerOrderingModule.jsx` dựng bốn màn hình trong file SRMS UI Kit: thực đơn, giỏ món, theo dõi đơn tại bàn và hóa đơn tạm tính. CSS nằm cạnh component; ảnh món được lưu cục bộ trong `frontend/public/assets/`.

Module giữ giỏ món trong state giao diện. Khi tích hợp, màn cha truyền `onSubmitOrder(items)` theo [hợp đồng API gửi order](../../../../docs/api-contracts/customer-ordering.md), chỉ resolve callback sau khi backend xác nhận tạo order thành công. Màn cha chịu trách nhiệm thêm bearer token phiên và tạo/giữ `Idempotency-Key` qua retry. Nếu chưa truyền callback, nút gửi hiển thị thông báo chưa kết nối và giữ nguyên giỏ.

Props tùy chọn:

- `tableLabel`: nhãn bàn, mặc định `Bàn 05`.
- `orderCode`: mã đơn để trình bày, mặc định `DH005`.
- `menuItems`: món dạng `{ id, name, category, price, image, description, available }`; mặc định là dữ liệu mẫu từ mockup.
- `orders`: các dòng món đang có dạng `{ id, name, price, quantity, image }`.
- `onSubmitOrder`: callback nhận mảng `{ dishId, quantity }`.

Các giá và món đang hiển thị là dữ liệu mẫu của mockup; cần thay bằng dữ liệu từ backend khi chốt hợp đồng tích hợp.
