# Guide

Trước khi sửa code, đọc `README.md`, `docs/business-flows.md`, `docs/architecture.md` và `CONTRIBUTING.md`.

- Xem các luồng nghiệp vụ và mô hình UML/ERD đã chốt là hợp đồng của hệ thống. Không tự đổi trạng thái, quan hệ dữ liệu, cách tính tiền/điểm hoặc quy tắc thanh toán.
- Các mục ghi `TBD` hoặc “đề xuất” chưa phải quyết định. Nếu công việc phụ thuộc vào mục đó, hỏi nhóm hoặc để nguyên trạng thái chưa chốt; không suy đoán.
- Giữ thay đổi trong phạm vi module được giao. Không chỉnh API, schema hoặc luồng của module khác nếu chưa cập nhật hợp đồng và thông báo cho nhóm.
- Khi thêm/sửa API, dữ liệu lưu trữ hoặc sự kiện realtime, cập nhật tài liệu liên quan cùng thay đổi code.
- Không thêm dependency, framework, dịch vụ ngoài hoặc cấu hình bí mật nếu chưa có lý do trong task và chưa được nhóm thống nhất.
- Trước khi kết thúc, tóm tắt file đã đổi, cách nhóm có thể kiểm tra và điểm còn phụ thuộc/TBD. Không tuyên bố đã chạy kiểm tra nếu chưa chạy.
