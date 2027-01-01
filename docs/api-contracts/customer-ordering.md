# API hợp đồng: Gửi lượt gọi món tại bàn

Trạng thái: **đã chốt theo đề xuất của nhóm**. Hợp đồng này triển khai một lượt gửi thành một `CustomerOrder` thuộc `ServiceSession` hiện tại, theo [business-flows.md](../business-flows.md).

## Mở hoặc khôi phục phiên từ màn hình tại bàn

Khách không đăng nhập. Mỗi tablet cố định được nhà hàng cấu hình một thông tin xác thực thiết bị riêng, gắn với đúng một bàn. Backend tra `tableId` từ credential; client không tự chọn bàn trong request.

```http
POST /api/customer/sessions/active
Authorization: Bearer {tableDeviceToken}
```

Request body rỗng. `tableDeviceToken` chỉ dùng để chứng minh request đến từ màn hình được cấp cho bàn đó; backend không dùng token này thay quyền truy cập phiên của khách.

- Nếu bàn chưa có phiên chưa đóng, backend tạo `ServiceSession` `Active`, ghi `startTime` và `lastActivityTime`, rồi đặt bàn thành `Occupied`. Trả `201 Created`.
- Nếu bàn đã có phiên `Active` chưa hết timeout, backend trả chính phiên đó, không tạo phiên thứ hai; cập nhật `lastActivityTime` theo thời điểm server và trả `200 OK`.
- Nếu phiên `Active` rỗng đã không hoạt động đủ 10 phút, backend đóng phiên với `closeReason = IdleTimeout`, giải phóng bàn rồi tạo phiên mới.
- Nếu bàn đang có phiên `PaymentPending`, trả `409 TABLE_SESSION_PAYMENT_PENDING`; không tạo phiên mới.

Response `200 OK` hoặc `201 Created`:

```json
{
  "sessionId": 77,
  "tableId": 5,
  "status": "Active",
  "startTime": "2026-04-14T08:30:00Z",
  "lastActivityTime": "2026-04-14T08:30:00Z",
  "sessionAccessToken": "opaque-token"
}
```

Backend cấp `sessionAccessToken` opaque, ngẫu nhiên, có quyền trong đúng phiên; token được thu hồi khi phiên đóng. Màn hình giữ token trong `sessionStorage` để khôi phục giao diện sau reload. Nhiều request mở phiên đồng thời cho cùng bàn phải được tuần tự hóa để chỉ có tối đa một phiên chưa đóng.

Admin đăng ký tablet với bàn khi cài đặt và cấu hình credential thiết bị lên tablet. Backend lưu hash credential, không lưu token rõ; khi thay máy hoặc nghi lộ token, Admin thu hồi credential cũ rồi cấp credential mới. Credential không được gửi xuống trình duyệt/thiết bị cá nhân của khách. Cách cấp ban đầu có thể thực hiện qua cấu hình cài đặt hoặc chức năng quản trị; chưa tạo endpoint quản trị riêng trong hợp đồng này.

## Tạo order

```http
POST /api/customer/sessions/{sessionId}/orders
Content-Type: application/json
Authorization: Bearer {sessionAccessToken}
Idempotency-Key: {uuid}
```

`sessionAccessToken` được nhận từ endpoint mở/khôi phục phiên ở phần trên. `sessionId` chỉ định phiên, không thay thế token xác thực.

Frontend tạo một UUID cho mỗi lần bấm gửi và gửi qua `Idempotency-Key`. Khi retry cùng một lần gửi sau timeout, frontend phải dùng lại key và body ban đầu. Backend lưu kết quả theo cặp phiên + key: cùng key/body trả lại kết quả order cũ; cùng key nhưng body khác trả `409 IDEMPOTENCY_KEY_REUSED`. Một key mới biểu thị lượt gửi mới.

Request:

```json
{
  "items": [
    { "dishId": 101, "quantity": 1 },
    { "dishId": 205, "quantity": 2 }
  ]
}
```

- `sessionId` xác định phiên phục vụ đang dùng tại bàn.
- Mỗi phần tử có `dishId` và `quantity`; số lượng phải là số nguyên lớn hơn hoặc bằng 1.
- Frontend không gửi đơn giá hoặc thành tiền. Backend lấy giá có thẩm quyền, kiểm tra món còn `Available` ở chi nhánh/ngày phục vụ của phiên và lưu `OrderDetail.unitPrice` tại thời điểm gọi.
- Backend chỉ chấp nhận phiên `Active`. Phiên `PaymentPending` hoặc `Closed` không nhận thêm order.
- Toàn request được xử lý nguyên tử: hoặc tạo một `CustomerOrder` với các `OrderDetail` hợp lệ, hoặc không tạo order nào.

Thành công: `201 Created`.

```json
{
  "orderId": 501,
  "sessionId": 77,
  "orderTime": "2026-04-14T08:30:00Z",
  "status": "Preparing",
  "items": [
    {
      "dishId": 101,
      "dishName": "Lẩu Thái Tomyum",
      "quantity": 1,
      "unitPrice": 250000,
      "status": "Preparing"
    }
  ]
}
```

`orderTime` dùng UTC. `status` của order được suy ra từ trạng thái các chi tiết theo quy tắc trong `business-flows.md`; client không tự tính trạng thái có thẩm quyền.

## Lỗi

Response lỗi dùng dạng:

```json
{
  "code": "DISH_UNAVAILABLE",
  "message": "Món không còn phục vụ. Vui lòng kiểm tra lại giỏ món."
}
```

| HTTP | `code` ví dụ | Ý nghĩa |
|---|---|---|
| `400` | `INVALID_ORDER_ITEMS` | Thiếu món, danh sách rỗng hoặc số lượng không hợp lệ. |
| `404` | `SESSION_NOT_FOUND`, `DISH_NOT_FOUND` | Không tìm thấy phiên hoặc món. |
| `409` | `SESSION_NOT_ACTIVE` | Phiên đã `PaymentPending` hoặc `Closed`. |
| `409` | `DISH_UNAVAILABLE` | Món vừa chuyển sang không phục vụ; không tạo order. |
| `401`/`403` | `SESSION_ACCESS_DENIED` | Token thiếu, hết hạn hoặc không thuộc phiên trong URL. |
| `409` | `IDEMPOTENCY_KEY_REUSED` | Key đã dùng nhưng body request lần này khác body ban đầu. |

Frontend giữ nguyên giỏ món nếu request thất bại, hiển thị `message` và cho phép khách sửa giỏ rồi gửi lại. Khi request đang chạy, khóa nút gửi để tránh double click. Nếu retry do timeout, giữ nguyên `Idempotency-Key` và body cho đến khi nhận được kết quả xác định.

## Cập nhật màn hình bếp

Broker cho giai đoạn đồ án là **Spring Simple Broker**, chạy cùng backend Spring Boot, phù hợp cấu hình một backend instance. Dùng STOMP endpoint `/ws`, application destination prefix `/app` và broker prefix `/topic`. Client không gửi `OrderCreated` vào `/app`; đây là sự kiện do backend phát.

Sau khi transaction tạo order thành công, backend phát sự kiện STOMP `OrderCreated` tới `/topic/branches/{branchId}/orders` của chi nhánh chứa bàn. Chỉ phát sau commit; frontend khách không gọi API của module bếp và không tự tạo sự kiện realtime. Khi kết nối STOMP, Chef phải xác thực; backend chỉ cho subscribe topic của chi nhánh được phân quyền và không tin `branchId` do client tự gửi.

Simple Broker không phải hàng đợi bền vững và không đồng bộ giữa nhiều backend instance. Khi KDS kết nối lại, nó phải tải danh sách order đang cần chế biến qua API để bù thông báo đã lỡ. Chỉ chuyển sang broker relay/RabbitMQ nếu nhóm triển khai nhiều backend instance hoặc có yêu cầu broker bền vững hơn.

Payload STOMP:

```json
{
  "eventId": "evt-82c1",
  "eventType": "OrderCreated",
  "orderId": 501,
  "sessionId": 77,
  "tableId": 5,
  "orderTime": "2026-04-14T08:30:00Z",
  "items": [
    {
      "orderDetailId": 9001,
      "dishId": 101,
      "dishName": "Lẩu Thái Tomyum",
      "quantity": 1,
      "status": "Preparing"
    }
  ]
}
```

Không đưa giá, token truy cập phiên hoặc dữ liệu thành viên vào sự kiện bếp. `eventId` hỗ trợ phía bếp bỏ qua sự kiện lặp nếu broker giao lại.

## Điểm còn cần chốt trước tích hợp chạy thật

- Thời hạn chính xác của `sessionAccessToken` và quy ước envelope STOMP dùng chung (nếu nhóm chọn envelope khác payload mẫu này).
