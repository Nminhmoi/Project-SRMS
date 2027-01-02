# SRMS — Cashier / POS (Vũ)

Phạm vi **UC06, UC07, UC10** theo Form 2, Form 3, `docs/business-flows.md` và quy chuẩn giao diện **Form No.6/DD** (`03_Vu_ThuNgan`). Không chỉnh sửa module `customer` (Minh), `admin` (Thành), `backend`, `package.json` hay hợp đồng API.

## Chạy thử

Từ thư mục `frontend` (PowerShell):

```powershell
cd d:\KHMTer\Project-SRMS-main\frontend
npm run dev
```

Mở URL Vite kèm `/cashier.html` (ví dụ `http://localhost:5173/cashier.html`).

Chạy unit test logic nghiệp vụ (Node built-in test runner):

```powershell
node --test src/modules/cashier/tests/cashier.test.js
```

Build riêng cho module Cashier (không ảnh hưởng build `customer`/`admin`):

```powershell
npx vite build --config src/modules/cashier/vite.cashier.config.mjs
```

## Kịch bản kiểm tra demo

1. **UC06 — Tra cứu bàn & hóa đơn mẫu (`Bàn 05 · DH005`):** Hiển thị `1 Lẩu Thái Tomyum (19:15, 250.000đ, ⏳ Đang chế biến)`, `2 Thịt bò Mỹ (19:16, 120.000đ, ✓ Đã nấu xong)`, tổng `490.000đ`, cảnh báo vàng UC06 BR02 vì còn món đang chế biến.
2. **UC03 — Gắn / bỏ gắn thẻ thành viên:** Bật/tắt liên kết thẻ `SVIP-049` để kiểm tra điểm tạm tính (`49 điểm` ↔ `0 điểm`).
3. **UC10 — Hỗ trợ từ bàn:** Mở chuông hỗ trợ trên Header hoặc thẻ bên dưới sơ đồ bàn, bấm **Đã xử lý** cho `Bàn 03`.
4. **Thanh toán Tiền mặt & Chuyển khoản (`PaymentModal` 640px):**
   - Tiền mặt: thử mức **Test thiếu tiền (400.000đ)** để kiểm tra lỗi MS01 và khóa nút xác nhận; chọn `500.000đ` để tính tiền thừa `10.000đ`.
   - Chuyển khoản (QR): chỉ bật nút **Xác nhận thanh toán** sau khi tick xác nhận đã nhận đủ tiền (không tích hợp cổng thanh toán).
5. **Hóa đơn `BM3` (`InvoicePreviewModal` 640px):** Sau khi xác nhận, xem hóa đơn `HD005`, điểm cộng chính thức và kiểm tra `Bàn 05` đã được giải phóng về `✓ Bàn trống`.
6. **UC07 — Báo cáo cuối ngày (`EndOfDayReportPage`):** Kiểm tra cảnh báo bàn chưa thanh toán (MS01), 5 KPI, chuyển tab `BM4`, `BM5.1`, `BM5.2`, bấm **In báo cáo**.

## Cấu trúc

- `cashier.html` & `main.jsx`: entry độc lập (`/cashier.html`).
- `CashierModule.jsx`: khung Header, điều hướng, popover UC10, modal thanh toán/BM3 và toast.
- `pages/PosDashboardPage.jsx`: màn hình sơ đồ bàn & tóm tắt hóa đơn.
- `pages/EndOfDayReportPage.jsx`: màn hình báo cáo doanh thu cuối ngày (BM4/BM5.1/BM5.2).
- `components/`: `PaymentModal.jsx`, `InvoicePreviewModal.jsx`, `StatusBadge.jsx`, `CashierIcons.jsx`.
- `domain/cashierDomain.js`: các hàm thuần tính tiền, điểm thưởng, tiền thừa và BM5.1/BM5.2.
- `services/demoCashierService.js`: adapter mock in-memory (truyền qua prop `service` để thay bằng API Spring Boot sau khi nhóm chốt endpoint).
- `cashier.css`: style phạm vi `pos-root` theo token Form No.6/DD.
- `tests/cashier.test.js`: unit test Node cho domain và demo service.

## Giới hạn tích hợp / TBD

- Đây là **frontend demo** dùng dữ liệu in-memory; tải lại trang sẽ reset dữ liệu.
- Khi backend Spring Boot hoàn thiện endpoint thanh toán/báo cáo và STOMP realtime, chỉ cần thay adapter `createDemoCashierService()` bằng API client thật.
- Backend phải tự xác thực quyền Cashier theo chi nhánh, kiểm tra trạng thái phiên/hóa đơn, tính tiền/điểm và lưu giao dịch `Payment`.
