# Luồng nghiệp vụ và quy tắc dùng chung

Tài liệu này là hợp đồng nghiệp vụ tham chiếu cho frontend, backend, cơ sở dữ liệu và realtime. Nội dung đã đồng bộ theo Form 2, Form 3 và mô tả Class Diagram được nhóm duyệt. Nếu cần đổi quy tắc dưới đây, nhóm phải chốt thay đổi rồi cập nhật các tài liệu và sơ đồ liên quan trước khi triển khai.

## Phân hệ và vai trò

- **Customer:** dùng màn hình cảm ứng tại bàn để xem thực đơn, chọn và gửi món, quét hoặc đăng ký thành viên, xem tiến độ/hóa đơn tạm tính, gọi hỗ trợ và gửi đánh giá.
- **Chef:** cập nhật trạng thái phục vụ món trong ngày tại chi nhánh; tiếp nhận order; đánh dấu món hoàn tất hoặc hủy khi không thể chế biến.
- **Cashier:** tra cứu hóa đơn theo bàn, xác nhận thanh toán tiền mặt hoặc chuyển khoản thủ công, xử lý yêu cầu hỗ trợ, in hóa đơn và báo cáo.
- **Web Visitor:** xem thực đơn đang phục vụ và giá theo chi nhánh trên website công cộng.
- **Admin toàn chuỗi** (`UserAccount.branchId` không gắn chi nhánh): quản lý món và giá niêm yết toàn chuỗi, tài khoản/vai trò ở mọi chi nhánh, chi nhánh và bàn.
- **Admin chi nhánh** (`UserAccount.branchId` có giá trị): quản lý tài khoản nội bộ và bàn thuộc chi nhánh được gán; không sửa món/giá niêm yết toàn chuỗi, không quản lý chi nhánh khác hoặc tạo/sửa cấu hình chi nhánh.

Chef, Cashier và Admin dùng `UserAccount`, phân biệt bằng `role`. Chef và Cashier phải gắn với một chi nhánh. Admin không gắn chi nhánh thì có quyền toàn chuỗi; Admin gắn chi nhánh thì chỉ có phạm vi quản lý nêu trên. Customer và Web Visitor là actor, không phải lớp tài khoản nhân viên.

## Quy tắc nghiệp vụ đã chốt

### Phiên phục vụ, bàn và lượt gọi món

1. Một `ServiceSession` thuộc đúng một `DiningTable`. Mỗi bàn chỉ có tối đa một phiên chưa `Closed` tại một thời điểm. Một phiên có thể tồn tại trước khi có order đầu tiên.
2. Phiên được mở tự động khi khách bắt đầu sử dụng màn hình tại bàn đang trống. Bàn chuyển từ `Available` sang `Occupied`. Tất cả lượt gọi trong cùng lần dùng bàn đều thuộc phiên này; không mở phiên mới cho từng lượt gọi.
3. Mỗi lượt gửi tạo một `CustomerOrder` riêng, có ít nhất một `OrderDetail`. Mỗi chi tiết có số lượng lớn hơn hoặc bằng 1 và tham chiếu món đang `Available` tại chi nhánh/ngày phục vụ tương ứng.
4. Backend kiểm tra lại tình trạng món trước khi tạo order. `OrderDetail.unitPrice` lưu giá tại thời điểm gọi món; thay đổi giá niêm yết sau đó không làm đổi giá của chi tiết đã tạo.
5. Khi khách thao tác trên màn hình, hệ thống cập nhật `lastActivityTime`. Phiên `Active` không còn món hợp lệ (chưa có món hoặc mọi món đều đã hủy) sẽ tự đóng khi không hoạt động đủ **10 phút**: chuyển sang `Closed`, ghi `endTime` và `closeReason = IdleTimeout`, giải phóng bàn về `Available`, không lập hóa đơn. Phiên còn món hợp lệ chỉ đóng sau khi thanh toán thành công, với `closeReason = Paid`.
6. Phiên `PaymentPending` không nhận thêm `CustomerOrder`. Trạng thái bàn vẫn là `Occupied` cho tới khi phiên được đóng sau thanh toán.

### Trạng thái món và hủy món

1. `OrderDetail` có trạng thái `Preparing`, `Done` hoặc `Cancelled`. Món đã `Done` hoặc `Cancelled` không chuyển ngược về `Preparing`; khi đánh dấu `Done`, hệ thống ghi `readyTime`.
2. Chef có thể hủy món khi phát sinh không thể chế biến, kể cả khi phiên đang `PaymentPending`. Món hủy vẫn được lưu để thống kê, nhưng không tính vào tổng hóa đơn.
3. Trạng thái suy ra của `CustomerOrder`: tất cả chi tiết `Cancelled` thì order là `Cancelled`; tất cả chi tiết chưa hủy đều `Done` thì order là `Done`; các trường hợp còn lại là `Preparing`.
4. Nếu hủy món khi invoice còn `Unpaid`, hệ thống tính lại `totalAmount` và `pointsEarned`, rồi thông báo Cashier để xác nhận lại số tiền với khách. Invoice `Paid` không thay đổi.

### Thực đơn, giá và truy cập

1. `DailyMenuItem` xác định tình trạng phục vụ của một món tại một chi nhánh trong một ngày; mỗi bộ `(branch, dish, menuDate)` là duy nhất. Chỉ món `Available` được hiển thị để gọi tại bàn và tra cứu trên website.
2. Chef chỉ cập nhật tình trạng món trong thực đơn ngày, không thay đổi giá niêm yết. Admin quản lý món và giá niêm yết toàn chuỗi.
3. Mỗi lần Admin thay đổi giá niêm yết, hệ thống ghi `PriceHistory` gồm giá cũ, giá mới, thời điểm và tài khoản Admin thực hiện. `PriceHistory.changedBy` phải là tài khoản có role `Admin`.
4. Chỉ tài khoản `Active` mới đăng nhập được; sau xác thực, người dùng chỉ truy cập chức năng và chi nhánh được phân quyền.

### Thành viên và điểm thưởng

1. Một phiên và invoice của phiên liên kết tối đa một `Member`. Thẻ không hợp lệ hoặc tài khoản không hoạt động không được gắn vào phiên.
2. Khách có thể đăng ký thành viên tại bàn khi phiên chưa gắn thành viên; mỗi số điện thoại chỉ thuộc một tài khoản thành viên trong toàn chuỗi.
3. Trước thanh toán, hệ thống chỉ hiển thị điểm dự kiến. Điểm được tính bằng `floor(totalAmount / 10000)` VNĐ và chỉ cộng vào `Member.points` khi invoice chuyển từ `Unpaid` sang `Paid`. Không có thành viên thì điểm invoice bằng 0.
4. Hủy món khi invoice `Unpaid` làm tính lại điểm dự kiến. Sau khi invoice `Paid`, tổng tiền và điểm đã chốt không đổi.

### Hóa đơn và thanh toán

1. Mỗi `ServiceSession` có tối đa một `Invoice`. Chỉ tạo invoice khi phiên có ít nhất một món chưa bị hủy. Nếu chưa có món hợp lệ, không tạo invoice; phiên `Active` tiếp tục áp dụng quy tắc tự đóng phiên rỗng.
2. Khi Cashier bắt đầu thanh toán, hệ thống tạo invoice `Unpaid` nếu chưa có, chuyển phiên sang `PaymentPending` và khóa gọi thêm món. Nếu invoice `Unpaid` đã tồn tại, dùng lại invoice đó.
3. Invoice chỉ tính các `OrderDetail` chưa `Cancelled`. Nếu còn món `Preparing`, hệ thống cảnh báo Cashier trước khi chốt thanh toán.
4. Phương thức thanh toán trong phạm vi hiện tại là `Cash` và `BankTransfer`. Với tiền mặt, Cashier nhập số tiền khách đưa; số tiền phải đủ và tiền thừa bằng `amountReceived - totalAmount`. Với chuyển khoản, hệ thống hiển thị thông tin/QR nhận tiền; Cashier tự kiểm tra đã nhận đủ tiền rồi xác nhận trên POS. Không tích hợp trực tiếp ngân hàng hoặc cổng thanh toán.
5. Chỉ lưu `Payment` khi giao dịch thành công. Thanh toán chưa đủ hoặc chuyển khoản chưa được Cashier xác nhận đủ tiền không tạo Payment; invoice vẫn `Unpaid` và bàn vẫn `Occupied`. Lưu phương thức, thời gian, Cashier xác nhận và mã tham chiếu nếu có.
6. Mỗi invoice có tối đa một Payment thành công. Khi thanh toán thành công, invoice chuyển `Paid`, điểm thành viên được cộng (nếu có), phiên chuyển `Closed` với `closeReason = Paid`, bàn chuyển `Available`, và hệ thống in hóa đơn. Nếu in lỗi sau khi ghi nhận thanh toán, cho phép in lại; không hủy giao dịch đã thành công.

### Yêu cầu hỗ trợ và đánh giá

1. `SupportRequest` luôn thuộc một bàn và có thể không thuộc phiên nào. Nếu có `session`, `session.table` phải trùng bàn của yêu cầu.
2. Yêu cầu hỗ trợ có trạng thái `Pending`, `Resolved` hoặc `Cancelled`. Chỉ Cashier được chuyển yêu cầu sang `Resolved`; khi đó lưu `handledBy`. Yêu cầu `Pending` hoặc `Cancelled` không có `handledBy`. Yêu cầu còn `Pending` gắn với phiên chuyển sang `Cancelled` khi phiên đóng mà chưa được xử lý.
3. Hệ thống chặn yêu cầu hỗ trợ trùng từ cùng bàn trong vòng 60 giây.
4. Mỗi phiên có tối đa một `ServiceReview`. Khách chỉ gửi đánh giá khi phiên có ít nhất một món `Done`; số sao phải từ 1 đến 5, nội dung nhận xét có thể để trống.

### Báo cáo cuối ngày

1. UC07 tổng hợp hóa đơn `Paid` và lịch sử chế biến trong ngày của chi nhánh; báo cáo gồm doanh thu, BM4 theo bàn/món và BM5.1/BM5.2. Nếu còn bàn chưa thanh toán, hiển thị cảnh báo để Cashier kiểm tra.
2. BM4 ghi nhận bàn, món, số lượng gọi, thời điểm gọi và thời điểm hoàn tất để theo dõi hiệu suất bếp.
3. Tỷ lệ hoàn thành món BM5.1 = `(số món đã Done / tổng số món được gọi) × 100%`.
4. Tỷ lệ phục vụ bàn thành công BM5.2 = `(số phiên đã thanh toán trong kỳ mà 100% món gọi đều Done / tổng số phiên đã thanh toán trong kỳ) × 100%`. Không tính phiên tự đóng do `IdleTimeout`.
5. Không xóa vật lý `ServiceSession`, `CustomerOrder`, `OrderDetail` hoặc `Invoice`; giữ lịch sử để tra cứu và thống kê.

## Luồng tổng quát

1. Khách bắt đầu dùng màn hình tại bàn; hệ thống mở phiên `Active` nếu chưa có phiên mở và cập nhật hoạt động gần nhất.
2. Khách xem món `Available`, chọn món/số lượng và gửi lượt gọi. Backend kiểm tra dữ liệu, lưu order cùng giá tại thời điểm gọi và gửi thông tin đến KDS.
3. Chef cập nhật trạng thái từng món. Khi món `Done`, hệ thống ghi thời điểm hoàn tất và thông báo bàn; khi món `Cancelled`, hệ thống loại món khỏi tổng tiền và cập nhật invoice `Unpaid` nếu đã tồn tại.
4. Khách có thể gắn thẻ hoặc đăng ký thành viên, xem hóa đơn tạm tính, gọi hỗ trợ và gửi đánh giá theo các điều kiện nêu trên.
5. Khi khách yêu cầu thanh toán, Cashier tra cứu bàn. Hệ thống tạo hoặc dùng lại invoice `Unpaid`, chuyển phiên sang `PaymentPending`, rồi Cashier nhận tiền mặt hoặc xác nhận thủ công chuyển khoản.
6. Khi thanh toán đủ và được xác nhận, hệ thống lưu Payment, chuyển invoice `Paid`, cộng điểm, đóng phiên, giải phóng bàn và in hóa đơn.
7. Cuối ngày, Cashier xem/in báo cáo doanh thu và hiệu suất phục vụ theo các công thức ở trên.

## Quy ước kỹ thuật đã chốt

1. **Thao tác cập nhật `lastActivityTime`:** cập nhật theo thời gian máy chủ khi màn hình nhận thao tác chủ động của khách trong phiên, gồm mở màn hình/phiên, chuyển hoặc xem danh mục món, thêm/sửa/xóa món trong giỏ, gửi order, quét thẻ hoặc đăng ký thành viên, xem hóa đơn tạm tính, gọi hỗ trợ và gửi đánh giá. Không cập nhật theo polling, tự làm mới dữ liệu, heartbeat, thông báo realtime hay thao tác của Chef/Cashier/Admin. Chỉ phiên `Active` cần xét timeout; phiên `PaymentPending` không tự đóng.
2. **Múi giờ:** lưu các mốc thời gian nghiệp vụ (`startTime`, `endTime`, `lastActivityTime`, `orderTime`, `readyTime`, `paymentTime`, `changedAt` và `createdAt`) theo UTC. Hiển thị cho người dùng theo `Asia/Ho_Chi_Minh` (UTC+07:00). Báo cáo theo ngày/ca của chi nhánh dùng ngày giờ địa phương Việt Nam, không dùng múi giờ máy chủ để cắt ngày.
3. **Làm tròn tiền:** dùng kiểu số thập phân chính xác, không dùng floating point. Vì phạm vi hiện tại tính tiền bằng VNĐ nguyên, lưu và tính tiền ở độ chính xác 1 đồng bằng `DECIMAL(18,0)`; tính thành tiền từng dòng rồi cộng tổng, không làm tròn trung gian. Điểm thưởng dùng quy tắc đã chốt `floor(totalAmount / 10000)`.

Thời hạn tự đóng phiên rỗng là **10 phút**; chỉ phiên `Active` không còn món hợp lệ mới tự đóng khi không hoạt động đủ thời gian này. Phiên có món hợp lệ chỉ đóng khi thanh toán thành công.

## Quy ước cập nhật

Khi nhóm duyệt thay đổi một quy tắc, ghi ngày, nội dung thay đổi và người/nhóm chốt; đồng thời cập nhật Form 2, Form 3, UML/ERD và tài liệu này trước khi merge code phụ thuộc vào thay đổi đó.
