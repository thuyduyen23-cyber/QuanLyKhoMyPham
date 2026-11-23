-- =============================================================================
-- HỆ THỐNG THÔNG TIN QUẢN LÝ KHO HÀNG MỸ PHẨM (COSMETICS WAREHOUSE MANAGEMENT)
-- Học phần: Phân tích & Thiết kế Hệ thống Thông tin (PTTKHTTT)
-- CSDL: MySQL 8.0 / MariaDB
-- Bảng mã: utf8mb4 / utf8mb4_unicode_ci
-- =============================================================================

DROP DATABASE IF EXISTS `warehouse_db`;
CREATE DATABASE `warehouse_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `warehouse_db`;

-- -----------------------------------------------------------------------------
-- 1. BẢNG CHI NHÁNH / ĐIỂM KHO (branches)
-- -----------------------------------------------------------------------------
CREATE TABLE `branches` (
    `branch_id` BIGINT NOT NULL AUTO_INCREMENT,
    `branch_code` VARCHAR(30) NOT NULL UNIQUE COMMENT 'Mã chi nhánh: CN-HN-01, CN-HCM-02...',
    `branch_name` VARCHAR(100) NOT NULL COMMENT 'Tên điểm kho',
    `address` VARCHAR(255) NULL COMMENT 'Địa chỉ kho',
    `phone_number` VARCHAR(20) NULL COMMENT 'Số điện thoại kho',
    `email` VARCHAR(100) NULL COMMENT 'Email liên hệ kho',
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Trạng thái hoạt động',
    PRIMARY KEY (`branch_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. BẢNG PHÂN LOẠI NGÀNH HÀNG / DANH MỤC (categories)
-- -----------------------------------------------------------------------------
CREATE TABLE `categories` (
    `category_id` BIGINT NOT NULL AUTO_INCREMENT,
    `category_code` VARCHAR(30) NOT NULL UNIQUE COMMENT 'Mã danh mục: DM-SKIN, DM-MAKEUP...',
    `category_name` VARCHAR(100) NOT NULL COMMENT 'Tên phân loại',
    `description` VARCHAR(255) NULL COMMENT 'Mô tả nhóm mỹ phẩm',
    PRIMARY KEY (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. BẢNG NHÀ CUNG CẤP / ĐỐI TÁC (suppliers)
-- -----------------------------------------------------------------------------
CREATE TABLE `suppliers` (
    `supplier_id` BIGINT NOT NULL AUTO_INCREMENT,
    `supplier_code` VARCHAR(30) NOT NULL UNIQUE COMMENT 'Mã NCC (MNCC): NCC-LOREAL, NCC-SHISEIDO...',
    `name` VARCHAR(255) NOT NULL COMMENT 'Tên công ty / Tập đoàn phân phối',
    `contact_person` VARCHAR(100) NULL COMMENT 'Người phụ trách kinh doanh',
    `phone` VARCHAR(20) NOT NULL COMMENT 'SĐT liên hệ (chuẩn 10-11 số bắt đầu bằng 0)',
    `email` VARCHAR(100) NOT NULL COMMENT 'Email có chứa @',
    `address` VARCHAR(255) NULL COMMENT 'Địa chỉ trụ sở',
    `status` VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' COMMENT 'Trạng thái hợp tác',
    PRIMARY KEY (`supplier_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. BẢNG NHÂN SỰ HỆ THỐNG & TÀI KHOẢN (users)
-- -----------------------------------------------------------------------------
CREATE TABLE `users` (
    `user_id` BIGINT NOT NULL AUTO_INCREMENT,
    `staff_code` VARCHAR(30) NOT NULL UNIQUE COMMENT 'Mã nhân viên (MaNV): NV-ADMIN-01, NV-MGR-01...',
    `username` VARCHAR(50) NOT NULL UNIQUE COMMENT 'Tên đăng nhập hệ thống',
    `password` VARCHAR(255) NOT NULL COMMENT 'Mật khẩu mã hóa BCrypt',
    `full_name` VARCHAR(100) NOT NULL COMMENT 'Họ và tên nhân sự',
    `citizen_id` VARCHAR(20) NULL COMMENT 'CCCD 12 số định danh',
    `phone_number` VARCHAR(20) NULL COMMENT 'SĐT liên lạc',
    `email` VARCHAR(100) NULL COMMENT 'Email công vụ',
    `position` VARCHAR(100) NULL COMMENT 'Chức danh vị trí kho vận',
    `branch_id` BIGINT NULL COMMENT 'Chi nhánh trực thuộc',
    `role` VARCHAR(20) NOT NULL DEFAULT 'STAFF' COMMENT 'Phân quyền: ADMIN, MANAGER, STAFF',
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Trạng thái tài khoản',
    PRIMARY KEY (`user_id`),
    CONSTRAINT `fk_users_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`branch_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 5. BẢNG SẢN PHẨM MỸ PHẨM (products)
-- (Lưu ý: Đã loại bỏ số lượng max theo yêu cầu chuẩn hóa kho mỹ phẩm)
-- -----------------------------------------------------------------------------
CREATE TABLE `products` (
    `product_id` BIGINT NOT NULL AUTO_INCREMENT,
    `sku` VARCHAR(50) NOT NULL UNIQUE COMMENT 'Mã vạch / SKU sản phẩm',
    `product_name` VARCHAR(255) NOT NULL COMMENT 'Tên mỹ phẩm chính ngạch',
    `category_id` BIGINT NOT NULL COMMENT 'Thuộc phân loại nào',
    `brand` VARCHAR(100) NULL COMMENT 'Thương hiệu sản xuất',
    `unit` VARCHAR(30) NOT NULL DEFAULT 'Chai' COMMENT 'Đơn vị tính: Chai, Hộp, Thỏi...',
    `import_price` DECIMAL(15,2) NOT NULL DEFAULT 0.00 COMMENT 'Giá vốn nhập hàng',
    `selling_price` DECIMAL(15,2) NOT NULL DEFAULT 0.00 COMMENT 'Giá niêm yết bán lẻ',
    `stock_quantity` INT NOT NULL DEFAULT 0 COMMENT 'Tồn kho khả dụng (tự động cộng/trừ)',
    `min_stock` INT NOT NULL DEFAULT 10 COMMENT 'Mức cảnh báo tồn tối thiểu',
    `status` VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' COMMENT 'ACTIVE: Kinh doanh, INACTIVE: Ngừng bán',
    PRIMARY KEY (`product_id`),
    CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 6. BẢNG LÔ SẢN PHẨM & HẠN DÙNG FEFO (batches)
-- -----------------------------------------------------------------------------
CREATE TABLE `batches` (
    `batch_id` BIGINT NOT NULL AUTO_INCREMENT,
    `product_id` BIGINT NOT NULL COMMENT 'Thuộc sản phẩm nào',
    `batch_code` VARCHAR(50) NOT NULL COMMENT 'Mã số lô (LOT-YYYY-...)',
    `manufacture_date` DATE NULL COMMENT 'Ngày sản xuất (MFG)',
    `expiry_date` DATE NOT NULL COMMENT 'Hạn sử dụng (EXP)',
    `quantity` INT NOT NULL DEFAULT 0 COMMENT 'Tồn kho hiện có của lô này',
    PRIMARY KEY (`batch_id`),
    UNIQUE KEY `uk_product_batch` (`product_id`, `batch_code`),
    CONSTRAINT `fk_batches_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`product_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 7. BẢNG CHỨNG TỪ PHIẾU NHẬP KHO (import_tickets)
-- -----------------------------------------------------------------------------
CREATE TABLE `import_tickets` (
    `receipt_id` BIGINT NOT NULL AUTO_INCREMENT,
    `receipt_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Ngày giờ tiếp nhận hàng',
    `employee_id` BIGINT NOT NULL COMMENT 'Nhân viên phụ trách lập phiếu',
    `supplier_id` BIGINT NOT NULL COMMENT 'Nhà cung cấp đối tác',
    `branch_id` BIGINT NOT NULL COMMENT 'Kho tiếp nhận',
    `status` VARCHAR(30) NOT NULL DEFAULT 'COMPLETED' COMMENT 'COMPLETED: Hoàn tất, CANCELLED: Đã hủy',
    `notes` VARCHAR(500) NULL COMMENT 'Ghi chú đơn hàng nhập',
    PRIMARY KEY (`receipt_id`),
    CONSTRAINT `fk_import_employee` FOREIGN KEY (`employee_id`) REFERENCES `users` (`user_id`),
    CONSTRAINT `fk_import_supplier` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`supplier_id`),
    CONSTRAINT `fk_import_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`branch_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 8. BẢNG CHI TIẾT DÒNG HÀNG NHẬP KHO (import_ticket_details)
-- (Lưu trữ độc lập từng lô, ngày sản xuất và hạn sử dụng)
-- -----------------------------------------------------------------------------
CREATE TABLE `import_ticket_details` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `receipt_id` BIGINT NOT NULL,
    `product_id` BIGINT NOT NULL,
    `batch_id` BIGINT NULL,
    `quantity` INT NOT NULL COMMENT 'Số lượng nhập của lô',
    `unit_price` DECIMAL(15,2) NOT NULL COMMENT 'Đơn giá vốn đợt nhập',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_import_detail` (`receipt_id`, `product_id`, `batch_id`),
    CONSTRAINT `fk_itd_receipt` FOREIGN KEY (`receipt_id`) REFERENCES `import_tickets` (`receipt_id`) ON DELETE CASCADE,
    CONSTRAINT `fk_itd_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`product_id`),
    CONSTRAINT `fk_itd_batch` FOREIGN KEY (`batch_id`) REFERENCES `batches` (`batch_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 9. BẢNG CHỨNG TỪ PHIẾU XUẤT KHO (export_tickets)
-- -----------------------------------------------------------------------------
CREATE TABLE `export_tickets` (
    `receipt_id` BIGINT NOT NULL AUTO_INCREMENT,
    `receipt_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Ngày giờ xuất hàng',
    `employee_id` BIGINT NULL COMMENT 'Nhân sự lập phiếu',
    `branch_id` BIGINT NOT NULL COMMENT 'Điểm kho xuất',
    `target_branch_id` BIGINT NULL COMMENT 'Kho tiếp nhận (chỉ dùng khi xuất TRANSFER)',
    `export_type` VARCHAR(50) NOT NULL DEFAULT 'SALE' COMMENT 'SALE (Bán hàng), TRANSFER (Luân chuyển), DISPOSAL (Xuất hủy)',
    `status` VARCHAR(50) NOT NULL DEFAULT 'COMPLETED' COMMENT 'COMPLETED, PENDING, CANCELLED',
    `notes` TEXT NULL COMMENT 'Ghi chú xuất kho',
    PRIMARY KEY (`receipt_id`),
    CONSTRAINT `fk_export_employee` FOREIGN KEY (`employee_id`) REFERENCES `users` (`user_id`),
    CONSTRAINT `fk_export_source_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`branch_id`),
    CONSTRAINT `fk_export_target_branch` FOREIGN KEY (`target_branch_id`) REFERENCES `branches` (`branch_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 10. BẢNG CHI TIẾT DÒNG HÀNG XUẤT KHO (export_ticket_details)
-- (Hỗ trợ tách nhiều dòng theo lô FEFO khi 1 sản phẩm có nhiều hạn dùng khác nhau)
-- -----------------------------------------------------------------------------
CREATE TABLE `export_ticket_details` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `receipt_id` BIGINT NOT NULL,
    `product_id` BIGINT NOT NULL,
    `batch_id` BIGINT NULL,
    `quantity` INT NOT NULL COMMENT 'Số lượng xuất từ lô này',
    `unit_price` DECIMAL(15,2) NOT NULL COMMENT 'Đơn giá xuất',
    `manufacture_date` DATE NULL COMMENT 'Ngày sản xuất của lô xuất',
    `expiry_date` DATE NULL COMMENT 'Hạn dùng của lô xuất',
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_etd_receipt` FOREIGN KEY (`receipt_id`) REFERENCES `export_tickets` (`receipt_id`) ON DELETE CASCADE,
    CONSTRAINT `fk_etd_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`product_id`),
    CONSTRAINT `fk_etd_batch` FOREIGN KEY (`batch_id`) REFERENCES `batches` (`batch_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- NẠP DỮ LIỆU MẪU ĐẦY ĐỦ ĐỂ DEMO NGHIỆP VỤ (Data Seeding)
-- =============================================================================

-- 1. Thêm Chi nhánh
INSERT INTO `branches` (`branch_id`, `branch_code`, `branch_name`, `address`, `phone_number`, `email`, `is_active`) VALUES
(1, 'CN-HN-01', 'Kho Tổng Hà Nội - Mỹ Phẩm Trung Tâm', 'Số 124 Hoàng Hoa Thám, Ba Đình, Hà Nội', '02438889999', 'hanoi.hub@cosmetics.vn', TRUE),
(2, 'CN-HCM-02', 'Kho Vệ Tinh TP.HCM - Chi Nhánh Quận 1', 'Tầng B1, Tòa Nhà Bitexco, Bến Nghé, Quận 1, TP.HCM', '02838221122', 'hcm.hub@cosmetics.vn', TRUE),
(3, 'CN-DN-03', 'Kho Vệ Tinh Đà Nẵng - Trung Bộ', 'Số 86 Nguyễn Văn Linh, Hải Châu, Đà Nẵng', '02363556677', 'danang.wh@cosmetics.vn', TRUE);

-- 2. Thêm Danh mục
INSERT INTO `categories` (`category_id`, `category_code`, `category_name`, `description`) VALUES
(1, 'DM-SKIN', 'Chăm Sóc Da Mặt (Skincare)', 'Serum, kem dưỡng, toner, nước tẩy trang cân bằng độ pH và phục hồi da'),
(2, 'DM-MAKEUP', 'Trang Điểm Chuyên Nghiệp (Makeup)', 'Son lì, kem nền, phấn phủ kiềm dầu và chì kẻ mày sắc nét'),
(3, 'DM-HAIR', 'Chăm Sóc Tóc & Da Đầu (Haircare)', 'Dầu gội bưởi, serum kích mọc tóc và dầu dưỡng phục hồi tóc hư tổn'),
(4, 'DM-PERFUME', 'Nước Hoa & Hương Thơm Cao Cấp', 'Nước hoa Eau De Parfum nhập khẩu chính hãng Pháp, Ý'),
(5, 'DM-BODY', 'Chăm Sóc Toàn Thân (Bodycare)', 'Sữa dưỡng thể, tẩy tế bào chết cà phê Đắk Lắk và kem chống nắng toàn thân');

-- 3. Thêm Nhà cung cấp
INSERT INTO `suppliers` (`supplier_id`, `supplier_code`, `name`, `contact_person`, `phone`, `email`, `address`, `status`) VALUES
(1, 'NCC-LOREAL', 'Tập Đoàn L\'Oréal Paris Việt Nam', 'Bà Nguyễn Thu Trang', '02839111888', 'contact@loreal.vn', 'Tầng 10, Vincom Center Đồng Khởi, Quận 1, TP.HCM', 'ACTIVE'),
(2, 'NCC-SHISEIDO', 'Tập Đoàn Mỹ Phẩm Shiseido Nhật Bản', 'Ông Kenji Takahashi', '02838299888', 'orders@shiseido.com.vn', 'Số 29 Lê Duẩn, Bến Nghé, Quận 1, TP.HCM', 'ACTIVE'),
(3, 'NCC-AMORE', 'Tập Đoàn AmorePacific Hàn Quốc (Innisfree/Laneige)', 'Bà Park Min Young', '02439366999', 'supply@amorepacific.kr', 'Tòa nhà Lotte Center, Liễu Giai, Ba Đình, Hà Nội', 'ACTIVE'),
(4, 'NCC-COCOON', 'Công Ty Cổ Phần Mỹ Phẩm Thuần Chay Cocoon Việt Nam', 'Ông Trần Đại Nghĩa', '02837755999', 'wholesale@cocoonvietnam.com', 'Số 14 Đặng Thai Mai, Phường 7, Phú Nhuận, TP.HCM', 'ACTIVE');

-- 4. Thêm Nhân sự & Tài khoản
-- Mật khẩu mặc định: 'Admin@123' cho admin/manager, 'Staff@123' cho nhân viên
-- Hash BCrypt sinh sẵn
INSERT INTO `users` (`user_id`, `staff_code`, `username`, `password`, `full_name`, `citizen_id`, `phone_number`, `email`, `position`, `branch_id`, `role`, `is_active`) VALUES
(1, 'NV-ADMIN-01', 'admin', '$2a$10$wS2Wb1zQ7dIuFf2g1M122eFkS6pLqRkWYkCsqa53WJz0f/W15bxe2', 'Nguyễn Thuỳ Duyên', '001095012345', '0901234567', 'admin@cosmetics.vn', 'Quản trị kho cấp cao', 1, 'ADMIN', TRUE),
(2, 'NV-MGR-01', 'manager', '$2a$10$wS2Wb1zQ7dIuFf2g1M122eFkS6pLqRkWYkCsqa53WJz0f/W15bxe2', 'Trần Văn Quản Lý', '079092001122', '0912345678', 'manager.hcm@cosmetics.vn', 'Quản lý Vận hành Chi Nhánh', 2, 'MANAGER', TRUE),
(3, 'NV-STAFF-01', 'staff', '$2a$10$tZg/P21M1iFwYFpBsmzK1ec8eG7wUaW1iX89P2aG7gX0v/W15bxe2', 'Lê Thị Thuỷ Kho', '048198003344', '0988776655', 'staff.hanoi@cosmetics.vn', 'Nhân viên kiểm kho & xuất nhập', 1, 'STAFF', TRUE),
(4, 'NV-STAFF-02', 'staff2', '$2a$10$tZg/P21M1iFwYFpBsmzK1ec8eG7wUaW1iX89P2aG7gX0v/W15bxe2', 'Phạm Minh Tuấn', '079199005566', '0933221100', 'staff.hcm@cosmetics.vn', 'Nhân viên kiểm soát HSD & Date (FEFO)', 2, 'STAFF', TRUE);

-- 5. Thêm Sản phẩm mỹ phẩm
INSERT INTO `products` (`product_id`, `sku`, `product_name`, `category_id`, `brand`, `unit`, `import_price`, `selling_price`, `stock_quantity`, `min_stock`, `status`) VALUES
(1, 'SKU-LAROCHE-B5', 'Serum Phục Hồi Da La Roche-Posay Hyalu B5 30ml', 1, 'La Roche-Posay', 'Chai', 680000.00, 895000.00, 85, 20, 'ACTIVE'),
(2, 'SKU-LOREAL-REVITA', 'Kem Dưỡng Ban Đêm L\'Oréal Revitalift Laser X3 50ml', 1, 'L\'Oréal Paris', 'Hũ', 380000.00, 520000.00, 110, 15, 'ACTIVE'),
(3, 'SKU-SHISEIDO-ANESSA', 'Sữa Chống Nắng Dịu Nhẹ Anessa Perfect UV Mild Milk 60ml', 1, 'Anessa', 'Chai', 510000.00, 685000.00, 140, 25, 'ACTIVE'),
(4, 'SKU-INNI-GREEN-TEA', 'Tinh Chất Hạt Trà Xanh Innisfree Green Tea Seed Serum 80ml', 1, 'Innisfree', 'Chai', 420000.00, 600000.00, 60, 20, 'ACTIVE'),
(5, 'SKU-MAC-RUBY-WOO', 'Son Thỏi Lì MAC Matte Lipstick #Ruby Woo 3g', 2, 'M.A.C', 'Thỏi', 490000.00, 690000.00, 95, 15, 'ACTIVE'),
(6, 'SKU-COCOON-POMELO', 'Dầu Gội Bưởi Cocoon Giảm Gãy Rụng & Kích Thích Mọc Tóc 310ml', 3, 'Cocoon', 'Chai', 165000.00, 245000.00, 180, 30, 'ACTIVE'),
(7, 'SKU-CHANEL-COCO-50', 'Nước Hoa Nữ Chanel Coco Mademoiselle Eau De Parfum 50ml', 4, 'Chanel', 'Chai', 2950000.00, 3850000.00, 25, 5, 'ACTIVE'),
(8, 'SKU-INNI-POWDER', 'Phấn Phủ Kiềm Dầu Innisfree No-Sebum Mineral Powder 5g', 2, 'Innisfree', 'Hộp', 95000.00, 150000.00, 210, 40, 'ACTIVE'),
(9, 'SKU-ESTEE-ANR-50', 'Tinh Chất Chống Lão Hóa Estée Lauder Advanced Night Repair 50ml', 1, 'Estée Lauder', 'Chai', 2450000.00, 3400000.00, 35, 10, 'ACTIVE'),
(10, 'SKU-SIMPLE-LIGHT-OLD', 'Kem Dưỡng Ẩm Simple Kind to Skin Hydrating Light 125ml (Bản cũ)', 1, 'Simple', 'Chai', 110000.00, 175000.00, 0, 10, 'INACTIVE');

-- 6. Thêm Lô hàng (Batches) minh họa FEFO:
-- Chú ý: SKU-LAROCHE-B5 có 2 lô: Lô cũ HSD 2025 (20 chai) và Lô mới HSD 2028 (65 chai) => Tổng = 85 chai
INSERT INTO `batches` (`batch_id`, `product_id`, `batch_code`, `manufacture_date`, `expiry_date`, `quantity`) VALUES
(1, 1, 'LOT-B5-2024A', '2024-01-10', '2025-07-10', 20),
(2, 1, 'LOT-B5-2025B', '2025-06-15', '2028-06-15', 65),
(3, 2, 'LOT-REVITA-2024', '2024-03-20', '2027-03-20', 110),
(4, 3, 'LOT-ANESSA-2024', '2024-04-01', '2027-04-01', 140),
(5, 4, 'LOT-INNI-2024', '2024-02-15', '2027-02-15', 60),
(6, 5, 'LOT-MAC-2024', '2024-05-10', '2027-05-10', 95),
(7, 6, 'LOT-COCOON-2024', '2024-06-01', '2026-12-01', 180),
(8, 7, 'LOT-CHANEL-2024', '2024-01-01', '2029-01-01', 25),
(9, 8, 'LOT-POWDER-2024', '2024-05-20', '2027-05-20', 210),
(10, 9, 'LOT-ESTEE-2024', '2024-02-01', '2027-02-01', 35);

-- 7. Thêm Phiếu nhập kho mẫu
INSERT INTO `import_tickets` (`receipt_id`, `receipt_date`, `employee_id`, `supplier_id`, `branch_id`, `status`, `notes`) VALUES
(1, '2026-10-15 09:30:00', 3, 1, 1, 'COMPLETED', 'Nhập bổ sung định kỳ đầu quý IV từ L\'Oréal Paris'),
(2, '2026-11-02 14:15:00', 4, 4, 2, 'COMPLETED', 'Tiếp nhận lô dầu gội bưởi thuần chay Cocoon');

-- Chi tiết phiếu nhập
INSERT INTO `import_ticket_details` (`id`, `receipt_id`, `product_id`, `batch_id`, `quantity`, `unit_price`) VALUES
(1, 1, 1, 2, 65, 680000.00),
(2, 1, 2, 3, 110, 380000.00),
(3, 2, 6, 7, 180, 165000.00);

-- 8. Thêm Phiếu xuất kho mẫu (Minh họa xuất bán và xuất FEFO tách lô)
INSERT INTO `export_tickets` (`receipt_id`, `receipt_date`, `employee_id`, `branch_id`, `target_branch_id`, `export_type`, `status`, `notes`) VALUES
(1, '2026-11-10 10:45:00', 3, 1, NULL, 'SALE', 'COMPLETED', 'Xuất bán lẻ cho đại lý mỹ phẩm BeautyBox'),
(2, '2026-11-12 16:20:00', 3, 1, 2, 'TRANSFER', 'COMPLETED', 'Luân chuyển chi nhánh: Điều phối hàng từ Kho Hà Nội vào Kho TP.HCM');

-- Chi tiết phiếu xuất (Xuất 30 chai Serum B5 tách thành 2 dòng: 20 chai lô cận date + 10 chai lô xa date)
INSERT INTO `export_ticket_details` (`id`, `receipt_id`, `product_id`, `batch_id`, `quantity`, `unit_price`, `manufacture_date`, `expiry_date`) VALUES
(1, 1, 1, 1, 20, 895000.00, '2024-01-10', '2025-07-10'),
(2, 1, 1, 2, 10, 895000.00, '2025-06-15', '2028-06-15'),
(3, 1, 5, 6, 15, 690000.00, '2024-05-10', '2027-05-10'),
(4, 2, 3, 4, 30, 685000.00, '2024-04-01', '2027-04-01');

-- =============================================================================
-- HOÀN TẤT KHỞI TẠO CƠ SỞ DỮ LIỆU
-- =============================================================================
