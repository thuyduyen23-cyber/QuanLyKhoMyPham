package Group5.WarehouseManagement.Config;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;

import Group5.WarehouseManagement.Entity.Batch;
import Group5.WarehouseManagement.Entity.Branch;
import Group5.WarehouseManagement.Entity.Brand;
import Group5.WarehouseManagement.Entity.Category;
import Group5.WarehouseManagement.Entity.FinancialReport;
import Group5.WarehouseManagement.Entity.Product;
import Group5.WarehouseManagement.Entity.Supplier;
import Group5.WarehouseManagement.Entity.User;
import Group5.WarehouseManagement.Repository.BatchRepository;
import Group5.WarehouseManagement.Repository.BranchRepository;
import Group5.WarehouseManagement.Repository.BrandRepository;
import Group5.WarehouseManagement.Repository.CategoryRepository;
import Group5.WarehouseManagement.Repository.FinancialReportRepository;
import Group5.WarehouseManagement.Repository.ProductRepository;
import Group5.WarehouseManagement.Repository.SupplierRepository;
import Group5.WarehouseManagement.Repository.UserRepository;

/*@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedInitialData(
            UserRepository userRepo,
            BranchRepository branchRepo,
            CategoryRepository categoryRepo,
            SupplierRepository supplierRepo,
            ProductRepository productRepo,
            BatchRepository batchRepo,
            PasswordEncoder encoder) {
        return args -> {*/

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepo;
    private final BranchRepository branchRepo;
    private final CategoryRepository categoryRepo;
    private final SupplierRepository supplierRepo;
    private final ProductRepository productRepo;
    private final BatchRepository batchRepo;
    private final BrandRepository brandRepo;
    private final FinancialReportRepository financialReportRepo;
    private final PasswordEncoder encoder;
    private final JdbcTemplate jdbcTemplate;

    @Override
    @Transactional
    public void run(String... args) {
            // 1. Chi nhánh / Điểm kho
            Branch mainBranch = null;
            Branch hcmBranch = null;
            if (branchRepo.count() == 0) {
                mainBranch = branchRepo.save(Branch.builder()
                        .branchName("Kho Tổng Hà Nội - Mỹ Phẩm Trung Tâm")
                        .address("Số 124 Hoàng Hoa Thám, Ba Đình, Hà Nội")
                        .phoneNumber("02438889999")
                        .isActive(true)
                        .build());
                hcmBranch = branchRepo.save(Branch.builder()
                        .branchName("Kho Chi Nhánh TP. Hồ Chí Minh")
                        .address("Số 456 Nguyễn Thị Minh Khai, Quận 3, TP.HCM")
                        .phoneNumber("02837778888")
                        .isActive(true)
                        .build());
                branchRepo.save(Branch.builder()
                        .branchName("Kho Trung Chuyển Đà Nẵng")
                        .address("Số 88 Nguyễn Văn Linh, Hải Châu, Đà Nẵng")
                        .phoneNumber("02363556677")
                        .isActive(true)
                        .build());
            } else {
                List<Branch> list = branchRepo.findAll();
                mainBranch = list.get(0);
                hcmBranch = list.size() > 1 ? list.get(1) : mainBranch;
            }
            initOrUpdateUser(userRepo, encoder, "admin", "admin123", "NV-ADMIN-00",
                    "Admin", "Quản trị viên Hệ thống", "ADMIN",
                    null, null, null, null);

          
            initOrUpdateUser(userRepo, encoder, "tiendat", "tiendat123", "NV-MGR-01",
                    "Nguyễn Quốc Tiến Đạt", "Trưởng Quản lý Vận hành Kho", "MANAGER",
                    "0903123401", "001098012301", "tiendat.nguyen@cosmetic.vn", mainBranch);
        

            initOrUpdateUser(userRepo, encoder, "thanhthao", "thanhthao123", "NV-STAFF-01",
                    "Nguyễn Thị Thanh Thảo", "Chuyên viên Điều phối & Kiểm kê Kho", "STAFF",
                    "0903123403", "001202012303", "thanhthao.nguyen@cosmetic.vn", mainBranch);
            initOrUpdateUser(userRepo, encoder, "maiphuong", "maiphuong123", "NV-STAFF-02",
                    "Đỗ Nguyễn Mai Phương", "Chuyên viên Nghiệp vụ Xuất Nhập Kho", "STAFF",
                    "0903123404", "079201012304", "maiphuong.do@cosmetic.vn", hcmBranch != null ? hcmBranch : mainBranch);

            // Đảm bảo chỉ có 1 tài khoản ADMIN duy nhất
                userRepo.findAll().forEach(u -> {
                if (!"admin".equals(u.getUsername()) && "ADMIN".equalsIgnoreCase(u.getRole())) {
                        u.setRole("MANAGER");
                        userRepo.save(u);
                }
                });

            // 3. Danh mục mỹ phẩm (5 ngành hàng cha + 10 danh mục sản phẩm con)
            Category skincare = ensureCategory(categoryRepo, "DM-SKIN", "Chăm sóc da mặt (Skincare)",
                    "Serum, toner, kem dưỡng ẩm, kem chống nắng, nước tẩy trang", null);
            Category makeup = ensureCategory(categoryRepo, "DM-MAKEUP", "Trang điểm (Makeup)",
                    "Son môi, kem nền, phấn phủ, mascara, kẻ mắt", null);
            Category haircare = ensureCategory(categoryRepo, "DM-HAIR", "Chăm sóc tóc (Haircare)",
                    "Dầu gội, dầu xả, serum dưỡng tóc, xịt bưởi kích mọc tóc", null);
            Category perfume = ensureCategory(categoryRepo, "DM-PERFUME", "Nước hoa & Hương thơm (Fragrance)",
                    "Nước hoa EDP, EDT cao cấp, body mist", null);
            Category bodycare = ensureCategory(categoryRepo, "DM-BODY", "Chăm sóc cơ thể (Body Care)",
                    "Sữa tắm, dưỡng thể, tẩy tế bào chết body", null);

            Category subFoam = ensureCategory(categoryRepo, "DM-FOAM", "Sữa rửa mặt",
                    "Sữa rửa mặt tạo bọt, gel rửa mặt dịu nhẹ cho mọi loại da", skincare);
            Category subSerum = ensureCategory(categoryRepo, "DM-SERUM", "Serum & Tinh chất phục hồi",
                    "Serum B5, Hyaluronic Acid, Niacinamide, Vitamin C, Retinol", skincare);
            Category subSun = ensureCategory(categoryRepo, "DM-SUN", "Kem & Sữa chống nắng",
                    "Kem chống nắng vật lý, hóa học, sữa chống nắng kiềm dầu SPF50+", skincare);
            Category subCleanser = ensureCategory(categoryRepo, "DM-CLEANSER", "Nước tẩy trang & Làm sạch",
                    "Nước tẩy trang Micellar, dầu tẩy trang, sáp tẩy trang", skincare);
            Category subCream = ensureCategory(categoryRepo, "DM-CREAM", "Kem dưỡng ẩm & Xịt khoáng",
                    "Kem dưỡng ẩm phục hồi, toner, lotion, xịt khoáng làm dịu da", skincare);

            Category subSon = ensureCategory(categoryRepo, "DM-SON", "Son môi cao cấp",
                    "Son thỏi lì, son kem, son dưỡng có màu", makeup);
            Category subPowder = ensureCategory(categoryRepo, "DM-POWDER", "Phấn phủ & Kem nền",
                    "Phấn phủ kiềm dầu, cushion, kem nền che khuyết điểm", makeup);

            Category subShampoo = ensureCategory(categoryRepo, "DM-SHAMPOO", "Dầu gội & Tinh chất dưỡng tóc",
                    "Dầu gội thảo dược, dầu xả, xịt dưỡng mọc tóc", haircare);
            Category subEdp = ensureCategory(categoryRepo, "DM-EDP", "Nước hoa EDP & EDT",
                    "Nước hoa nữ, nước hoa nam, tinh dầu nước hoa Pháp", perfume);
            Category subBodywash = ensureCategory(categoryRepo, "DM-BODYWASH", "Sữa tắm & Dưỡng thể",
                    "Sữa tắm hương nước hoa, lotion dưỡng trắng body", bodycare);

            // 4. Nhà cung cấp mỹ phẩm
            if (supplierRepo.count() == 0) {
                supplierRepo.save(Supplier.builder()
                        .name("L'Oréal Việt Nam - Phân phối chính hãng")
                        .phone("02839111888")
                        .email("contact@loreal.vn")
                        .address("Tòa nhà Vincom Center, Quận 1, TP.HCM")
                        .build());
                supplierRepo.save(Supplier.builder()
                        .name("Tập đoàn Mỹ phẩm Shiseido Việt Nam")
                        .phone("02838299888")
                        .email("supply@shiseido.com.vn")
                        .address("Tầng 27, Bitexco Financial Tower, TP.HCM")
                        .build());
                supplierRepo.save(Supplier.builder()
                        .name("AmorePacific Vietnam (Innisfree, Sulwhasoo, Laneige)")
                        .phone("02838247777")
                        .email("orders@amorepacific.vn")
                        .address("Tòa nhà Mplaza Saigon, Quận 1, TP.HCM")
                        .build());
                supplierRepo.save(Supplier.builder()
                        .name("Công ty Cổ phần Mỹ phẩm Thuần chay Cocoon Việt Nam")
                        .phone("02838383838")
                        .email("info@cocoonvietnam.com")
                        .address("Số 24 đường số 8, Phường An Phú, TP. Thủ Đức")
                        .build());
            }

            // 5. Sản phẩm mỹ phẩm mẫu
            if (productRepo.count() == 0) {
                Product p1 = productRepo.save(Product.builder()
                        .sku("SKU-LAROCHE-B5")
                        .productName("Serum Phục Hồi Da La Roche-Posay Hyalu B5 30ml")
                        .category(skincare)
                        .unit("Chai")
                        .importPrice(new BigDecimal("680000"))
                        .sellingPrice(new BigDecimal("890000"))
                        .minStock(15)
                        .maxStock(200)
                        .status("ACTIVE")
                        .stockQuantity(85)
                        .build());

                Product p2 = productRepo.save(Product.builder()
                        .sku("SKU-MAC-RUBYWOO")
                        .productName("Son Thỏi MAC Retro Matte Lipstick #707 Ruby Woo")
                        .category(makeup)
                        .unit("Thỏi")
                        .importPrice(new BigDecimal("420000"))
                        .sellingPrice(new BigDecimal("580000"))
                        .minStock(20)
                        .maxStock(300)
                        .status("ACTIVE")
                        .stockQuantity(120)
                        .build());

                Product p3 = productRepo.save(Product.builder()
                        .sku("SKU-ANESSA-SUN")
                        .productName("Sữa Chống Nắng Anessa Perfect UV Sunscreen Skincare Milk SPF50+ 60ml")
                        .category(skincare)
                        .unit("Chai")
                        .importPrice(new BigDecimal("460000"))
                        .sellingPrice(new BigDecimal("625000"))
                        .minStock(25)
                        .maxStock(250)
                        .status("ACTIVE")
                        .stockQuantity(18) // Cận ngưỡng tồn kho tối thiểu
                        .build());

                Product p4 = productRepo.save(Product.builder()
                        .sku("SKU-BIODERMA-500")
                        .productName("Nước Tẩy Trang Bioderma Sensibio H2O Nắp Hồng 500ml")
                        .category(skincare)
                        .unit("Chai")
                        .importPrice(new BigDecimal("320000"))
                        .sellingPrice(new BigDecimal("450000"))
                        .minStock(30)
                        .maxStock(400)
                        .status("ACTIVE")
                        .stockQuantity(8) // Cảnh báo tồn kho thấp!
                        .build());

                Product p5 = productRepo.save(Product.builder()
                        .sku("SKU-COCOON-POMELO")
                        .productName("Dầu Gội Bưởi Cocoon Giảm Gãy Rụng & Kích Thích Mọc Tóc 310ml")
                        .category(haircare)
                        .unit("Chai")
                        .importPrice(new BigDecimal("185000"))
                        .sellingPrice(new BigDecimal("245000"))
                        .minStock(20)
                        .maxStock(300)
                        .status("ACTIVE")
                        .stockQuantity(150)
                        .build());

                Product p6 = productRepo.save(Product.builder()
                        .sku("SKU-CHANEL-COCO-50")
                        .productName("Nước Hoa Nữ Chanel Coco Mademoiselle Eau De Parfum 50ml")
                        .category(perfume)
                        .unit("Chai")
                        .importPrice(new BigDecimal("2850000"))
                        .sellingPrice(new BigDecimal("3650000"))
                        .minStock(5)
                        .maxStock(50)
                        .status("ACTIVE")
                        .stockQuantity(24)
                        .build());

                Product p7 = productRepo.save(Product.builder()
                        .sku("SKU-INNI-POWDER")
                        .productName("Phấn Phủ Kiềm Dầu Innisfree No-Sebum Mineral Powder 5g")
                        .category(makeup)
                        .unit("Hộp")
                        .importPrice(new BigDecimal("95000"))
                        .sellingPrice(new BigDecimal("150000"))
                        .minStock(30)
                        .maxStock(500)
                        .status("ACTIVE")
                        .stockQuantity(210)
                        .build());

                // 6. Lô hàng mỹ phẩm (Batches & FEFO)
                LocalDate now = LocalDate.now();
                batchRepo.save(Batch.builder()
                        .product(p1)
                        .batchCode("LOT-B5-2026A")
                        .manufactureDate(now.minusMonths(6))
                        .expiryDate(now.plusMonths(24)) // Còn hạn dài
                        .build());

                batchRepo.save(Batch.builder()
                        .product(p3)
                        .batchCode("LOT-ANE-2025D")
                        .manufactureDate(now.minusMonths(20))
                        .expiryDate(now.plusDays(40)) // Sắp hết hạn < 60 ngày!
                        .build());

                batchRepo.save(Batch.builder()
                        .product(p4)
                        .batchCode("LOT-BIO-2024X")
                        .manufactureDate(now.minusMonths(36))
                        .expiryDate(now.minusDays(15)) // Đã hết hạn!
                        .build());

                System.out.println(">>> Đã khởi tạo dữ liệu mẫu kho mỹ phẩm phong phú thành công!");
            }

            // Tự động phân loại và cập nhật các sản phẩm cũ trong DB chưa được gán vào danh mục con hoặc thiếu brand
            for (Product p : productRepo.findAll()) {
                boolean changed = false;
                String text = ((p.getProductName() != null ? p.getProductName() : "") + " " + (p.getSku() != null ? p.getSku() : "")).toLowerCase();

                if (p.getBrand() == null || p.getBrand().isBlank() || "Khác".equalsIgnoreCase(p.getBrand())) {
                    if (text.contains("la roche")) { p.setBrand("La Roche-Posay"); changed = true; }
                    else if (text.contains("cerave")) { p.setBrand("CeraVe"); changed = true; }
                    else if (text.contains("anessa")) { p.setBrand("Anessa"); changed = true; }
                    else if (text.contains("bioderma")) { p.setBrand("Bioderma"); changed = true; }
                    else if (text.contains("estee") || text.contains("estée")) { p.setBrand("Estée Lauder"); changed = true; }
                    else if (text.contains("simple")) { p.setBrand("Simple"); changed = true; }
                    else if (text.contains("avene")) { p.setBrand("Avene"); changed = true; }
                    else if (text.contains("mac")) { p.setBrand("M.A.C"); changed = true; }
                    else if (text.contains("innisfree") || text.contains("inni")) { p.setBrand("Innisfree"); changed = true; }
                    else if (text.contains("cocoon")) { p.setBrand("Cocoon"); changed = true; }
                    else if (text.contains("chanel")) { p.setBrand("Chanel"); changed = true; }
                }

                Category cat = p.getCategory();
                if (cat == null || cat.getParent() == null) {
                    Category targetSub = null;
                    if (text.contains("srm") || text.contains("sữa rửa mặt") || text.contains("sua rua mat") || text.contains("foaming")) {
                        targetSub = subFoam;
                    } else if (text.contains("serum") || text.contains("tinh chất") || text.contains("tinh chat") || text.contains("hyalu b5") || text.contains("repair")) {
                        targetSub = subSerum;
                    } else if (text.contains("chống nắng") || text.contains("chong nang") || text.contains("anessa") || text.contains("spf")) {
                        targetSub = subSun;
                    } else if (text.contains("tẩy trang") || text.contains("tay trang") || text.contains("sensibio") || text.contains("bioderma")) {
                        targetSub = subCleanser;
                    } else if (text.contains("kem dưỡng") || text.contains("dưỡng ẩm") || text.contains("xịt khoáng") || text.contains("simple") || text.contains("avene")) {
                        targetSub = subCream;
                    } else if (text.contains("son") || text.contains("lipstick") || text.contains("ruby woo")) {
                        targetSub = subSon;
                    } else if (text.contains("phấn") || text.contains("kem nền") || text.contains("powder") || text.contains("cushion")) {
                        targetSub = subPowder;
                    } else if (text.contains("dầu gội") || text.contains("tóc") || text.contains("pomelo") || text.contains("bưởi")) {
                        targetSub = subShampoo;
                    } else if (text.contains("nước hoa") || text.contains("parfum") || text.contains("coco")) {
                        targetSub = subEdp;
                    } else if (text.contains("sữa tắm") || text.contains("dưỡng thể") || text.contains("body")) {
                        targetSub = subBodywash;
                    } else if (cat != null) {
                        if (cat.getCategoryId().equals(makeup.getCategoryId())) targetSub = subSon;
                        else if (cat.getCategoryId().equals(haircare.getCategoryId())) targetSub = subShampoo;
                        else if (cat.getCategoryId().equals(perfume.getCategoryId())) targetSub = subEdp;
                        else if (cat.getCategoryId().equals(bodycare.getCategoryId())) targetSub = subBodywash;
                        else targetSub = subCream;
                    } else {
                        targetSub = subCream;
                    }

                    if (targetSub != null) {
                        p.setCategory(targetSub);
                        changed = true;
                    }
                }

                if (changed) {
                    productRepo.save(p);
                }
            }

            // Khởi tạo danh mục Thương hiệu mỹ phẩm trong bảng brands (DBeaver)
            if (brandRepo.count() == 0) {
                List<Supplier> allSups = supplierRepo.findAll();
                Supplier sup1 = allSups.size() > 0 ? allSups.get(0) : null;
                Supplier sup2 = allSups.size() > 1 ? allSups.get(1) : sup1;
                Supplier sup3 = allSups.size() > 2 ? allSups.get(2) : sup1;
                Supplier sup4 = allSups.size() > 3 ? allSups.get(3) : sup1;

                brandRepo.saveAll(List.of(
                        Brand.builder().brandName("La Roche-Posay").supplier(sup1).country("Pháp").description("Thương hiệu dược mỹ phẩm hàng đầu cho làn da nhạy cảm").status("ACTIVE").build(),
                        Brand.builder().brandName("CeraVe").supplier(sup1).country("Mỹ").description("Thương hiệu chăm sóc da phát triển bởi các chuyên gia da liễu").status("ACTIVE").build(),
                        Brand.builder().brandName("Bioderma").supplier(sup1).country("Pháp").description("Thương hiệu dược mỹ phẩm sinh học hàng đầu nước Pháp").status("ACTIVE").build(),
                        Brand.builder().brandName("Shiseido").supplier(sup2).country("Nhật Bản").description("Thương hiệu mỹ phẩm cao cấp lâu đời Nhật Bản").status("ACTIVE").build(),
                        Brand.builder().brandName("Anessa").supplier(sup2).country("Nhật Bản").description("Nhãn hàng chống nắng số 1 Nhật Bản thuộc tập đoàn Shiseido").status("ACTIVE").build(),
                        Brand.builder().brandName("Innisfree").supplier(sup3).country("Hàn Quốc").description("Thương hiệu mỹ phẩm chiết xuất thiên nhiên từ đảo Jeju").status("ACTIVE").build(),
                        Brand.builder().brandName("Laneige").supplier(sup3).country("Hàn Quốc").description("Thương hiệu dưỡng ẩm hàng đầu châu Á").status("ACTIVE").build(),
                        Brand.builder().brandName("Cocoon").supplier(sup4).country("Việt Nam").description("Mỹ phẩm thuần chay từ nguyên liệu thiên nhiên Việt Nam").status("ACTIVE").build()
                ));
            }

            // Tự động xóa 3 cột cũ (branch_id, created_by, created_at) nếu bảng financial_reports đã được tạo từ lần chạy trước
            dropLegacyReportColumnsIfExist();

            // Khởi tạo mẫu báo cáo thống kê nhập xuất trong bảng financial_reports để xem trên DBeaver
            if (financialReportRepo.count() == 0) {
                financialReportRepo.save(FinancialReport.builder()
                        .reportMonth(11)
                        .reportYear(2026)
                        .totalImportTickets(2)
                        .totalImportQuantity(260)
                        .totalImportAmount(new BigDecimal("116600000"))
                        .totalExportTickets(2)
                        .totalExportQuantity(50)
                        .totalExportAmount(new BigDecimal("38300000"))
                        .totalTurnoverAmount(new BigDecimal("154900000"))
                        .balanceDifference(new BigDecimal("78300000"))
                        .build());

                financialReportRepo.save(FinancialReport.builder()
                        .reportMonth(null)
                        .reportYear(2026)
                        .totalImportTickets(4)
                        .totalImportQuantity(450)
                        .totalImportAmount(new BigDecimal("229600000"))
                        .totalExportTickets(2)
                        .totalExportQuantity(50)
                        .totalExportAmount(new BigDecimal("38300000"))
                        .totalTurnoverAmount(new BigDecimal("267900000"))
                        .balanceDifference(new BigDecimal("191300000"))
                        .build());
            }
    }

    private void dropLegacyReportColumnsIfExist() {
        try {
            List<String> fks = jdbcTemplate.queryForList(
                    "SELECT CONSTRAINT_NAME FROM information_schema.KEY_COLUMN_USAGE "
                    + "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'financial_reports' "
                    + "AND COLUMN_NAME IN ('branch_id', 'created_by') AND REFERENCED_TABLE_NAME IS NOT NULL",
                    String.class);
            for (String fk : fks) {
                try {
                    jdbcTemplate.execute("ALTER TABLE financial_reports DROP FOREIGN KEY `" + fk + "`");
                } catch (Exception ignored) {
                }
            }
            for (String col : List.of("branch_id", "created_by", "created_at", "report_code")) {
                Integer count = jdbcTemplate.queryForObject(
                        "SELECT COUNT(*) FROM information_schema.COLUMNS "
                        + "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'financial_reports' AND COLUMN_NAME = ?",
                        Integer.class, col);
                if (count != null && count > 0) {
                    jdbcTemplate.execute("ALTER TABLE financial_reports DROP COLUMN `" + col + "`");
                }
            }
            Integer brandCodeCol = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM information_schema.COLUMNS "
                    + "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'brands' AND COLUMN_NAME = 'brand_code'",
                    Integer.class);
            if (brandCodeCol != null && brandCodeCol > 0) {
                jdbcTemplate.execute("ALTER TABLE brands DROP COLUMN `brand_code`");
            }
            for (String tbl : List.of("import_tickets", "export_tickets")) {
                Integer stCol = jdbcTemplate.queryForObject(
                        "SELECT COUNT(*) FROM information_schema.COLUMNS "
                        + "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = 'status'",
                        Integer.class, tbl);
                if (stCol != null && stCol > 0) {
                    jdbcTemplate.execute("ALTER TABLE `" + tbl + "` DROP COLUMN `status`");
                }
            }
            // Xóa cột dư product_id khỏi export_ticket_details (vì đã liên kết qua batch_id -> batches.product_id)
            List<String> expDetailFks = jdbcTemplate.queryForList(
                    "SELECT CONSTRAINT_NAME FROM information_schema.KEY_COLUMN_USAGE "
                    + "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'export_ticket_details' "
                    + "AND COLUMN_NAME = 'product_id' AND REFERENCED_TABLE_NAME IS NOT NULL",
                    String.class);
            for (String fk : expDetailFks) {
                try {
                    jdbcTemplate.execute("ALTER TABLE export_ticket_details DROP FOREIGN KEY `" + fk + "`");
                } catch (Exception ignored) {
                }
            }
            Integer expProdCol = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM information_schema.COLUMNS "
                    + "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'export_ticket_details' AND COLUMN_NAME = 'product_id'",
                    Integer.class);
            if (expProdCol != null && expProdCol > 0) {
                jdbcTemplate.execute("ALTER TABLE export_ticket_details DROP COLUMN `product_id`");
            }
        } catch (Exception ignored) {
        }
    }

    private Category ensureCategory(CategoryRepository categoryRepo, String code, String name, String desc, Category parent) {
        return categoryRepo.findAll().stream()
                .filter(c -> (code != null && code.equalsIgnoreCase(c.getCategoryCode()))
                        || name.equalsIgnoreCase(c.getCategoryName()))
                .findFirst()
                .map(existing -> {
                    boolean updated = false;
                    if (existing.getCategoryCode() == null || existing.getCategoryCode().isBlank()) {
                        existing.setCategoryCode(code);
                        updated = true;
                    }
                    if (parent != null && existing.getParent() == null) {
                        existing.setParent(parent);
                        updated = true;
                    }
                    return updated ? categoryRepo.save(existing) : existing;
                })
                .orElseGet(() -> categoryRepo.save(Category.builder()
                        .categoryCode(code)
                        .categoryName(name)
                        .description(desc)
                        .parent(parent)
                        .build()));
    }

    private void initOrUpdateUser(UserRepository userRepo, PasswordEncoder encoder,
                                  String username, String rawPassword, String staffCode, String fullName,
                                  String position, String role, String phone,
                                  String citizenId, String email, Branch branch) {
        User user = userRepo.findByUsername(username).orElse(null);
        if (user == null) {
            user = User.builder()
                    .username(username)
                    .password(encoder.encode(rawPassword))
                    .staffCode(staffCode)
                    .fullName(fullName)
                    .position(position)
                    .role(role)
                    .phoneNumber(phone)
                    .citizenId(citizenId)
                    .email(email)
                    .branch(branch)
                    .build();
        } else {
            user.setStaffCode(staffCode);
            user.setFullName(fullName);
            user.setPosition(position);
            user.setRole(role);
            user.setPhoneNumber(phone);
            user.setCitizenId(citizenId);
            user.setEmail(email);
            if (branch != null) {
                user.setBranch(branch);
            } else if ("ADMIN".equalsIgnoreCase(role)) {
                user.setBranch(null);
            }
            if (rawPassword != null && !rawPassword.isBlank()) {
                user.setPassword(encoder.encode(rawPassword));
            }
        }
        userRepo.save(user);
    }
}