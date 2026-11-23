package Group5.WarehouseManagement.Config;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import Group5.WarehouseManagement.Entity.Batch;
import Group5.WarehouseManagement.Entity.Branch;
import Group5.WarehouseManagement.Entity.Category;
import Group5.WarehouseManagement.Entity.Product;
import Group5.WarehouseManagement.Entity.Supplier;
import Group5.WarehouseManagement.Entity.User;
import Group5.WarehouseManagement.Repository.BatchRepository;
import Group5.WarehouseManagement.Repository.BranchRepository;
import Group5.WarehouseManagement.Repository.CategoryRepository;
import Group5.WarehouseManagement.Repository.ProductRepository;
import Group5.WarehouseManagement.Repository.SupplierRepository;
import Group5.WarehouseManagement.Repository.UserRepository;

@Configuration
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
        return args -> {
            // 1. Chi nhánh / Điểm kho
            Branch mainBranch = null;
            Branch hcmBranch = null;
            if (branchRepo.count() == 0) {
                mainBranch = branchRepo.save(Branch.builder()
                        .branchCode("CN-HN-01")
                        .branchName("Kho Tổng Hà Nội - Mỹ Phẩm Trung Tâm")
                        .address("Số 124 Hoàng Hoa Thám, Ba Đình, Hà Nội")
                        .phoneNumber("02438889999")
                        .isActive(true)
                        .build());
                hcmBranch = branchRepo.save(Branch.builder()
                        .branchCode("CN-HCM-02")
                        .branchName("Kho Chi Nhánh TP. Hồ Chí Minh")
                        .address("Số 456 Nguyễn Thị Minh Khai, Quận 3, TP.HCM")
                        .phoneNumber("02837778888")
                        .isActive(true)
                        .build());
                branchRepo.save(Branch.builder()
                        .branchCode("CN-DN-03")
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
                    "Admin", "Quản trị viên Hệ thống Cấp cao", "ADMIN",
                    "0901234567", "001095012345", "admin@cosmetic.vn", mainBranch);

          
            initOrUpdateUser(userRepo, encoder, "tiendat", "tiendat123", "NV-MGR-01",
                    "Nguyễn Quốc Tiến Đạt", "Trưởng Quản lý Vận hành Kho", "MANAGER",
                    "0903123401", "001098012301", "tiendat.nguyen@cosmetic.vn", mainBranch);
        

            initOrUpdateUser(userRepo, encoder, "thanhthao", "thanhthao123", "NV-STAFF-01",
                    "Nguyễn Thị Thanh Thảo", "Chuyên viên Điều phối & Kiểm kê Kho", "STAFF",
                    "0903123403", "001202012303", "thanhthao.nguyen@cosmetic.vn", mainBranch);
            initOrUpdateUser(userRepo, encoder, "maiphuong", "maiphuong123", "NV-STAFF-02",
                    "Đỗ Nguyễn Mai Phương", "Chuyên viên Nghiệp vụ Xuất Nhập Kho", "STAFF",
                    "0903123404", "079201012304", "maiphuong.do@cosmetic.vn", hcmBranch != null ? hcmBranch : mainBranch);

            // Đảm bảo chỉ có 1 tài khoản ADMIN duy nhất, xóa user cũ thuyduyen nếu có
            userRepo.findByUsername("thuyduyen").ifPresent(userRepo::delete);
            userRepo.findAll().forEach(u -> {
                if (!"admin".equals(u.getUsername()) && "ADMIN".equalsIgnoreCase(u.getRole())) {
                    u.setRole("MANAGER");
                    userRepo.save(u);
                }
            });

            // 3. Danh mục mỹ phẩm
            Category skincare = null;
            Category makeup = null;
            Category haircare = null;
            Category perfume = null;
            Category bodycare = null;

            if (categoryRepo.count() == 0) {
                skincare = categoryRepo.save(Category.builder()
                        .categoryCode("DM-SKIN")
                        .categoryName("Chăm sóc da mặt (Skincare)")
                        .description("Serum, toner, kem dưỡng ẩm, kem chống nắng, nước tẩy trang")
                        .build());
                makeup = categoryRepo.save(Category.builder()
                        .categoryCode("DM-MAKEUP")
                        .categoryName("Trang điểm (Makeup)")
                        .description("Son môi, kem nền, phấn phủ, mascara, kẻ mắt")
                        .build());
                haircare = categoryRepo.save(Category.builder()
                        .categoryCode("DM-HAIR")
                        .categoryName("Chăm sóc tóc (Haircare)")
                        .description("Dầu gội, dầu xả, serum dưỡng tóc, xịt bưởi kích mọc tóc")
                        .build());
                perfume = categoryRepo.save(Category.builder()
                        .categoryCode("DM-PERFUME")
                        .categoryName("Nước hoa & Hương thơm (Fragrance)")
                        .description("Nước hoa EDP, EDT cao cấp, body mist")
                        .build());
                bodycare = categoryRepo.save(Category.builder()
                        .categoryCode("DM-BODY")
                        .categoryName("Chăm sóc cơ thể (Body Care)")
                        .description("Sữa tắm, dưỡng thể, tẩy tế bào chết body")
                        .build());
            } else {
                List<Category> cats = categoryRepo.findAll();
                skincare = cats.get(0);
                makeup = cats.size() > 1 ? cats.get(1) : cats.get(0);
                haircare = cats.size() > 2 ? cats.get(2) : cats.get(0);
                perfume = cats.size() > 3 ? cats.get(3) : cats.get(0);
                bodycare = cats.size() > 4 ? cats.get(4) : cats.get(0);
            }

            // 4. Nhà cung cấp mỹ phẩm
            if (supplierRepo.count() == 0) {
                supplierRepo.save(Supplier.builder()
                        .supplierCode("NCC-LOREAL")
                        .name("L'Oréal Việt Nam - Phân phối chính hãng")
                        .phone("02839111888")
                        .email("contact@loreal.vn")
                        .address("Tòa nhà Vincom Center, Quận 1, TP.HCM")
                        .build());
                supplierRepo.save(Supplier.builder()
                        .supplierCode("NCC-SHISEIDO")
                        .name("Tập đoàn Mỹ phẩm Shiseido Việt Nam")
                        .phone("02838299888")
                        .email("supply@shiseido.com.vn")
                        .address("Tầng 27, Bitexco Financial Tower, TP.HCM")
                        .build());
                supplierRepo.save(Supplier.builder()
                        .supplierCode("NCC-AMORE")
                        .name("AmorePacific Vietnam (Innisfree, Sulwhasoo, Laneige)")
                        .phone("02838247777")
                        .email("orders@amorepacific.vn")
                        .address("Tòa nhà Mplaza Saigon, Quận 1, TP.HCM")
                        .build());
                supplierRepo.save(Supplier.builder()
                        .supplierCode("NCC-COCOON")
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
        };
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
            }
            if (rawPassword != null && !rawPassword.isBlank()) {
                user.setPassword(encoder.encode(rawPassword));
            }
        }
        userRepo.save(user);
    }
}