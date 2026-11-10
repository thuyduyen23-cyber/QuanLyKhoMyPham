# 🌿 HỆ THỐNG THÔNG TIN QUẢN LÝ KHO HÀNG MỸ PHẨM (COSMETICS WAREHOUSE MANAGEMENT SYSTEM)

> **Đồ án môn học:** Phân tích & Thiết kế Hệ thống Thông tin 
> **Nhóm thực hiện:** Nhóm 5  
> **Công nghệ chủ đạo:** Spring Boot (Java 25) • React 18 (Vite + Tailwind CSS) • MySQL 8.0 (Docker) • DBeaver • JWT Security  

---

## 📑 MỤC LỤC
1. [Yêu cầu môi trường (Prerequisites)](#1-yêu-cầu-môi-trường-prerequisites)
2. [Mô hình triển khai hệ thống (Deployment Architecture)](#2-mô-hình-triển-khai-hệ-thống-deployment-architecture)
3. [Cấu trúc phần mềm & Cây thư mục (Software Architecture)](#3-cấu-trúc-phần-mềm--cây-thư-mục-software-architecture)
4. [Thiết kế CSDL & Sơ đồ ERD Thực thể Quan hệ (Database Design & ERD)](#4-thiết-kế-csdl--sơ-đồ-erd-thực-thể-quan-hệ-database-design--erd)
5. [Cơ chế FEFO & Tự động Tách dòng Lô hàng khi Xuất kho](#5-cơ-chế-fefo--tự-động-tách-dòng-lô-hàng-khi-xuất-kho)
6. [Các bước cài đặt chi tiết (Installation Steps)](#6-các-bước-cài-đặt-chi-tiết-installation-steps)
7. [Tài khoản đăng nhập thử nghiệm (Test Accounts)](#7-tài-khoản-đăng-nhập-thử-nghiệm-test-accounts)
8. [Tài liệu hướng dẫn sử dụng nhanh (Quick User Guide)](#8-tài-liệu-hướng-dẫn-sử-dụng-nhanh-quick-user-guide)
9. [Đánh giá ưu nhược điểm & Hướng phát triển (Evaluation & Future Enhancements)](#9-đánh-giá-ưu-nhược-điểm--hướng-phát-triển)

---

## 1. Yêu cầu môi trường (Prerequisites)

Để cài đặt và vận hành hệ thống một cách trơn tru, máy tính phát triển hoặc máy chủ cần đáp ứng các tiêu chuẩn sau:

### 💻 Phần cứng tối thiểu (Hardware Requirements)
* **Bộ vi xử lý (CPU):** Intel Core i3 / AMD Ryzen 3 trở lên (khuyến nghị 4 nhân / 8 luồng để chạy mượt mà cả Docker và IDE).
* **Bộ nhớ RAM:** 
  * Tối thiểu: **4 GB RAM** (nếu chỉ chạy terminal và Docker).
  * Khuyến nghị: **8 GB - 16 GB RAM** (để chạy đồng thời Docker Desktop, Spring Boot Backend, Vite Frontend và DBeaver).
* **Dung lượng ổ cứng:** Trống tối thiểu **5 GB** (khuyến nghị sử dụng ổ cứng SSD để tốc độ build Maven, npm và khởi chạy container đạt hiệu năng cao nhất).

### 🛠️ Phần mềm & Công cụ yêu cầu (Software & Tools)
* **Hệ điều hành hỗ trợ:** 
  * Windows 10 / Windows 11 (64-bit, bật tính năng WSL 2 cho Docker).
  * macOS (hỗ trợ cả chip Intel và Apple Silicon M1/M2/M3/M4).
  * Linux (Ubuntu 20.04+, Debian, Fedora, Arch Linux...).
* **Java Development Kit (JDK):**
  * Phiên bản: **Java 25 LTS** (hỗ trợ tương thích ngược với Java 17 hoặc Java 21).
  * Biến môi trường: Đã cấu hình `JAVA_HOME` và thêm `%JAVA_HOME%\bin` vào `PATH`.
* **Node.js & Trình quản lý gói npm:**
  * Node.js: Phiên bản **v18.x LTS** hoặc **v20.x LTS** trở lên.
  * npm: Đi kèm phiên bản Node.js (tương thích npm v9.x hoặc v10.x).
* **Docker & Docker Desktop:**
  * Docker Desktop (phiên bản 4.x trở lên) tích hợp sẵn `docker-compose`.
  * Đảm bảo Docker daemon đang chạy (`Docker Desktop is running`).
* **Công cụ quản trị CSDL trực quan (GUI Database Client):**
  * **DBeaver Community** (khuyến nghị tải từ [dbeaver.io](https://dbeaver.io/)) hoặc JetBrains DataGrip / phpMyAdmin.
* **Môi trường phát triển tích hợp (IDE):**
  * Visual Studio Code (với các extensions: Spring Boot Extension Pack, Java Extension Pack, Tailwind CSS IntelliSense) hoặc IntelliJ IDEA.

---

## 2. Mô hình triển khai hệ thống (Deployment Architecture)

Hệ thống được thiết kế theo kiến trúc **Client - Server (3 tầng / 3-Tier Architecture)** phân tách hoàn toàn giữa giao diện người dùng, nghiệp vụ xử lý dữ liệu và hệ quản trị cơ sở dữ liệu.

```mermaid
flowchart TD
    subgraph Client["Trình Duyệt Người Dùng (Client Browser)"]
        UI["Giao diện Single Page Application (SPA)<br/>React 18 + Vite + Tailwind CSS<br/>Port: 5173"]
    end

    subgraph ReverseProxy["Vite Reverse Proxy (Dev Mode)"]
        Proxy["Proxy: /api/* -> localhost:8080"]
    end

    subgraph HostServer["Môi Trường Máy Chủ (Host Machine / Server)"]
        subgraph BackendService["Backend Application (Spring Boot 4.x)"]
            Sec["Spring Security + JWT Filter"]
            Ctrl["REST Controllers"]
            Svc["Business Services"]
            Repo["Spring Data JPA (Hibernate)"]
            Init["DataInitializer (Tự động nạp dữ liệu mẫu)"]
        end

        subgraph DockerEnv["Docker Container Môi Trường CSDL"]
            DB[("MySQL 8.0 Server<br/>Container: warehouse_mysql<br/>Host Port: 3307 | Container Port: 3306<br/>Database: warehouse_db")]
            PMA["(Tùy chọn) phpMyAdmin<br/>Port: 8081"]
        end

        subgraph DBTools["Công Cụ Quản Trị CSDL"]
            DBeaver["DBeaver GUI Client<br/>Kết nối localhost:3307"]
        end
    end

    UI -->|HTTP / JSON Requests| Proxy
    Proxy -->|Chuyển tiếp REST API| Sec
    Sec --> Ctrl
    Ctrl --> Svc
    Svc --> Repo
    Repo -->|JDBC Connection Pool (HikariCP)| DB
    Init -->|Khởi tạo Schema & Data ban đầu| DB
    DBeaver -.->|Truy vấn & Quản trị| DB
    PMA -.->|Quản trị Web| DB
```

### Chi tiết các thành phần trong mô hình:
1. **Cơ sở dữ liệu (Database Layer):**
   * Được đóng gói chạy biệt lập trong **Docker Container** bằng image chính thức `mysql:8.0`.
   * **Container name:** `warehouse_mysql`.
   * **Cổng giao tiếp (Port mapping):** Ánh xạ cổng `3307:3306` (Cổng host 3307 ánh xạ vào cổng 3306 bên trong container nhằm tránh xung đột với MySQL cài trực tiếp trên máy nếu có).
   * **Lưu trữ bền vững (Persistence Volume):** Sử dụng named volume `mysql_data:/var/lib/mysql` để toàn bộ dữ liệu kho hàng, sản phẩm, phiếu nhập xuất không bị mất khi container khởi động lại hoặc tắt máy.
   * **Công cụ quản trị:** Kết nối dễ dàng qua **DBeaver** (qua `localhost:3307`) hoặc giao diện web **phpMyAdmin** tại `http://localhost:8081`.

2. **Tầng máy chủ nghiệp vụ (Backend Layer - Spring Boot):**
   * Xây dựng trên nền tảng **Spring Boot 4.x / Java 25 LTS** theo mô hình RESTful API.
   * Chạy local độc lập tại cổng `http://localhost:8080` (hoặc dễ dàng đóng gói thành file `.jar` / Dockerfile để triển khai lên cloud như AWS, Render, Railway, Google Cloud Run).
   * Quản lý truy cập an toàn bằng **Spring Security + JWT (JSON Web Token)** với cơ chế Stateless Authentication và phân quyền theo vai trò (Role-Based Access Control: `ADMIN`, `MANAGER`, `STAFF`).
   * Sử dụng **Spring Data JPA** kết hợp **Hibernate** với cơ chế `spring.jpa.hibernate.ddl-auto=update` tự động sinh cấu trúc bảng theo các Entities Java.
   * Tích hợp sẵn component `DataInitializer` tự động nạp danh mục, nhà cung cấp, chi nhánh, sản phẩm, lô hàng và các tài khoản mẫu ngay lần đầu khởi chạy mà không cần nạp script SQL thủ công.

3. **Tầng giao diện người dùng (Frontend Layer - React & Vite):**
   * Xây dựng bằng **React 18**, bundler siêu tốc **Vite 6**, giao diện chuẩn CSS **Tailwind CSS** và bộ icon hiện đại **Lucide React**.
   * Chạy trên trình duyệt tại địa chỉ `http://localhost:5173`.
   * Tích hợp cấu hình **Vite Reverse Proxy** (`vite.config.js`) tự động chuyển tiếp toàn bộ cuộc gọi API bắt đầu bằng `/api/*` sang backend `http://localhost:8080`, tránh hoàn toàn vấn đề lỗi trình duyệt liên quan đến CORS (Cross-Origin Resource Sharing).

---

## 3. Cấu trúc phần mềm & Cây thư mục (Software Architecture)

Hệ thống tuân thủ nghiêm ngặt mô hình kiến trúc phân tầng (Layered Architecture):

```
WarehouseManagement/
├── docker-compose.yml              # File cấu hình khởi động MySQL 8.0 & phpMyAdmin bằng Docker
├── pom.xml                         # File cấu hình Maven (Dependencies, Plugins, Java 17)
├── mvnw / mvnw.cmd                 # Maven Wrapper khởi chạy không cần cài Maven toàn cục
│
├── src/main/java/Group5/WarehouseManagement/    # [BACKEND SOURCE CODE]
│   ├── Config/                     # Cấu hình bảo mật, CORS, Khởi tạo dữ liệu
│   │   ├── SecurityConfig.java     # Cấu hình Spring Security, PasswordEncoder, JWT Filter
│   │   ├── JwtService.java         # Tiện ích mã hóa, giải mã & kiểm tra JWT Token
│   │   └── DataInitializer.java    # Tự động nạp tài khoản, danh mục, sản phẩm, lô hàng mẫu
│   │
│   ├── Controller/                 # Tầng tiếp nhận & phản hồi HTTP REST API
│   │   ├── AuthController.java     # Đăng nhập, xác thực phiên làm việc
│   │   ├── ProductController.java  # CRUD mỹ phẩm, tìm kiếm, lọc theo trạng thái
│   │   ├── CategoryController.java # Quản lý danh mục (Skincare, Makeup, Haircare...)
│   │   ├── BatchController.java    # Quản lý số lô, hạn sử dụng, cảnh báo FEFO
│   │   ├── ImportTicketController.java # Lập phiếu nhập kho từ nhà cung cấp
│   │   ├── ExportTicketController.java # Điều phối xuất kho (bán lẻ, luân chuyển, xuất hủy)
│   │   ├── SupplierController.java # Quản lý thông tin nhà cung cấp đối tác
│   │   ├── BranchController.java   # Quản lý điểm kho chi nhánh
│   │   └── UserController.java     # Quản trị tài khoản nhân sự & hồ sơ cá nhân
│   │
│   ├── Service/                    # Tầng nghiệp vụ xử lý logic cốt lõi
│   │   ├── ProductService.java     # Logic kiểm soát số lượng tồn, cập nhật giá
│   │   ├── BatchService.java       # Thuật toán tính ngày hết hạn, sắp xếp ưu tiên FEFO
│   │   ├── ImportService.java      # Xử lý nhập kho đa lô, tự động tăng tồn kho
│   │   ├── ExportService.java      # Xử lý xuất kho, kiểm tra tồn kho khả dụng, trừ kho
│   │   └── ...
│   │
│   ├── Repository/                 # Tầng giao tiếp CSDL qua Spring Data JPA
│   │   ├── ProductRepository.java
│   │   ├── BatchRepository.java
│   │   ├── TicketRepository.java
│   │   └── ...
│   │
│   ├── Entity/                     # Tầng ánh xạ bảng CSDL (JPA Hibernate Entities)
│   │   ├── Product.java            # Bảng 'products'
│   │   ├── Category.java           # Bảng 'categories'
│   │   ├── Batch.java              # Bảng 'batches' (lô hàng, MFG, EXP, tồn lô)
│   │   ├── ImportTicket.java       # Bảng 'import_tickets' & chi tiết nhập
│   │   ├── ExportTicket.java       # Bảng 'export_tickets' & chi tiết xuất
│   │   ├── Supplier.java           # Bảng 'suppliers' (NCC mỹ phẩm)
│   │   ├── Branch.java             # Bảng 'branches' (điểm kho)
│   │   └── User.java               # Bảng 'users' (nhân sự hệ thống)
│   │
│   └── DTO/                        # Data Transfer Objects (Request / Response validation)
│       ├── Request/                # Ràng buộc dữ liệu gửi lên (@Pattern SĐT, Email có @)
│       └── Response/               # Cấu trúc dữ liệu phản hồi JSON chuẩn hóa
│
├── src/main/resources/
│   └── application.properties      # Cấu hình kết nối MySQL port 3307, JPA update, JWT key
│
└── frontend/                       # [FRONTEND SOURCE CODE - React 18 + Vite]
    ├── package.json                # Danh sách thư viện (React, Lucide, Tailwind, Vite)
    ├── vite.config.js              # Cấu hình Vite Server (port 5173, proxy /api sang 8080)
    ├── tailwind.config.js          # Bảng mã màu chủ đạo (Simple & Innisfree fresh green)
    └── src/
        ├── App.jsx                 # Bộ điều hướng màn hình chính, xử lý Header & Sidebar
        ├── index.css               # Định dạng CSS toàn cục, bo tròn, thanh cuộn tùy biến
        ├── views/                  # Màn hình chức năng nghiệp vụ
        │   ├── DashboardView.jsx   # Tổng quan kho, cảnh báo tồn tối thiểu & lô cận hạn
        │   ├── ProductsView.jsx    # Danh sách mỹ phẩm, tìm kiếm, lọc hàng ngừng bán
        │   ├── CategoriesView.jsx  # Danh mục hàng hóa
        │   ├── BatchesView.jsx     # Quản lý lô hàng, phân loại HSD theo FEFO
        │   ├── InboundView.jsx     # Quản lý & khởi tạo phiếu nhập kho, in phiếu
        │   ├── OutboundView.jsx    # Điều phối xuất kho, chọn lô ưu tiên, in phiếu
        │   ├── SuppliersView.jsx   # Quản lý nhà cung cấp (validate SĐT, email có @)
        │   ├── BranchesView.jsx    # Quản lý điểm kho chi nhánh
        │   └── UsersView.jsx       # Quản trị tài khoản & phân quyền nhân sự
        └── components/             # Các component dùng chung
            ├── LoginModal.jsx      # Modal đăng nhập hệ thống
            ├── ProfileModal.jsx    # Xem & cập nhật thông tin cá nhân / đổi mật khẩu
            └── ...
```

---

## 4. Thiết kế CSDL & Sơ đồ ERD Thực thể Quan hệ (Database Design & ERD)

Dự án áp dụng mô hình cơ sở dữ liệu quan hệ chuẩn hóa cao (3NF) để đáp ứng trọn vẹn quy trình quản lý kho mỹ phẩm chuyên nghiệp:

### 📊 4.1. Sơ đồ Thực thể Quan hệ (ERD Diagram)

```mermaid
erDiagram
    NHA_CUNG_CAP ||--o{ PHIEU_NHAP_KHO : "thuộc (0,n) - (1,1)"
    NHAN_VIEN ||--o{ PHIEU_NHAP_KHO : "lập (0,n) - (1,1)"
    NHAN_VIEN ||--o{ PHIEU_XUAT_KHO : "lập (0,n) - (1,1)"
    PHIEU_NHAP_KHO ||--|{ CHI_TIET_PHIEU_NHAP : "thuộc (1,1) - (1,n)"
    CHI_TIET_PHIEU_NHAP }o--|| SAN_PHAM : "tham chiếu (1,1) - (0,n)"
    CUA_HANG_CHI_NHANH ||--o{ PHIEU_XUAT_KHO : "thuộc (0,n) - (1,1)"
    PHIEU_XUAT_KHO ||--|{ CHI_TIET_PHIEU_XUAT : "thuộc (1,1) - (1,n)"
    CHI_TIET_PHIEU_XUAT }o--|| SAN_PHAM : "tham chiếu (1,1) - (0,n)"
```

### 📋 4.2. Danh mục các thực thể và thuộc tính chi tiết (Khớp giao diện Frontend & Backend)

| STT | Thực thể (Entity / Bảng) | Tên thuộc tính | Kiểu dữ liệu | Ràng buộc / Ý nghĩa |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Sản phẩm**<br/>(`products`) | `product_id`<br/>`sku`<br/>`product_name`<br/>`category_id`<br/>`unit`<br/>`import_price`<br/>`selling_price`<br/>`stock_quantity`<br/>`manufacture_date`<br/>`expiry_date`<br/>`min_stock`<br/>`max_stock`<br/>`status` | `BIGINT` (PK)<br/>`VARCHAR(50)`<br/>`VARCHAR(255)`<br/>`BIGINT` (FK)<br/>`VARCHAR(30)`<br/>`DECIMAL(15,2)`<br/>`DECIMAL(15,2)`<br/>`INT`<br/>`DATE`<br/>`DATE`<br/>`INT`<br/>`INT`<br/>`VARCHAR(30)` | Khóa chính tự tăng<br/>Mã SKU duy nhất (Unique)<br/>Tên mỹ phẩm chính hãng (Not null)<br/>Tham chiếu danh mục mỹ phẩm<br/>Đơn vị tính: Chai, Hộp, Thỏi, Tuýp...<br/>Giá vốn nhập hàng<br/>Giá bán lẻ niêm yết<br/>**Tồn kho hiện hành (Khởi tạo = 0, tăng qua Nhập, giảm qua Xuất)**<br/>**Ngày sản xuất (NSX)**<br/>**Hạn sử dụng (HSD)**<br/>Định mức tồn tối thiểu (Cảnh báo nhập)<br/>Định mức tồn tối đa (Tránh tồn đọng vốn)<br/>Trạng thái (`ACTIVE` / `INACTIVE`) |
| **2** | **Nhà cung cấp**<br/>(`suppliers`) | `supplier_id`<br/>`name`<br/>`contact_person`<br/>`phone`<br/>`email`<br/>`address`<br/>`status` | `BIGINT` (PK)<br/>`VARCHAR(255)`<br/>`VARCHAR(100)`<br/>`VARCHAR(20)`<br/>`VARCHAR(100)`<br/>`VARCHAR(255)`<br/>`VARCHAR(30)` | Khóa chính nhà cung cấp<br/>Tên công ty / NPP mỹ phẩm<br/>Người đại diện liên hệ<br/>**SĐT hợp lệ chuẩn Việt Nam (10 số, đầu 03/05/07/08/09)**<br/>**Email hợp lệ (bắt buộc có ký tự `@`)**<br/>Địa chỉ trụ sở công ty<br/>Trạng thái hợp tác (`ACTIVE` / `INACTIVE`) |
| **3** | **Cửa hàng chi nhánh**<br/>(`branches`) | `branch_id`<br/>`branch_name`<br/>`address`<br/>`phone`<br/>`status` | `BIGINT` (PK)<br/>`VARCHAR(100)`<br/>`VARCHAR(255)`<br/>`VARCHAR(20)`<br/>`VARCHAR(30)` | Khóa chính điểm kho chi nhánh<br/>Tên chi nhánh kho (Kho Hà Nội, Kho TP.HCM, Kho Đà Nẵng)<br/>Địa chỉ kho thực tế<br/>Hotline điểm kho<br/>Trạng thái hoạt động |
| **4** | **Nhân viên**<br/>(`users`) | `user_id`<br/>`username`<br/>`password`<br/>`full_name`<br/>`email`<br/>`phone`<br/>`role`<br/>`branch_id` | `BIGINT` (PK)<br/>`VARCHAR(50)`<br/>`VARCHAR(255)`<br/>`VARCHAR(100)`<br/>`VARCHAR(100)`<br/>`VARCHAR(20)`<br/>`VARCHAR(20)`<br/>`BIGINT` (FK) | Khóa chính nhân sự<br/>Tên đăng nhập duy nhất<br/>Mật khẩu mã hóa BCrypt<br/>Họ và tên nhân viên<br/>Email nhân viên (có `@`)<br/>Số điện thoại liên hệ<br/>Vai trò (`ADMIN`, `MANAGER`, `STAFF`)<br/>Chi nhánh kho trực thuộc |
| **5** | **Phiếu nhập kho**<br/>(`import_tickets`) | `receipt_id`<br/>`receipt_date`<br/>`supplier_id`<br/>`employee_id`<br/>`branch_id`<br/>`total_amount`<br/>`status`<br/>`notes` | `BIGINT` (PK)<br/>`DATETIME`<br/>`BIGINT` (FK)<br/>`BIGINT` (FK)<br/>`BIGINT` (FK)<br/>`DECIMAL(15,2)`<br/>`VARCHAR(30)`<br/>`TEXT` | Số chứng từ phiếu nhập<br/>Ngày giờ lập phiếu nhập<br/>Nhà cung cấp giao hàng<br/>Nhân viên thực hiện kiểm nhập<br/>Kho tiếp nhận hàng<br/>Tổng tiền thanh toán hóa đơn nhập<br/>Trạng thái phiếu (`COMPLETED`, `PENDING`)<br/>Ghi chú đợt nhập |
| **6** | **Chi tiết phiếu nhập**<br/>(`import_ticket_details`) | `id`<br/>`receipt_id`<br/>`product_id`<br/>`batch_id`<br/>`quantity`<br/>`unit_price` | `BIGINT` (PK)<br/>`BIGINT` (FK)<br/>`BIGINT` (FK)<br/>`BIGINT` (FK)<br/>`INT`<br/>`DECIMAL(15,2)` | Khóa chính dòng chi tiết nhập<br/>Thuộc phiếu nhập nào<br/>Tham chiếu sản phẩm mỹ phẩm<br/>Lô hàng tạo mới / cập nhật<br/>Số lượng nhập kho (Tăng tồn kho)<br/>Đơn giá vốn đợt nhập |
| **7** | **Phiếu xuất kho**<br/>(`export_tickets`) | `receipt_id`<br/>`receipt_date`<br/>`branch_id`<br/>`employee_id`<br/>`export_type`<br/>`total_amount`<br/>`status`<br/>`notes` | `BIGINT` (PK)<br/>`DATETIME`<br/>`BIGINT` (FK)<br/>`BIGINT` (FK)<br/>`VARCHAR(30)`<br/>`DECIMAL(15,2)`<br/>`VARCHAR(30)`<br/>`TEXT` | Số chứng từ phiếu xuất<br/>Ngày giờ lập phiếu xuất<br/>Kho xuất hàng (Cửa hàng chi nhánh)<br/>Nhân viên lập phiếu xuất<br/>Loại xuất: `SALE` (Bán sỉ/lẻ), `TRANSFER` (Chuyển kho), `DISPOSAL` (Xuất hủy)<br/>Tổng tiền giá trị xuất hàng<br/>Trạng thái phiếu (`COMPLETED`)<br/>Ghi chú giao nhận hàng |
| **8** | **Chi tiết phiếu xuất**<br/>(`export_ticket_details`) | `id`<br/>`receipt_id`<br/>`product_id`<br/>`batch_id`<br/>`quantity`<br/>`unit_price`<br/>`manufacture_date`<br/>`expiry_date` | `BIGINT` (PK)<br/>`BIGINT` (FK)<br/>`BIGINT` (FK)<br/>`BIGINT` (FK)<br/>`INT`<br/>`DECIMAL(15,2)`<br/>`DATE`<br/>`DATE` | Khóa chính dòng chi tiết xuất<br/>Thuộc phiếu xuất nào<br/>Tham chiếu sản phẩm mỹ phẩm<br/>Lô hàng xuất theo FEFO<br/>Số lượng xuất của lô này (Trừ tồn lô & trừ tồn sản phẩm)<br/>Đơn giá bán<br/>**Ngày sản xuất của lô xuất**<br/>**Hạn sử dụng của lô xuất (Hiển thị chi tiết & in trên chứng từ)** |

---

## 5. Cơ chế FEFO & Tự động Tách dòng Lô hàng khi Xuất kho

Trong ngành mỹ phẩm, việc kiểm soát hạn dùng là yêu cầu sống còn. Khi một sản phẩm được nhập về qua nhiều đợt với ngày sản xuất và hạn sử dụng khác nhau:

### 💡 Bài toán thực tế:
* Sản phẩm **Serum La Roche-Posay B5 (SKU-LAROCHE-B5)** hiện có tổng tồn kho là **85 chai**, gồm 2 lô:
  * **Lô cũ (LOT-B5-2024A):** HSD: `10/07/2025` (sắp hết hạn hơn), số lượng tồn trong lô = **20 chai**.
  * **Lô mới (LOT-B5-2025B):** HSD: `15/06/2028` (hạn xa hơn), số lượng tồn trong lô = **65 chai**.

### ⚙️ Xử lý của hệ thống:
1. Khi nhân viên tạo phiếu xuất với số lượng yêu cầu là **30 chai**:
   * Hệ thống tự động kích hoạt thuật toán **FEFO (First Expired, First Out)**, sắp xếp các lô theo `expiry_date ASC` (hạn gần nhất ưu tiên xuất trước).
   * Lô cũ chỉ còn **20 chai**, không đủ số lượng yêu cầu (30 chai).
   * Hệ thống **tự động tách thành 2 dòng chi tiết riêng biệt**:
     * **Dòng 1:** Xuất toàn bộ **20 chai** từ lô cũ `LOT-B5-2024A` (HSD: `10/07/2025`, NSX: `10/01/2024`). Tồn kho lô cũ giảm về **0**.
     * **Dòng 2:** Xuất thêm **10 chai** còn thiếu từ lô mới `LOT-B5-2025B` (HSD: `15/06/2028`, NSX: `15/06/2025`). Tồn kho lô mới giảm từ 65 xuống **55**.
   * Tổng tồn kho của sản phẩm giảm từ 85 xuống **55**.
2. **Lưu trữ CSDL:** Cả 2 dòng chi tiết đều được lưu độc lập vào bảng `export_ticket_details`, ghi rõ `batch_id`, `quantity`, `manufacture_date`, `expiry_date`.
3. **In Phiếu Xuất Kho:** Giao diện chi tiết phiếu và bản in hóa đơn (`PrintInvoiceModal`) hiển thị rành mạch 2 dòng với đầy đủ Mã Lô, NSX, HSD giúp khách hàng và thủ kho đối chiếu chính xác.

---

## 6. Các bước cài đặt chi tiết (Installation Steps)

Dưới đây là tài liệu hướng dẫn chi tiết từng bước để cài đặt và chạy hoàn chỉnh dự án trên máy tính:

### 🚀 Bước 1: Thiết lập Cơ sở dữ liệu với Docker
1. Khởi động ứng dụng **Docker Desktop** trên máy tính của bạn và đảm bảo Docker icon chuyển sang màu xanh lá (*Engine running*).
2. Mở một cửa sổ Terminal (PowerShell / Command Prompt trên Windows hoặc Terminal trên macOS/Linux).
3. Di chuyển vào thư mục gốc của dự án `WarehouseManagement`:
   ```bash
   cd WarehouseManagement
   ```
4. Chạy lệnh Docker Compose để tự động tải image và khởi động MySQL 8.0:
   ```bash
   docker-compose up -d
   ```
5. Kiểm tra trạng thái hoạt động của container:
   ```bash
   docker ps
   ```
   *Kết quả mong đợi:* Bạn sẽ thấy container `warehouse_mysql` đang chạy ở trạng thái `Up` và ánh xạ cổng `0.0.0.0:3307->3306/tcp`.
6. **(Tùy chọn) Kiểm tra qua DBeaver:**
   * Mở phần mềm **DBeaver** -> chọn **New Database Connection** -> chọn **MySQL**.
   * Nhập thông số kết nối:
     * **Host:** `localhost`
     * **Port:** `3307`
     * **Database:** `warehouse_db`
     * **Username:** `springuser`
     * **Password:** `springpassword`
   * Bấm nút **Test Connection** -> Kết nối thành công!
   > 💡 *Lưu ý quan trọng:* Bạn **không cần phải import file script `.sql` thủ công**. Backend Spring Boot đã tích hợp sẵn cơ chế Hibernate tự động tạo bảng và nạp đầy đủ danh mục, sản phẩm, lô hàng và các tài khoản mẫu ngay lần đầu khởi chạy!

---

### ⚙️ Bước 2: Cài đặt và Khởi động Backend (Spring Boot)
1. Mở thư mục dự án `WarehouseManagement` bằng **Visual Studio Code** hoặc **IntelliJ IDEA**.
2. Kiểm tra file `src/main/resources/application.properties` để chắc chắn cấu hình đang trỏ đúng vào Docker MySQL:
   ```properties
   spring.application.name=WarehouseManagement
   spring.datasource.url=jdbc:mysql://localhost:3307/warehouse_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
   spring.datasource.username=springuser
   spring.datasource.password=springpassword
   spring.jpa.hibernate.ddl-auto=update
   ```
3. Khởi động Backend bằng một trong hai cách:
   * **Cách 1 - Dùng Terminal (Khuyến nghị):**
     * Trên Windows:
       ```powershell
       .\mvnw.cmd spring-boot:run
       ```
     * Trên macOS / Linux:
       ```bash
       ./mvnw spring-boot:run
       ```
   * **Cách 2 - Dùng IDE:**
     * Mở file `src/main/java/Group5/WarehouseManagement/WarehouseManagementApplication.java` và ấn nút **Run** (biểu tượng tam giác xanh).
4. Khi màn hình console xuất hiện dòng chữ:
   ```
   Started WarehouseManagementApplication in X.XXX seconds (process running for ...)
   ```
   Backend đã khởi động thành công và đang sẵn sàng nhận lệnh tại `http://localhost:8080`.

---

### 🎨 Bước 3: Cài đặt và Khởi động Frontend (React + Vite)
1. Mở một cửa sổ Terminal **thứ hai** (giữ nguyên cửa sổ Backend đang chạy).
2. Di chuyển vào thư mục con `frontend`:
   ```bash
   cd frontend
   ```
3. Cài đặt toàn bộ các thư viện giao diện cần thiết (chỉ cần chạy lần đầu tiên):
   ```bash
   npm install (hoặc npm.cmd install)
   ```
4. Bật máy chủ phát triển Frontend:
   ```bash
   npm run dev (hoặc npm.cmd run dev)
   ```
5. Màn hình Terminal sẽ xuất hiện liên kết cục bộ:
   ```
     VITE v6.0.1  ready in 350 ms

     ➜  Local:   http://localhost:5173/
     ➜  Network: use --host to expose
   ```
6. Mở trình duyệt web bất kỳ (Google Chrome, Microsoft Edge, Firefox, Safari) và truy cập vào đường link:
   👉 **`http://localhost:5173`**

---

## 7. Tài khoản đăng nhập thử nghiệm (Test Accounts)

Hệ thống đã thiết lập sẵn bộ dữ liệu khởi tạo (**Data Initializer**) cho các tài khoản thành viên nhóm với đầy đủ 3 vai trò phân quyền:

| Tên đăng nhập (Username) | Mật khẩu (Password) | Họ tên & Chức vụ | Vai trò (Role) | Quyền hạn trong hệ thống |
| :--- | :--- | :--- | :--- | :--- |
| **`thuyduyen`** *(hoặc `admin`)* | **`thuyduyen123`** *(hoặc `admin123`)* | **Nguyễn Thị Thùy Duyên** (*Quản trị viên Hệ thống Cấp cao*) | **ADMIN** | **Toàn quyền:** Quản lý sản phẩm, danh mục, lô hàng, nhập/xuất kho, điểm kho, nhà cung cấp và **Quản trị người dùng & Phân quyền tài khoản**. |
| **`tiendat`** *(hoặc `manager`)* | **`tiendat123`** *(hoặc `manager123`)* | **Nguyễn Quốc Tiến Đạt** (*Trưởng Quản lý Vận hành Kho*) | **MANAGER** | Quản lý sản phẩm, kiểm soát lô hàng FEFO, phê duyệt và lập phiếu nhập/xuất kho, theo dõi báo cáo tồn kho tại chi nhánh. |
| **`thanhthao`** *(hoặc `staff`)* | **`thanhthao123`** *(hoặc `staff123`)* | **Nguyễn Thị Thanh Thảo** (*Chuyên viên Điều phối & Kiểm kê Kho*) | **STAFF** | Kiểm kê hàng hóa, tạo phiếu nhập kho khi hàng về, tạo phiếu xuất bán lẻ hoặc chuyển kho, in phiếu chứng từ. |
| **`maiphuong`** | **`maiphuong123`** | **Đỗ Nguyễn Mai Phương** (*Chuyên viên Nghiệp vụ Xuất Nhập Kho*) | **STAFF** | Kiểm kê hàng hóa, tạo phiếu nhập/xuất kho chi nhánh TP.HCM, in phiếu chứng từ. |

---

## 8. Tài liệu hướng dẫn sử dụng nhanh (Quick User Guide)

### 1. Đăng nhập & Chuyển đổi chi nhánh
* Nhấn nút **Đăng nhập** ở góc phải màn hình, điền username và password (ví dụ `admin` / `admin123`).
* Trên thanh Header, người dùng có thể nhấp vào biểu tượng **Điểm kho** để chuyển đổi kho làm việc giữa: *Kho Tổng Hà Nội*, *Kho TP. Hồ Chí Minh* hoặc *Kho Đà Nẵng*.

### 2. Xem Báo cáo & Cảnh báo thông minh (Dashboard)
* Khối **Cảnh báo tồn kho**: Thông báo các sản phẩm có số lượng chạm ngưỡng tối thiểu để kịp thời lên kế hoạch nhập hàng.
* Khối **Cảnh báo Lô cận hạn (FEFO)**: Liệt kê các lô mỹ phẩm còn dưới 60 ngày hết hạn hoặc đã hết hạn sử dụng để thủ kho ưu tiên xuất trước hoặc xử lý xuất hủy.

### 3. Quy trình Lập Phiếu Nhập Kho (Inbound)
1. Truy cập mục **Quản lý Nhập kho** -> Nhấn **+ Khởi tạo Phiếu Nhập**.
2. Chọn Nhà cung cấp mỹ phẩm và Điểm kho tiếp nhận.
3. Thêm các dòng sản phẩm mỹ phẩm cần nhập:
   * Điền mã lô hàng (Batch Code).
   * Chọn Ngày sản xuất (MFG) và Hạn sử dụng (EXP).
   * Nhập số lượng và đơn giá nhập.
4. Bấm **Xác nhận Nhập kho**: Hệ thống sẽ tự động cập nhật số lượng tồn kho và lưu vết lịch sử.
5. Nhấn biểu tượng máy in để **In phiếu nhập kho** theo mẫu chứng từ chuẩn.

### 4. Quy trình Điều Phối Xuất Kho (Outbound) theo nguyên tắc FEFO
1. Truy cập mục **Điều Phối Xuất Kho** -> Nhấn **+ Khởi tạo Phiếu Xuất**.
2. Chọn loại xuất: *Bán hàng thương mại*, *Chuyển kho chi nhánh* hoặc *Xuất hủy hàng hỏng/hết hạn*.
3. Chọn sản phẩm cần xuất: Hệ thống sẽ tự động hiển thị danh sách các lô hàng còn tồn theo **thứ tự ưu tiên lô có hạn sử dụng gần nhất lên đầu (FEFO)**.
4. Nhập số lượng xuất (hệ thống tự động kiểm tra đảm bảo không xuất vượt số lượng tồn khả dụng của lô).
5. Bấm **Hoàn tất Xuất kho** và in phiếu xuất giao hàng.

---

## 9. Đánh giá ưu nhược điểm & Hướng phát triển

### 🌟 Ưu điểm nổi bật (Strengths)
1. **Chuyên biệt hóa cho ngành hàng Mỹ phẩm:** Áp dụng xuất sắc thuật toán quản lý lô và hạn sử dụng theo nguyên tắc **FEFO (First Expired, First Out)**, giải quyết triệt để bài toán tồn kho hết hạn – vấn đề rủi ro lớn nhất trong bán lẻ mỹ phẩm.
2. **Kiến trúc hiện đại, tách biệt độc lập:** Áp dụng mô hình chuẩn Client - Server với Spring Boot REST API và React SPA, dễ dàng mở rộng và bảo trì mà không làm gián đoạn hệ thống.
3. **Cơ chế triển khai nhanh chóng (Containerized):** Đóng gói cơ sở dữ liệu qua Docker Compose, loại bỏ hoàn toàn các lỗi xung đột môi trường cục bộ giữa các thành viên trong nhóm phát triển.
4. **Bảo mật và phân quyền chặt chẽ:** Sử dụng chuẩn mã hóa BCrypt cho mật khẩu, phiên làm việc không trạng thái (Stateless) bằng JWT Token và phân quyền vai trò 3 cấp bậc (ADMIN - MANAGER - STAFF).
5. **Trải nghiệm người dùng cao cấp (UX/UI):** Giao diện thiết kế theo phong cách tươi mát, bo góc mềm mại, kiểm tra dữ liệu đầu vào theo thời gian thực (Real-time Validation cho SĐT chuẩn Việt Nam và Email bắt buộc có `@`).

### ⚠️ Hạn chế hiện tại (Limitations)
1. **Thiết bị ngoại vi:** Hệ thống hiện tại thao tác nhập mã sản phẩm và số lô qua bàn phím máy tính, chưa tích hợp trực tiếp luồng quét mã vạch (Barcode / QR Code scanner) bằng máy quét cầm tay chuyên dụng.
2. **Triển khai Production:** Hệ thống đang chạy tối ưu trên môi trường phát triển (Localhost), cần xây dựng thêm pipeline CI/CD (GitHub Actions) để tự động deploy lên hạ tầng Cloud Production.
3. **Kiểm kê thực tế:** Thao tác kiểm kê định kỳ vẫn dựa trên giao diện Web, chưa có ứng dụng di động gọn nhẹ để nhân viên quét mã trực tiếp tại giá kệ kho.

### 🚀 Hướng phát triển trong tương lai (Future Enhancements)
1. **Tích hợp quét Barcode / QR Code:** Hỗ trợ quét mã vạch SKU và mã vạch lô sản phẩm bằng máy quét laser hoặc camera điện thoại thông minh để tăng tốc độ xuất nhập kho lên gấp 5 lần.
2. **Xây dựng ứng dụng di động (Mobile App):** Phát triển ứng dụng Flutter hoặc React Native cho nhân viên kiểm kho thao tác cầm tay trực tiếp tại từng kệ hàng (Shelf Management).
3. **Trí tuệ nhân tạo (AI Forecasting):** Tích hợp mô hình máy học (Machine Learning) để dự báo nhu cầu tiêu thụ mỹ phẩm theo mùa và xu hướng tiêu dùng, tự động gợi ý số lượng cần đặt hàng trước 30 ngày.
4. **Mở rộng kết nối đa kênh (Omnichannel Sync):** Tích hợp Webhook đồng bộ tồn kho tự động với các sàn thương mại điện tử lớn tại Việt Nam (Shopee, TikTok Shop, Lazada, Tiki) khi có đơn hàng phát sinh.

---
