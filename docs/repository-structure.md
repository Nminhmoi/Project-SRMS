# Cấu trúc thư mục dự án

Repo dùng một ứng dụng React cho các giao diện và một ứng dụng Spring Boot cho API/nghiệp vụ. Frontend tổ chức theo phân hệ giao diện; backend tổ chức theo miền nghiệp vụ sau khi nhóm thống nhất package root và hợp đồng tích hợp.

```text
Project-SRMS/
├─ docs/
│  ├─ architecture.md
│  ├─ business-flows.md
│  └─ repository-structure.md
├─ frontend/
│  ├─ public/                      # Ảnh/font tĩnh được nhóm duyệt
│  └─ src/
│     ├─ app/                      # App shell, router, providers
│     ├─ shared/
│     │  ├─ api/                   # HTTP/realtime clients dùng chung
│     │  ├─ components/            # Component giao diện dùng chung
│     │  ├─ hooks/                 # React hooks dùng chung
│     │  └─ styles/                # Design tokens, reset, global styles
│     └─ modules/
│        ├─ customer/              # Minh: gọi món và theo dõi tại bàn
│        │  ├─ pages/
│        │  ├─ components/
│        │  ├─ domain/
│        │  └─ services/
│        ├─ kitchen/               # Nguyên: KDS và thực đơn ngày
│        ├─ cashier/               # Vũ: POS và thanh toán
│        ├─ admin/                 # Thành: Back-Office
│        └─ web/                   # An: website và tiện ích thành viên
├─ backend/
│  └─ src/
│     ├─ main/
│     │  ├─ java/                  # Package Spring Boot của nhóm
│     │  └─ resources/
│     │     └─ db/migration/       # Migration có version
│     └─ test/java/                # Test backend do nhóm bổ sung
└─ README.md
```

## Quy ước đặt mã

- Mỗi thành viên chỉ tạo file trong module được phân công; component, API client và kiểu dữ liệu dùng chung phải đặt trong `shared` sau khi nhóm thống nhất hợp đồng.
- Module frontend có thể chia `pages`, `components`, `domain` và `services`; chỉ tạo thư mục con khi bắt đầu có nội dung tương ứng.
- Backend chia package theo miền nghiệp vụ, không đặt tất cả entity/service/controller vào một package toàn cục. Tên package root và ranh giới package cụ thể chốt trước khi tạo lớp Java đầu tiên.
- Chưa thêm `package.json`, `pom.xml`, endpoint, DTO hoặc schema tại bước cấu trúc. Package manager/build tool và hợp đồng API/schema đang cần được chốt chung.
- Không tạo module rỗng chỉ để khớp cây mẫu; các thư mục phân hệ khác được tạo khi người phụ trách bắt đầu module.
