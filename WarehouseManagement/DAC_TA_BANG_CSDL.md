# ĐẶC TẢ CHI TIẾT CÁC BẢNG CƠ SỞ DỮ LIỆU & LƯỢC ĐỒ QUAN HỆ
**Đề tài:** Hệ Thống Quản Lý Kho Hàng Mỹ Phẩm (Cosmetics Warehouse Management)  
**Cơ sở dữ liệu:** MySQL 8.0 / MariaDB (`warehouse_db`)  
**Ánh xạ thực thể:** Spring Data JPA / Hibernate (`Group5.WarehouseManagement.Entity`)

---

## I. LƯỢC ĐỒ QUAN HỆ TỔNG QUÁT (RELATIONAL SCHEMA)

1. **`branches`** (<u>**`branch_id`**</u>, `branch_name`, `address`, `phone_number`, `email`, `is_active`)
2. **`users`** (<u>**`user_id`**</u>, `username`, `staff_code`, `password`, `full_name`, `position`, `role`, `phone_number`, `citizen_id`, `email`, `is_active`, *`#branch_id`*)
3. **`suppliers`** (<u>**`id`**</u>, `name`, `phone`, `email`, `address`, `is_active`)
4. **`categories`** (<u>**`category_id`**</u>, `category_code`, `category_name`, `description`, *`#parent_id`*)
5. **`products`** (<u>**`product_id`**</u>, `sku`, `product_name`, `brand`, `unit`, `import_price`, `selling_price`, `min_stock`, `max_stock`, `stock_quantity`, `status`, `version`, *`#category_id`*)
6. **`batches`** (<u>**`batch_id`**</u>, `batch_code`, `manufacture_date`, `expiry_date`, `quantity`, `version`, *`#product_id`*)
7. **`import_tickets`** (<u>**`receipt_id`**</u>, `receipt_date`, `status`, `notes`, `total_amount`, *`#employee_id`*, *`#supplier_id`*, *`#branch_id`*)
8. **`import_ticket_details`** (<u>**`id`**</u>, `quantity`, `unit_price`, *`#receipt_id`*, *`#product_id`*, *`#batch_id`*)
9. **`export_tickets`** (<u>**`receipt_id`**</u>, `receipt_date`, `export_type`, `status`, `notes`, *`#employee_id`*, *`#branch_id`*, *`#target_branch_id`*)
10. **`export_ticket_details`** (<u>**`id`**</u>, `quantity`, `unit_price`, `manufacture_date`, `expiry_date`, *`#receipt_id`*, *`#product_id`*, *`#batch_id`*)

---

## II. ĐẶC TẢ CHI TIẾT CẤU TRÚC TỪNG BẢNG DỮ LIỆU

### 1. `branches` — Chi nhánh / Điểm kho

| Tên thuộc tính | Kiểu dữ liệu | Khóa | Null | Ràng buộc / Mặc định | Diễn giải ý nghĩa |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `branch_id` | BIGINT | PK | Không | Tự tăng (`AUTO_INCREMENT`) | Mã định danh chi nhánh / điểm kho |
| `branch_name` | VARCHAR(100) | — | Không | `UNIQUE`, Entity giới hạn 100 ký tự | Tên chi nhánh / điểm kho |
| `address` | VARCHAR(255) | — | Có | Không trùng lặp giữa các điểm kho | Địa chỉ chi nhánh / kho hàng |
| `phone_number` | VARCHAR(20) | — | Có | Không trùng lặp (10–11 chữ số, bắt đầu bằng `0`) | Số điện thoại liên hệ điểm kho |
| `email` | VARCHAR(100) | — | Có | Không trùng lặp, chuẩn định dạng `@` | Email điểm kho |
| `is_active` | BOOLEAN | — | Có | Entity/Builder khởi tạo `true` | Trạng thái hoạt động (`true`: Đang hoạt động, `false`: Tạm ngừng / Ẩn kho) |

---

### 2. `users` — Nhân viên & Tài khoản hệ thống

| Tên thuộc tính | Kiểu dữ liệu | Khóa | Null | Ràng buộc / Mặc định | Diễn giải ý nghĩa |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `user_id` | BIGINT | PK | Không | Tự tăng (`AUTO_INCREMENT`) | Mã định danh người dùng |
| `username` | VARCHAR(255) | — | Không | `UNIQUE` | Tên đăng nhập hệ thống |
| `staff_code` | VARCHAR(30) | — | Có | Sinh tự động theo vai trò (`NV-ADMIN-00`, `NV-MGR-xx`, `NV-STAFF-xx`) | Mã định danh nhân sự đồng bộ theo vai trò |
| `password` | VARCHAR(255) | — | Không | Mã hóa `BCryptPasswordEncoder` | Mật khẩu đăng nhập đã băm bảo mật |
| `full_name` | VARCHAR(255) | — | Có | 3–50 ký tự, tối thiểu 2 từ | Họ và tên nhân sự |
| `position` | VARCHAR(255) | — | Có | — | Chức vụ công tác tại kho |
| `role` | VARCHAR(255) | — | Có | `ADMIN`, `MANAGER`, `STAFF` (Duy nhất 1 `ADMIN`) | Vai trò phân quyền truy cập hệ thống |
| `phone_number` | VARCHAR(20) | — | Có | `UNIQUE` (10 chữ số, bắt đầu bằng `0`) | Số điện thoại liên hệ của nhân viên |
| `citizen_id` | VARCHAR(20) | — | Có | `UNIQUE` (12 chữ số, bắt đầu bằng `0`) | Số Căn cước công dân (CCCD) |
| `email` | VARCHAR(100) | — | Có | `UNIQUE`, chuẩn định dạng `@` | Email làm việc định danh |
| `is_active` | BOOLEAN | — | Có | Entity/Builder khởi tạo `true` (Admin luôn `true`) | Trạng thái tài khoản (`true`: Đang làm việc, `false`: Khóa tài khoản / Ẩn nhân viên nghỉ việc) |
| `branch_id` | BIGINT | FK | Có | Tham chiếu `branches(branch_id)` | Chi nhánh / điểm kho mà nhân viên trực thuộc |

---

### 3. `suppliers` — Nhà cung cấp

| Tên thuộc tính | Kiểu dữ liệu | Khóa | Null | Ràng buộc / Mặc định | Diễn giải ý nghĩa |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | BIGINT | PK | Không | Tự tăng (`AUTO_INCREMENT`) | Mã định danh nhà cung cấp |
| `name` | VARCHAR(255) | — | Không | `UNIQUE`, Entity giới hạn 255 ký tự | Tên công ty / nhà phân phối mỹ phẩm |
| `phone` | VARCHAR(20) | — | Có | Không trùng lặp (10–11 chữ số, bắt đầu bằng `0`) | Số điện thoại liên hệ nhà cung cấp |
| `email` | VARCHAR(100) | — | Có | Không trùng lặp, chuẩn định dạng `@` | Email giao dịch của nhà cung cấp |
| `address` | VARCHAR(255) | — | Có | Không trùng lặp, giới hạn 255 ký tự | Địa chỉ văn phòng / kho giao hàng |
| `is_active` | BOOLEAN | — | Có | Entity/Builder khởi tạo `true` | Trạng thái hợp tác (`true`: Đang nhập hàng, `false`: Ẩn / Ngừng nhập hàng) |

---

### 4. `categories` — Ngành hàng & Danh mục sản phẩm (Phân cấp 2 bậc)

| Tên thuộc tính | Kiểu dữ liệu | Khóa | Null | Ràng buộc / Mặc định | Diễn giải ý nghĩa |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `category_id` | BIGINT | PK | Không | Tự tăng (`AUTO_INCREMENT`) | Mã định danh phân loại ngành hàng / danh mục |
| `category_code` | VARCHAR(30) | — | Có | Tiền tố chuẩn `DM-...` | Mã code danh mục (Ví dụ: `DM-SKIN`, `DM-SERUM`) |
| `category_name` | VARCHAR(100) | — | Không | `UNIQUE`, Entity giới hạn 100 ký tự | Tên ngành hàng chính hoặc danh mục sản phẩm con |
| `description` | TEXT | — | Có | — | Mô tả chi tiết nhóm sản phẩm mỹ phẩm |
| `parent_id` | BIGINT | FK | Có | Tự tham chiếu `categories(category_id)` | Mã ngành hàng cha (`NULL`: Ngành hàng chính Cấp 1 — không cho xóa; `Có giá trị`: Danh mục con Cấp 2 — chỉ cho xóa khi `0` sản phẩm) |

---

### 5. `products` — Sản phẩm mỹ phẩm

| Tên thuộc tính | Kiểu dữ liệu | Khóa | Null | Ràng buộc / Mặc định | Diễn giải ý nghĩa |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `product_id` | BIGINT | PK | Không | Tự tăng (`AUTO_INCREMENT`) | Mã định danh sản phẩm |
| `sku` | VARCHAR(50) | — | Có | `UNIQUE`, tự sinh hoặc hậu tố `-G2`, `-G3` khi khác giá nhập | Mã SKU quản lý kho sản phẩm |
| `product_name` | VARCHAR(255) | — | Không | — | Tên sản phẩm mỹ phẩm |
| `category_id` | BIGINT | FK | Có | Tham chiếu `categories(category_id)` | Mã danh mục sản phẩm trực thuộc |
| `brand` | VARCHAR(100) | — | Có | Không trùng lặp khi tạo thương hiệu mới | Tên thương hiệu / nhãn hàng mỹ phẩm |
| `unit` | VARCHAR(30) | — | Có | Mặc định `'Hộp'` / `'Chai'` | Đơn vị tính (Chai, Hộp, Thỏi, Tuýp...) |
| `import_price` | DECIMAL(15,2) | — | Có | $> 0$ và $\le 10.000.000$ VNĐ (Tối đa 10 triệu đồng/SP) | Đơn giá vốn nhập kho của dòng sản phẩm |
| `selling_price` | DECIMAL(15,2) | — | Có | $\ge 0$ và $\le 10.000.000$ VNĐ | Đơn giá bán tham chiếu |
| `min_stock` | INT | — | Có | Mặc định `10` ($\ge 0$) | Định mức tồn kho tối thiểu để cảnh báo sắp hết hàng |
| `max_stock` | INT | — | Có | Mặc định `500` ($\ge 0$) | Định mức tồn kho tối đa |
| `stock_quantity` | INT | — | Không | `INT DEFAULT 0`, khởi tạo `0` | Tổng số lượng tồn kho hiện tại của sản phẩm |
| `status` | VARCHAR(30) | — | Có | Entity/Builder khởi tạo `'ACTIVE'` | Trạng thái kinh doanh (`'ACTIVE'`: Đang bán, `'INACTIVE'`: Ngừng bán / Ẩn để bảo toàn đối chiếu phiếu) |
| `version` | BIGINT | — | Có | `@Version` (Optimistic Locking) | Phiên bản chống xung đột cập nhật tồn kho đồng thời |

---

### 6. `batches` — Lô hàng sản xuất & Kiểm soát hạn dùng (FEFO)

| Tên thuộc tính | Kiểu dữ liệu | Khóa | Null | Ràng buộc / Mặc định | Diễn giải ý nghĩa |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `batch_id` | BIGINT | PK | Không | Tự tăng (`AUTO_INCREMENT`) | Mã định danh lô hàng |
| `product_id` | BIGINT | FK | Không | Tham chiếu `products(product_id)` | Mã sản phẩm thuộc lô hàng này |
| `batch_code` | VARCHAR(50) | — | Không | `UNIQUE(product_id, batch_code)`, sinh tự động mỗi lần nhập | Mã số lô sản xuất (Ví dụ: `LOT-2026-01`) |
| `manufacture_date` | DATE | — | Có | Trong vòng 1 năm gần đây ($\text{Hôm nay} - 1\text{ năm} \le \text{NSX} \le \text{Hôm nay}$) | Ngày sản xuất của lô hàng (MFG) |
| `expiry_date` | DATE | — | Có | Tối thiểu 3 năm kể từ Ngày sản xuất ($\text{HSD} \ge \text{NSX} + 3\text{ năm}$) | Hạn sử dụng của lô hàng (EXP) |
| `quantity` | INT | — | Có | Entity/Builder khởi tạo `0` (Ẩn lô trên giao diện khi `quantity = 0`) | Số lượng tồn kho thực tế còn lại của lô |
| `version` | BIGINT | — | Có | `@Version` (Optimistic Locking) | Phiên bản kiểm soát đồng thời khi trừ tồn lô FEFO |

---

### 7. `import_tickets` — Phiếu nhập kho

| Tên thuộc tính | Kiểu dữ liệu | Khóa | Null | Ràng buộc / Mặc định | Diễn giải ý nghĩa |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `receipt_id` | BIGINT | PK | Không | Tự tăng (`AUTO_INCREMENT`) | Mã số phiếu nhập kho |
| `receipt_date` | DATETIME | — | Không | `@PrePersist` tự gán `LocalDateTime.now()`, `updatable = false` | Ngày giờ lập phiếu nhập kho |
| `employee_id` | BIGINT | FK | Không | Tham chiếu `users(user_id)` | Mã nhân viên lập phiếu nhập |
| `supplier_id` | BIGINT | FK | Không | Tham chiếu `suppliers(id)` | Mã nhà cung cấp giao hàng |
| `branch_id` | BIGINT | FK | Không | Tham chiếu `branches(branch_id)` | Mã điểm kho tiếp nhận hàng hóa |
| `status` | VARCHAR(30) | — | Không | Enum `ImportStatus`, khởi tạo `'COMPLETED'` | Trạng thái phiếu nhập (`COMPLETED`, `CANCELLED`) |
| `notes` | VARCHAR(500) | — | Có | Giới hạn 500 ký tự | Ghi chú phiếu nhập kho |
| `total_amount` | DECIMAL(15,2) | — | Không | Entity/Builder khởi tạo `0.00` | Tổng giá trị thanh toán của phiếu nhập |

---

### 8. `import_ticket_details` — Chi tiết phiếu nhập kho

| Tên thuộc tính | Kiểu dữ liệu | Khóa | Null | Ràng buộc / Mặc định | Diễn giải ý nghĩa |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | BIGINT | PK | Không | Tự tăng (`AUTO_INCREMENT`) | Mã định danh dòng chi tiết phiếu nhập |
| `receipt_id` | BIGINT | FK | Không | Tham chiếu `import_tickets(receipt_id)` | Mã phiếu nhập kho chứa dòng hàng này |
| `product_id` | BIGINT | FK | Không | Tham chiếu `products(product_id)` (Nếu khác giá vốn cũ tự tách dòng `-G2`, `-G3`) | Mã sản phẩm nhập kho (phải khớp Nhà cung cấp & Ngành hàng) |
| `batch_id` | BIGINT | FK | Có | Tham chiếu `batches(batch_id)`, `UNIQUE(receipt_id, product_id, batch_id)` | Mã lô hàng mới được tạo tương ứng với lần nhập |
| `quantity` | INT | — | Không | $> 0$ (Tối đa `1.000.000`) | Số lượng sản phẩm nhập của lô |
| `unit_price` | DECIMAL(15,2) | — | Không | $> 0$ và $\le 10.000.000$ VNĐ | Đơn giá vốn nhập trên 1 đơn vị sản phẩm |

---

### 9. `export_tickets` — Phiếu xuất kho

| Tên thuộc tính | Kiểu dữ liệu | Khóa | Null | Ràng buộc / Mặc định | Diễn giải ý nghĩa |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `receipt_id` | BIGINT | PK | Không | Tự tăng (`AUTO_INCREMENT`) | Mã số phiếu xuất kho |
| `receipt_date` | DATETIME | — | Có | Mặc định `LocalDateTime.now()` | Ngày giờ lập phiếu xuất kho |
| `employee_id` | BIGINT | FK | Có | Tham chiếu `users(user_id)` | Mã nhân viên lập phiếu xuất |
| `branch_id` | BIGINT | FK | Không | Tham chiếu `branches(branch_id)` | Mã điểm kho xuất hàng |
| `target_branch_id` | BIGINT | FK | Có | Tham chiếu `branches(branch_id)` (Khác `branch_id` khi luân chuyển) | Mã chi nhánh nhận hàng (Bắt buộc khi `export_type = 'TRANSFER'`) |
| `export_type` | VARCHAR(50) | — | Có | `'TRANSFER'`, `'DISPOSAL'`, `'RETURN_SUPPLIER'` | Mục đích xuất (`TRANSFER`: Luân chuyển kho theo FEFO lô còn hạn an toàn; `DISPOSAL`: Xuất hủy lô cận date $\le 90$ ngày / quá hạn; `RETURN_SUPPLIER`: Xuất trả NCC hàng hỏng) |
| `status` | VARCHAR(50) | — | Có | Mặc định `'COMPLETED'` | Trạng thái phiếu xuất (`COMPLETED`, `PENDING`, `CANCELLED`) |
| `notes` | TEXT | — | Có | — | Lý do / Ghi chú điều phối xuất kho |

---

### 10. `export_ticket_details` — Chi tiết phiếu xuất kho

| Tên thuộc tính | Kiểu dữ liệu | Khóa | Null | Ràng buộc / Mặc định | Diễn giải ý nghĩa |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | BIGINT | PK | Không | Tự tăng (`AUTO_INCREMENT`) | Mã định danh dòng chi tiết phiếu xuất |
| `receipt_id` | BIGINT | FK | Không | Tham chiếu `export_tickets(receipt_id)` | Mã phiếu xuất kho chứa dòng hàng này |
| `product_id` | BIGINT | FK | Không | Tham chiếu `products(product_id)` | Mã sản phẩm xuất kho |
| `batch_id` | BIGINT | FK | Có | Tham chiếu `batches(batch_id)` | Mã lô hàng cụ thể được phân bổ xuất (ưu tiên FEFO) |
| `quantity` | INT | — | Không | $\ge 1$ và $\le$ Tồn khả dụng của lô | Số lượng xuất kho từ lô hàng này |
| `unit_price` | DECIMAL(15,2) | — | Có | Lấy theo giá vốn nhập (`import_price`) của sản phẩm/lô | Đơn giá vốn xuất kho |
| `manufacture_date` | DATE | — | Có | Sao lưu từ `batches.manufacture_date` của lô xuất | Ngày sản xuất của lô hàng tại thời điểm xuất |
| `expiry_date` | DATE | — | Có | Sao lưu từ `batches.expiry_date` của lô xuất | Hạn sử dụng (FEFO) của lô hàng tại thời điểm xuất |
