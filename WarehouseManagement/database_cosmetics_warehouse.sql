-- =============================================================================
-- HỆ THỐNG THÔNG TIN QUẢN LÝ KHO HÀNG MỸ PHẨM (COSMETICS WAREHOUSE MANAGEMENT)
-- Học phần: Phân tích & Thiết kế Hệ thống Thông tin (PTTKHTTT)
-- CSDL: MySQL 8.0 / MariaDB
-- =============================================================================

DROP DATABASE IF EXISTS warehouse_db;
CREATE DATABASE warehouse_db;
USE warehouse_db;

-- -----------------------------------------------------------------------------
-- 1. BẢNG CHI NHÁNH / ĐIỂM KHO (branches)
-- -----------------------------------------------------------------------------
CREATE TABLE branches (
    branch_id BIGINT NOT NULL AUTO_INCREMENT,
    branch_name VARCHAR(150) NOT NULL,
    address VARCHAR(255) NULL,
    phone_number VARCHAR(20) NULL,
    email VARCHAR(100) NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    PRIMARY KEY (branch_id)
);

-- -----------------------------------------------------------------------------
-- 2. BẢNG PHÂN LOẠI NGÀNH HÀNG & DANH MỤC SẢN PHẨM (categories)
-- (Cấp 1: parent_id IS NULL | Cấp 2: parent_id trỏ về Ngành hàng chính)
-- -----------------------------------------------------------------------------
CREATE TABLE categories (
    category_id BIGINT NOT NULL AUTO_INCREMENT,
    category_code VARCHAR(30) NULL,
    category_name VARCHAR(100) NOT NULL,
    description TEXT NULL,
    parent_id BIGINT NULL,
    PRIMARY KEY (category_id),
    CONSTRAINT fk_categories_parent FOREIGN KEY (parent_id) REFERENCES categories (category_id) ON DELETE SET NULL
);

-- -----------------------------------------------------------------------------
-- 3. BẢNG NHÀ CUNG CẤP / ĐỐI TÁC (suppliers)
-- -----------------------------------------------------------------------------
CREATE TABLE suppliers (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100) NOT NULL,
    address VARCHAR(255) NULL,
    PRIMARY KEY (id)
);

-- -----------------------------------------------------------------------------
-- 4. BẢNG NHÂN SỰ HỆ THỐNG & TÀI KHOẢN (users)
-- -----------------------------------------------------------------------------
CREATE TABLE users (
    user_id BIGINT NOT NULL AUTO_INCREMENT,
    staff_code VARCHAR(30) NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    citizen_id VARCHAR(20) NULL,
    phone_number VARCHAR(20) NULL,
    email VARCHAR(100) NULL,
    position VARCHAR(100) NULL,
    branch_id BIGINT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'STAFF',
    PRIMARY KEY (user_id),
    CONSTRAINT fk_users_branch FOREIGN KEY (branch_id) REFERENCES branches (branch_id) ON DELETE SET NULL
);

-- -----------------------------------------------------------------------------
-- 5. BẢNG SẢN PHẨM MỸ PHẨM (products)
-- -----------------------------------------------------------------------------
CREATE TABLE products (
    product_id BIGINT NOT NULL AUTO_INCREMENT,
    sku VARCHAR(50) NOT NULL UNIQUE,
    product_name VARCHAR(255) NOT NULL,
    category_id BIGINT NULL,
    brand VARCHAR(100) NULL,
    unit VARCHAR(30) NOT NULL DEFAULT 'Chai',
    import_price DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    selling_price DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    stock_quantity INT NOT NULL DEFAULT 0,
    min_stock INT NOT NULL DEFAULT 10,
    max_stock INT NULL DEFAULT 500,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    version BIGINT NULL DEFAULT 1,
    PRIMARY KEY (product_id),
    CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories (category_id)
);

-- -----------------------------------------------------------------------------
-- 6. BẢNG LÔ SẢN PHẨM & HẠN DÙNG FEFO (batches)
-- -----------------------------------------------------------------------------
CREATE TABLE batches (
    batch_id BIGINT NOT NULL AUTO_INCREMENT,
    product_id BIGINT NOT NULL,
    batch_code VARCHAR(50) NOT NULL UNIQUE,
    manufacture_date DATE NULL,
    expiry_date DATE NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    PRIMARY KEY (batch_id),
    CONSTRAINT fk_batches_product FOREIGN KEY (product_id) REFERENCES products (product_id) ON DELETE CASCADE
);

-- -----------------------------------------------------------------------------
-- 7. BẢNG CHỨNG TỪ PHIẾU NHẬP KHO (import_tickets)
-- -----------------------------------------------------------------------------
CREATE TABLE import_tickets (
    receipt_id BIGINT NOT NULL AUTO_INCREMENT,
    receipt_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    employee_id BIGINT NOT NULL,
    supplier_id BIGINT NOT NULL,
    branch_id BIGINT NOT NULL,
    total_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    status VARCHAR(30) NOT NULL DEFAULT 'COMPLETED',
    notes VARCHAR(500) NULL,
    PRIMARY KEY (receipt_id),
    CONSTRAINT fk_import_employee FOREIGN KEY (employee_id) REFERENCES users (user_id),
    CONSTRAINT fk_import_supplier FOREIGN KEY (supplier_id) REFERENCES suppliers (id),
    CONSTRAINT fk_import_branch FOREIGN KEY (branch_id) REFERENCES branches (branch_id)
);

-- -----------------------------------------------------------------------------
-- 8. BẢNG CHI TIẾT DÒNG HÀNG NHẬP KHO (import_ticket_details)
-- -----------------------------------------------------------------------------
CREATE TABLE import_ticket_details (
    id BIGINT NOT NULL AUTO_INCREMENT,
    receipt_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    batch_id BIGINT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(15,2) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_itd_receipt FOREIGN KEY (receipt_id) REFERENCES import_tickets (receipt_id) ON DELETE CASCADE,
    CONSTRAINT fk_itd_product FOREIGN KEY (product_id) REFERENCES products (product_id),
    CONSTRAINT fk_itd_batch FOREIGN KEY (batch_id) REFERENCES batches (batch_id)
);

-- -----------------------------------------------------------------------------
-- 9. BẢNG CHỨNG TỪ PHIẾU XUẤT KHO (export_tickets)
-- -----------------------------------------------------------------------------
CREATE TABLE export_tickets (
    receipt_id BIGINT NOT NULL AUTO_INCREMENT,
    receipt_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    employee_id BIGINT NULL,
    branch_id BIGINT NOT NULL,
    target_branch_id BIGINT NULL,
    export_type VARCHAR(50) NOT NULL DEFAULT 'TRANSFER',
    total_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    status VARCHAR(50) NOT NULL DEFAULT 'COMPLETED',
    notes TEXT NULL,
    PRIMARY KEY (receipt_id),
    CONSTRAINT fk_export_employee FOREIGN KEY (employee_id) REFERENCES users (user_id),
    CONSTRAINT fk_export_source_branch FOREIGN KEY (branch_id) REFERENCES branches (branch_id),
    CONSTRAINT fk_export_target_branch FOREIGN KEY (target_branch_id) REFERENCES branches (branch_id)
);

-- -----------------------------------------------------------------------------
-- 10. BẢNG CHI TIẾT DÒNG HÀNG XUẤT KHO (export_ticket_details)
-- -----------------------------------------------------------------------------
CREATE TABLE export_ticket_details (
    id BIGINT NOT NULL AUTO_INCREMENT,
    receipt_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    batch_id BIGINT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(15,2) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_etd_receipt FOREIGN KEY (receipt_id) REFERENCES export_tickets (receipt_id) ON DELETE CASCADE,
    CONSTRAINT fk_etd_product FOREIGN KEY (product_id) REFERENCES products (product_id),
    CONSTRAINT fk_etd_batch FOREIGN KEY (batch_id) REFERENCES batches (batch_id)
);

-- =============================================================================
-- NẠP DỮ LIỆU KHỞI TẠO CHUẨN (Data Seeding)
-- =============================================================================

-- 1. Thêm Chi nhánh / Điểm kho
INSERT INTO branches (branch_id, branch_name, address, phone_number, email, is_active) VALUES
(1, 'Kho Tổng Hà Nội - Mỹ Phẩm Trung Tâm', 'Số 124 Hoàng Hoa Thám, Ba Đình, Hà Nội', '02438889999', 'hanoi.hub@cosmetic.vn', TRUE),
(2, 'Kho Chi Nhánh TP. Hồ Chí Minh', 'Số 456 Nguyễn Thị Minh Khai, Quận 3, TP.HCM', '02837778888', 'hcm.hub@cosmetic.vn', TRUE),
(3, 'Kho Trung Chuyển Đà Nẵng', 'Số 88 Nguyễn Văn Linh, Hải Châu, Đà Nẵng', '02363556677', 'danang.hub@cosmetic.vn', TRUE);

-- 2. Thêm Phân loại Ngành hàng chính (Cấp 1) và Danh mục sản phẩm con (Cấp 2)
INSERT INTO categories (category_id, category_code, category_name, description, parent_id) VALUES
(1, 'DM-SKIN', 'Chăm sóc da mặt (Skincare)', 'Serum, toner, kem dưỡng ẩm, kem chống nắng, nước tẩy trang', NULL),
(2, 'DM-MAKEUP', 'Trang điểm (Makeup)', 'Son môi, kem nền, phấn phủ, mascara, kẻ mắt', NULL),
(3, 'DM-HAIR', 'Chăm sóc tóc (Haircare)', 'Dầu gội, dầu xả, serum dưỡng tóc, xịt bưởi kích mọc tóc', NULL),
(4, 'DM-PERFUME', 'Nước hoa & Hương thơm (Fragrance)', 'Nước hoa EDP, EDT cao cấp, body mist', NULL),
(5, 'DM-BODY', 'Chăm sóc cơ thể (Body Care)', 'Sữa tắm, dưỡng thể, tẩy tế bào chết body', NULL),
(101, 'DM-FOAM', 'Sữa rửa mặt', 'Sữa rửa mặt tạo bọt, gel rửa mặt dịu nhẹ cho mọi loại da', 1),
(102, 'DM-SERUM', 'Serum & Tinh chất phục hồi', 'Serum B5, Hyaluronic Acid, Niacinamide, Vitamin C, Retinol', 1),
(103, 'DM-SUN', 'Kem & Sữa chống nắng', 'Kem chống nắng vật lý, hóa học, sữa chống nắng kiềm dầu SPF50+', 1),
(104, 'DM-CLEANSER', 'Nước tẩy trang & Làm sạch', 'Nước tẩy trang Micellar, dầu tẩy trang, sáp tẩy trang', 1),
(105, 'DM-CREAM', 'Kem dưỡng ẩm & Xịt khoáng', 'Kem dưỡng ẩm phục hồi, toner, lotion, xịt khoáng làm dịu da', 1),
(201, 'DM-SON', 'Son môi cao cấp', 'Son thỏi lì, son kem, son dưỡng có màu', 2),
(202, 'DM-POWDER', 'Phấn phủ & Kem nền', 'Phấn phủ kiềm dầu, cushion, kem nền che khuyết điểm', 2),
(301, 'DM-SHAMPOO', 'Dầu gội & Tinh chất dưỡng tóc', 'Dầu gội thảo dược, dầu xả, xịt dưỡng mọc tóc', 3),
(401, 'DM-EDP', 'Nước hoa EDP & EDT', 'Nước hoa nữ, nước hoa nam, tinh dầu nước hoa Pháp', 4),
(501, 'DM-BODYWASH', 'Sữa tắm & Dưỡng thể', 'Sữa tắm hương nước hoa, lotion dưỡng trắng body', 5);

-- 3. Thêm Nhà cung cấp
INSERT INTO suppliers (id, name, phone, email, address) VALUES
(1, 'L''Oréal Việt Nam - Phân phối chính hãng', '02839111888', 'contact@loreal.vn', 'Tòa nhà Vincom Center, Quận 1, TP.HCM'),
(2, 'Tập đoàn Mỹ phẩm Shiseido Việt Nam', '02838299888', 'supply@shiseido.com.vn', 'Tầng 27, Bitexco Financial Tower, TP.HCM'),
(3, 'AmorePacific Vietnam (Innisfree, Sulwhasoo, Laneige)', '02838247777', 'orders@amorepacific.vn', 'Tòa nhà Mplaza Saigon, Quận 1, TP.HCM'),
(4, 'Công ty Cổ phần Mỹ phẩm Thuần chay Cocoon Việt Nam', '02838383838', 'info@cocoonvietnam.com', 'Số 24 đường số 8, Phường An Phú, TP. Thủ Đức');

-- 4. Thêm 4 Nhân sự chuẩn (Chỉ 1 ADMIN duy nhất: admin, còn lại MANAGER và STAFF)
INSERT INTO users (user_id, staff_code, username, password, full_name, citizen_id, phone_number, email, position, branch_id, role) VALUES
(1, 'NV-ADMIN-00', 'admin', '$2a$10$wS2Wb1zQ7dIuFf2g1M122eFkS6pLqRkWYkCsqa53WJz0f/W15bxe2', 'Admin', '001095012345', '0901234567', 'admin@cosmetic.vn', 'Quản trị viên Hệ thống Cấp cao', 1, 'ADMIN'),
(2, 'NV-MGR-01', 'tiendat', '$2a$10$wS2Wb1zQ7dIuFf2g1M122eFkS6pLqRkWYkCsqa53WJz0f/W15bxe2', 'Nguyễn Quốc Tiến Đạt', '001098012301', '0903123401', 'tiendat.nguyen@cosmetic.vn', 'Trưởng Quản lý Vận hành Kho', 1, 'MANAGER'),
(3, 'NV-STAFF-01', 'thanhthao', '$2a$10$tZg/P21M1iFwYFpBsmzK1ec8eG7wUaW1iX89P2aG7gX0v/W15bxe2', 'Nguyễn Thị Thanh Thảo', '001202012303', '0903123403', 'thanhthao.nguyen@cosmetic.vn', 'Chuyên viên Điều phối & Kiểm kê Kho', 1, 'STAFF'),
(4, 'NV-STAFF-02', 'maiphuong', '$2a$10$tZg/P21M1iFwYFpBsmzK1ec8eG7wUaW1iX89P2aG7gX0v/W15bxe2', 'Đỗ Nguyễn Mai Phương', '079201012304', '0903123404', 'maiphuong.do@cosmetic.vn', 'Chuyên viên Nghiệp vụ Xuất Nhập Kho', 2, 'STAFF');
