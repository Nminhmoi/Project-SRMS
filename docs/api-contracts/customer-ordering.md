# API hợp đồng: Gửi lượt gọi món tại bàn

Trạng thái: **đã chốt theo đề xuất của nhóm**. Hợp đồng này triển khai một lượt gửi thành một `CustomerOrder` thuộc `ServiceSession` hiện tại, theo [business-flows.md](../business-flows.md).

## Tạo order

```http
POST /api/customer/sessions/{sessionId}/orders
Content-Type: application/json
Authorization: Bearer {sessionAccessToken}
Idempotency-Key: {uuid}
```

Backend cấp một token opaque ngẫu nhiên, giới hạn cho đúng `ServiceSession`, trong kết quả của luồng mở hoặc khôi phục phiên hiện có. Màn hình bàn giữ token trong `sessionStorage`; token mất hiệu lực khi phiên đóng. `sessionId` chỉ định phiên, không thay thế token xác thực. Endpoint mở/khôi phục phiên chưa được đặt tên trong tài liệu này.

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

Sau khi transaction tạo order thành công, backend phát sự kiện STOMP `OrderCreated` tới `/topic/branches/{branchId}/orders` của chi nhánh chứa bàn. Chỉ phát sau commit; frontend khách không gọi API của module bếp và không tự tạo sự kiện realtime. Backend chỉ cho Chef đã xác thực và được phân công vào chi nhánh subscribe topic đó; không tin `branchId` do client gửi.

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

- Endpoint mở/khôi phục phiên, nơi trả `sessionAccessToken`, do luồng mở phiên trong hợp đồng API chung định nghĩa.
- Cấu hình broker, thời hạn token cụ thể và quy ước envelope STOMP dùng chung (nếu nhóm chọn envelope khác payload mẫu này).
