# SRMS Kitchen KDS

Giao diện bếp dành cho đầu bếp, xây dựng bằng React. Module hiện chạy độc lập
với dữ liệu demo trong bộ nhớ; chưa kết nối Spring Boot, SQL Server hoặc
WebSocket/STOMP.

## Chạy local

### Yêu cầu

- Node.js và npm theo phiên bản được ghi trong [`docs/architecture.md`](../../../../docs/architecture.md).
- Cài dependencies của frontend từ thư mục `frontend`.

### Khởi động

Mở terminal tại `Project-SRMS/frontend`:

```powershell
npm ci
npm run dev
```

Mở URL sau trên trình duyệt (đổi port nếu Vite in port khác):

```text
http://localhost:5173/src/modules/kitchen/index.html
```

Trang này mở thẳng bảng bếp. Không dùng Live Server. Entry `main.jsx` trong
thư mục kitchen chỉ khởi tạo `KitchenModule`; không thay entry của khách hoặc
admin. Dữ liệu và thao tác demo được khởi tạo lại khi tải lại trang.

## Chức năng

- **Bảng bếp:** xem món theo trạng thái, tìm theo mã đơn/bàn/tên món, lọc món
  trễ, mở chi tiết, đánh dấu hoàn tất hoặc hủy món.
- **Chi tiết đơn:** xem các món trong lượt gọi, thời điểm gọi và trạng thái;
  cập nhật từng món.
- **Thực đơn ngày:** tìm món và báo hết món/mở bán lại tại chi nhánh.
- **Lịch sử chế biến:** xem món đã hoàn tất hoặc đã hủy, thời điểm và thời lượng.
- **Mô phỏng đơn mới:** chỉ có trong adapter demo; không tạo đơn ở hệ thống khách.

Ngưỡng cảnh báo trễ mặc định là 15 phút, chỉ dùng cho giao diện demo và không
phải SLA nghiệp vụ. Có thể truyền `delayMinutes` khi mount module.

## Dữ liệu demo và quy tắc

- Chi nhánh mẫu: Quận 1. Các đơn mẫu gồm DH005, DH004 và DH006; dữ liệu được
  khai báo trong `services/demoKitchenService.js`.
- Trạng thái món `Preparing` có thể chuyển sang `Done` hoặc `Cancelled`. Trạng
  thái kết thúc không thể đổi lại.
- Báo hết món chỉ ảnh hưởng lượt gọi mới trong ngày; không đổi các đơn đã tạo.
- Thời gian lưu trong fixture theo UTC và hiển thị theo múi giờ
  `Asia/Ho_Chi_Minh`.
- Adapter demo không xác thực bảo mật và lưu dữ liệu trong bộ nhớ. Refresh trang
  sẽ khôi phục dữ liệu mẫu.

## Kiểm tra

Chạy từ thư mục `frontend`:

```powershell
node --test src/modules/kitchen/tests/kitchen.test.js
npx vite build --config src/modules/kitchen/vite.kitchen.config.mjs
```

Lệnh build dùng cấu hình riêng của kitchen và xuất vào `frontend/dist/kitchen`;
không thay đổi build mặc định của frontend.

## Cấu trúc

| Đường dẫn | Vai trò |
| --- | --- |
| `index.html`, `main.jsx` | Entry riêng để chạy Kitchen KDS bằng Vite |
| `KitchenModule.jsx` | State, điều hướng và điều phối thao tác |
| `pages/` | Các màn hình bảng bếp, chi tiết, thực đơn và lịch sử |
| `components/ui.jsx` | Thành phần giao diện dùng trong module |
| `domain/kitchenDomain.js` | Trạng thái và logic hiển thị/nghiệp vụ phía giao diện |
| `services/demoKitchenService.js` | Adapter và dữ liệu demo trong bộ nhớ |
| `kitchen.css` | Style được giới hạn trong `.srms-kitchen` |
| `tests/kitchen.test.js` | Kiểm thử logic bằng Node.js |

## Tích hợp service thật

`KitchenModule` nhận service qua prop `service`. Adapter cần cung cấp các thao
tác mà module đang gọi: `getSnapshot()`, `subscribe(listener)`,
`setItemStatus({ orderDetailId, status })` và
`setAvailability({ dishId, status })`. Adapter demo còn có
`simulateIncomingOrder()` để phục vụ trình diễn.

Khi tích hợp, service thật phải dùng phiên Chef đã xác thực, giới hạn dữ liệu
theo chi nhánh ở backend và trả snapshot theo cấu trúc module đang dùng. Backend
cần chịu trách nhiệm phân quyền, cập nhật hóa đơn khi hủy món và phát sự kiện
realtime theo hợp đồng chung. Chưa có endpoint backend riêng được định nghĩa
trong module này; không xem các hàm JavaScript trên là API HTTP.
