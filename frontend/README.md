# Frontend

Ứng dụng React dùng chung cho khách tại bàn, bếp, thu ngân, quản trị và website, chạy bằng npm + Vite. Cấu trúc thư mục thống nhất tại [repository-structure.md](../docs/repository-structure.md).

Chạy giao diện local:

```powershell
npm install
npm run dev
```

Mở địa chỉ local mà Vite in ra trong terminal.

Các module dùng token chung tại `src/styles/srms-ui.css`; giữ palette, font Inter, focus ring và trạng thái giảm chuyển động nhất quán khi chỉnh CSS từng module.

Website công khai có entry point riêng: `http://localhost:5173/web.html`. Ba mục điều hướng là thực đơn, thành viên và hỗ trợ/đánh giá.

Build riêng website:

```powershell
npx vite build --config src/modules/web/vite.web.config.mjs
```
