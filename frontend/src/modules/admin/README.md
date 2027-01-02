# SRMS — Admin V3 (Thành)

Phạm vi UC12–UC15. Dựa trên Admin V2, commit phân quyền `52dcc82` và nhánh KDS `6a90e14`. V3 xử lý review UC14 về liên kết lịch sử và thông tin xác thực tablet. Chỉ cập nhật module Admin và hướng dẫn riêng.

## Quyền và phạm vi

Tên hiển thị Boss không phải role/API mới. Cả Boss và Admin chi nhánh dùng role `Admin`:

| Chức năng | Boss — không gắn branchId | Admin — có branchId |
| --- | --- | --- |
| Tổng quan | Toàn chuỗi | Chi nhánh được gán |
| Danh mục món và giá niêm yết, lịch sử giá (UC12) | Có | Không |
| Tạo/sửa/khóa Admin (UC13) | Có | Không |
| Tạo/sửa/khóa Chef, Cashier (UC13) | Tất cả chi nhánh | Chi nhánh được gán |
| Tạo/sửa cấu hình chi nhánh (UC14) | Có | Không |
| Thêm/sửa/ngừng sử dụng/kích hoạt bàn (UC14) | Tất cả chi nhánh | Chi nhánh được gán |
| Quản lý trạng thái credential (UC14) | Tất cả chi nhánh | Chi nhánh được gán |
| Đăng nhập (UC15) | Admin Active | Admin Active |

Quy tắc bổ sung theo yêu cầu phân cấp Boss/Admin: Admin chi nhánh không được tạo/promote/sửa/khóa Admin, kể cả Admin khác cùng chi nhánh. Boss không được tự khóa hoặc đổi vai trò/phạm vi của tài khoản đang đăng nhập. Chef và Cashier phải gắn với đúng một chi nhánh. Dữ liệu có một Boss ban đầu; hợp đồng hiện tại vẫn cho phép cấp quyền Admin toàn chuỗi, chưa ràng buộc chính xác một Boss hoặc chính xác một Admin cho mỗi chi nhánh. Đề nghị nhóm thống nhất ràng buộc này nếu cần khi triển khai backend.

UI lọc chức năng, danh sách và vai trò; service mock cũng kiểm tra lại đối tượng, role và chi nhánh, kể cả khi gọi trực tiếp. Snapshot scoped chỉ trả dữ liệu nhân viên, bàn, phiên/đơn của chi nhánh, cùng tài khoản đang đăng nhập (không trả danh mục/lịch sử giá hay Admin khác). Không trả mật khẩu trong hồ sơ người dùng.

## Chạy thử

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Mở `http://localhost:5173/admin.html` (cổng theo Vite). Node/npm theo tài liệu kiến trúc nhóm. Trang mặc định Customer và entry KDS không thay đổi.

Tài khoản kiểm tra (mật khẩu mẫu tất cả là `demo123`):

- Boss: `admin.q1` (giữ username cũ để tương thích).
- Admin Thanh Trì: `admin.thanhtri`.
- Admin Hai Bà Trưng: `admin.haibatrung`.
- Admin Tân Mai: `admin.tanmai`.

Giữ tài khoản mẫu `chef.q1`, `cashier.q1`, `chef.old` (Locked). Bổ sung Chef/Cashier cho CN002 và CN003: `chef.haibatrung`, `cashier.haibatrung`, `chef.tanmai`, `cashier.tanmai`. Chef và Cashier không được đăng nhập vào Back-Office; chưa dùng chung phiên xác thực với phân hệ tương ứng.

## Kịch bản kiểm tra

1. Đăng nhập Boss: tổng quan có 3 chi nhánh, 3 Admin chi nhánh, 24 bàn (Bàn 05 Thanh Trì đang phục vụ); xem các mục quản lý.
2. UC12: tìm/lọc món, thêm món bằng chọn ảnh, sửa giá Thịt bò Mỹ từ 120.000 thành 125.000đ; xem ô cập nhật giá và lịch sử. Giá mới là giá niêm yết chung; đơn DH005 đã gọi vẫn giữ 490.000đ. Không xóa Lẩu Thái Tomyum/Thịt bò Mỹ khi đơn còn hoạt động.
3. UC13: Boss tạo/sửa Admin chi nhánh, khóa/mở khóa; lọc theo vai trò và chi nhánh; tránh trùng username. Đăng xuất rồi thử Admin bị khóa; đăng nhập Boss để mở khóa.
4. Đăng nhập một Admin chi nhánh: chỉ thấy tổng quan, nhân viên và bàn của chi nhánh. Tạo Chef/Cashier; chi nhánh cố định, không có lựa chọn role Admin. Không có menu món/giá hoặc cấu hình chi nhánh.
5. UC14: Boss thêm/sửa chi nhánh; cả hai cấp quản lý bàn trong phạm vi. Thêm/sửa bàn, ngừng sử dụng, kích hoạt lại, lọc bàn theo trạng thái, quản lý xác thực. Không ngừng Bàn 05 khi phiên còn mở; giữ mã bàn và mã thiết bị duy nhất kể cả khi bàn ngừng sử dụng.
6. UC15: thử sai mật khẩu, tài khoản Locked, Chef/Cashier và đăng xuất.

## Kiểm tra tự động

Từ thư mục frontend:

```powershell
node --test src/modules/admin/tests/admin.test.js src/modules/kitchen/tests/kitchen.test.js
```

Đã chạy 32 test Admin (25 từ V2, trong đó cập nhật 2 test xóa bàn; thêm 7 test V3) và 18 test KDS, 50/50 đạt. Test V3: bảo toàn ID/liên kết lịch sử và unique, chặn phiên/đơn chưa đóng, kích hoạt lại không cấp lại credential tự động, cấp/rotate/revoke/cấp lại, tách metadata khỏi token/hash và mã công khai, chặn thao tác vượt quyền, bảo toàn dữ liệu khi offline.

Build riêng Admin:

```powershell
npx.cmd vite build --config src/modules/admin/vite.admin.config.mjs
```

Output dự kiến `dist/admin/`. Chưa kiểm chứng build/render trong môi trường tạo gói vì dependency đã ghim không có trong cache; kiểm tra UI trên máy thành viên trước khi merge.

## Cấu trúc và tích hợp còn lại

- `AdminModule.jsx`: phiên đăng nhập, điều hướng phân quyền, dialog, cập nhật state.
- `pages/OverviewPage.jsx` và `pages/BranchesPage.jsx`: tổng quan theo quyền, số lượng bàn theo vòng đời, lọc bàn và thao tác thiết bị.
- `components/EditDialog.jsx`: role và chi nhánh được phép cấp; chỉ nhập mã nhận diện thiết bị công khai.
- `domain/adminDomain.js`: helper chính sách quyền, validate, vòng đời bàn và thao tác credential.
- `services/demoAdminService.js`: mock in-memory, seed, kiểm tra quyền, ngừng sử dụng/kích hoạt lại và trạng thái credential.
- `admin.css`: giữ quy chuẩn Inter, #FF5722, spacing/radius và desktop; thêm style tổng quan.
- `tests/admin.test.js`: test logic và phân quyền.

Đây là frontend mock: dữ liệu nhập chỉ tồn tại trong bộ nhớ một phiên tải trang; đăng xuất/đăng nhập trong cùng trang vẫn giữ, refresh reset. Tài khoản mẫu không phải credential thật. Ảnh chọn cục bộ chưa upload server. Giá niêm yết trong service Admin chưa đồng bộ sang Customer/KDS; cần API/CSDL chung. Backend phải tự xác thực, kiểm tra quyền, phạm vi, khóa tài khoản, unique, giá/đơn, giao dịch và lưu lịch sử, không tin kiểm tra frontend. Chưa thêm role/API/DTO/schema hay thay đổi hợp đồng của nhóm. Chưa sửa Figma trong bản cập nhật code này.


## Biên bản xử lý review V3 — chờ leader duyệt tích hợp

### 1. Giữ liên kết lịch sử bàn

- Không còn phương thức xóa vật lý bàn trong Admin mock. `retireTable` chỉ đổi cờ cục bộ `isInService`, giữ nguyên table ID, branch ID, mã và các tham chiếu vào phiên/đơn. Mã bàn trong một chi nhánh và deviceCode toàn chuỗi vẫn được giữ unique kể cả bàn ngừng sử dụng.
- `Available/Occupied` vẫn là enum trạng thái phục vụ đã chốt; không thêm enum mới vào hợp đồng. `isInService` là **field của view-model mock để trình diễn đề xuất**, chưa phải cột DB/DTO đã duyệt.
- Ngừng sử dụng bị chặn nếu bàn không ở Available hoặc còn ServiceSession/CustomerOrder chưa Closed (bao gồm PaymentPending). Mock không có bảng Invoice riêng; backend phải kiểm tra hóa đơn và ràng buộc liên kết tham chiếu trong cùng giao dịch, kiểm tra cả cuộc đua mở phiên đồng thời với thao tác ngừng sử dụng.
- Kích hoạt lại bằng chính ID, không tạo bàn mới. Bàn ngừng sử dụng không được tính là bàn trống đang sử dụng. Không chỉnh sửa mã bàn/thiết bị trong lúc ngừng sử dụng.
- Cần nhóm xác nhận cách biểu diễn vòng đời bàn trong ERD, chính sách unique và đồng bộ danh sách bàn khả dụng sang Customer/Cashier. Không thay đổi backend/schema/ERD/luồng chung trong gói này.

### 2. Credential thiết bị

Theo `docs/api-contracts/customer-ordering.md`, `tableDeviceToken` trong Authorization là credential riêng của tablet cố định, không phải `deviceCode`, cũng không phải `sessionAccessToken` của phiên phục vụ. Backend lưu hash, thu hồi token cũ, cấp credential mới và cấu hình lên tablet. Hợp đồng chưa đặt endpoint quản trị credential; không sửa endpoint mở phiên hoặc order.

- Giao diện tách rõ mã nhận diện công khai và trạng thái credential. Dialog xác nhận cấp, cấp lại hoặc thu hồi. Mô phỏng `NotIssued → Issued → Revoked → Issued`; cấp lại khi đang Issued là thao tác rotate duy nhất, tăng revision. Thu hồi không tăng revision. Tất cả trạng thái/revision/thời điểm/người thực hiện là metadata mock, không phải token hoặc chứng cứ đã cấp thật.
- Seed chỉ mô phỏng Bàn 01 và Bàn 05 Thanh Trì đã cấp để kiểm thử; bàn mới/những bàn còn lại chưa cấp. Không suy ra việc cấp credential từ việc tồn tại deviceCode. Sửa mã công khai không tự thay đổi trạng thái credential.
- Chính sách an toàn đề xuất trong mock: ngừng sử dụng tự thu hồi trạng thái credential nếu đang Issued; kích hoạt lại không cấp lại tự động. Không thao tác cấp/thu hồi khi đã ngừng sử dụng. Thu hồi/rotate của bàn đang phục vụ không tự đóng phiên/đơn hoặc sửa hóa đơn; xử lý sessionAccessToken thực tế thuộc hợp đồng backend.
- Backend chịu trách nhiệm xác thực actor và phạm vi chi nhánh, sinh credential riêng và lưu hash, hủy hiệu lực credential cũ khi rotate/revoke, cấp token qua quy trình cài đặt an toàn trên tablet, ghi audit và kiểm tra bàn còn được phép mở phiên. Chưa có token thật, cơ chế cấp/kiểm tra token hoặc đồng bộ tablet trong mock. Không commit token/hash thật, không gửi chúng vào snapshot quản trị hoặc thiết bị cá nhân.
- Cần nhóm chốt cách cấp ban đầu/cấp lại, endpoint, DTO, demo metadata mapping và quyền credential khi tích hợp, đặc biệt ảnh hưởng tới phiên đang mở. Không tự đổi customer authorization contract.

### 3. Phân quyền Admin

`docs/business-flows.md` và `docs/architecture.md` trong bản KDS đã tách Admin toàn chuỗi (branchId không gắn) và Admin chi nhánh (branchId có giá trị). V2 đã áp dụng, V3 giữ nguyên và thêm guard cho retire/reactivate/credential. Boss chỉ là nhãn Admin toàn chuỗi, không thêm role mới. Chính sách bổ sung theo yêu cầu Thành: chỉ Boss cấp, sửa, khóa Admin; Admin chi nhánh chỉ thao tác Chef/Cashier và bàn thuộc chi nhánh của mình. Cần leader duyệt chi tiết chính sách và đồng bộ quyền backend trước merge; chưa sửa docs/ERD/API chung.

### File cập nhật

`AdminModule.jsx`, `admin.css`, `components/EditDialog.jsx`, `domain/adminDomain.js`, `pages/BranchesPage.jsx`, `pages/OverviewPage.jsx`, `services/demoAdminService.js`, `tests/admin.test.js`, README module và README bàn giao ở root. Không sửa file của module khác.
