# Kiến trúc và công nghệ

## Trạng thái

Kiến trúc và stack dưới đây đã được nhóm thống nhất. Phiên bản công cụ và cấu hình môi trường triển khai sẽ được ghi bổ sung khi nhóm chốt.

## Kiến trúc đã chốt

- Ứng dụng web theo mô hình client–server.
- Các giao diện khách tại bàn, bếp, thu ngân, website tra cứu và back-office dùng chung backend/API và dữ liệu nghiệp vụ.
- Backend là nơi kiểm tra quyền, quy tắc nghiệp vụ, trạng thái đơn, tổng tiền và điểm thành viên. Frontend không tự quyết định dữ liệu có thẩm quyền.

## Stack đã chốt

| Phần | Công nghệ | Ghi chú |
|---|---|---|
| Frontend | React, HTML5, CSS3, JavaScript | Dùng chung cho các giao diện khách tại bàn, bếp, thu ngân, website và back-office. |
| Backend | Java, Spring Boot | Tổ chức API và nghiệp vụ theo module/layer đã thống nhất. |
| Database | Microsoft SQL Server | Dùng migration/schema script có version; không chỉ dựa vào thay đổi thủ công trên máy cá nhân. |
| Realtime | Spring WebSocket + STOMP | Phù hợp với Spring Boot để phát thông báo trạng thái đơn/món. Không ghi SignalR làm server cho Spring Boot. |
| UML/BPMN | Visual Paradigm | Sơ đồ phải đồng bộ với code và tài liệu yêu cầu. |
| UI | Figma | Dùng file SRMS UI chung và quy chuẩn giao diện nhóm. |

## Ranh giới module

- `customer`: thực đơn tại bàn, giỏ món, gửi lượt gọi, xem trạng thái và hóa đơn tạm tính.
- `kitchen`: nhận lượt gọi và cập nhật trạng thái chuẩn bị món.
- `cashier`: tra cứu đơn/hóa đơn, xác nhận thanh toán và in hóa đơn.
- `admin`: Admin toàn chuỗi quản lý tài khoản, chi nhánh, bàn, món và giá; Admin chi nhánh chỉ quản lý tài khoản và bàn thuộc chi nhánh được gán.
- `web`: tra cứu nội dung dành cho khách web theo Form 3 đã chốt.
- `shared`: kiểu dữ liệu/tiện ích chỉ đặt ở đây khi có nhiều module thật sự dùng chung.

Các module trên là ranh giới nghiệp vụ đã chốt. Tên package và cách tổ chức multi-module cần theo cấu trúc repo thực tế; không tạo module rỗng chỉ để khớp danh sách.

## Hợp đồng tích hợp

- Quy ước ID, thời gian, tiền tệ, enum trạng thái và lỗi API.
- DTO/request-response và version API.
- Các sự kiện realtime, ví dụ `OrderCreated`, `OrderStatusChanged`, `InvoicePaid`; payload không chứa dữ liệu thừa.
- Cách xác thực và phân quyền theo vai trò/chi nhánh.
- Migration, dữ liệu seed dùng chung và cách mỗi thành viên chạy local.

Hợp đồng mở/khôi phục phiên từ tablet, tạo order, token phiên, idempotency và sự kiện STOMP đã chốt trong [api-contracts/customer-ordering.md](api-contracts/customer-ordering.md). Giai đoạn đồ án dùng Spring Simple Broker một instance; quy trình cấp credential thiết bị cần được thống nhất khi triển khai môi trường. Không tự đổi endpoint hoặc payload đã ghi; nếu cần đổi, cập nhật hợp đồng và xin nhóm review trước.

## Phiên bản và môi trường

Frontend dùng **Node.js 26.13.0**, **npm 11.20.0**, **React 19.3.1** và **Vite 8.4.6**. Các dependency được ghim trong `frontend/package.json` và `frontend/package-lock.json`. Không commit secret hoặc connection string chứa thông tin thật. Phiên bản Java, build tool backend, IDE và SQL Server edition sẽ được ghi bổ sung khi nhóm chốt.
