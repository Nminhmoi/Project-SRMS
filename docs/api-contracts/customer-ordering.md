# API hợp đồng: Gửi lượt gọi món tại bàn

Trạng thái: **đã chốt theo đề xuất của nhóm**. Hợp đồng này triển khai một lượt gửi thành một `CustomerOrder` thuộc `ServiceSession` hiện tại, theo [business-flows.md](../business-flows.md).

## Tạo order

```http
POST /api/customer/sessions/{sessionId}/orders
Content-Type: application/json
```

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
| `401`/`403` | `SESSION_ACCESS_DENIED` | Thiếu hoặc không có quyền gửi order cho phiên. |

Frontend giữ nguyên giỏ món nếu request thất bại, hiển thị `message` và cho phép khách sửa giỏ rồi gửi lại. Khi request đang chạy, khóa nút gửi để tránh double click. Cơ chế idempotency cho retry sau timeout cần được backend và frontend chốt trước khi triển khai retry tự động.

## Cập nhật màn hình bếp

Sau khi transaction tạo order thành công, backend phát sự kiện STOMP `OrderCreated` tới màn hình bếp của chi nhánh tương ứng. Sự kiện chỉ được phát sau commit; frontend khách không gọi API của module bếp và không tự tạo sự kiện realtime.

Payload STOMP chi tiết và destination/topic được để lại cho hợp đồng realtime dùng chung; backend không được phát sự kiện cho order thất bại.

## Điểm còn cần chốt trước tích hợp chạy thật

- Cơ chế xác thực màn hình tại bàn và cấp quyền truy cập `sessionId`. Không xem `sessionId` tự nó là thông tin xác thực.
- Header/cơ chế idempotency để chống tạo order trùng khi client retry sau khi mất kết nối.
- Destination và payload STOMP dùng chung với module bếp.
