export const initialCategories = [
  // Ngành hàng chính (Parent Categories)
  { categoryId: 1, categoryCode: "DM-SKIN", categoryName: "Chăm sóc da mặt (Skincare)", description: "Ngành hàng dưỡng da: Serum, toner, kem dưỡng ẩm, chống nắng, nước tẩy trang", parentId: null, productCount: 4 },
  { categoryId: 2, categoryCode: "DM-MAKEUP", categoryName: "Trang điểm (Makeup)", description: "Ngành hàng trang điểm: Son môi, kem nền, phấn phủ, mascara", parentId: null, productCount: 2 },
  { categoryId: 3, categoryCode: "DM-HAIR", categoryName: "Chăm sóc tóc (Haircare)", description: "Ngành hàng chăm sóc tóc: Dầu gội, dầu xả, dưỡng mọc tóc", parentId: null, productCount: 1 },
  { categoryId: 4, categoryCode: "DM-PERFUME", categoryName: "Nước hoa & Hương thơm (Fragrance)", description: "Ngành hàng nước hoa EDP, EDT cao cấp, body mist", parentId: null, productCount: 1 },
  { categoryId: 5, categoryCode: "DM-BODY", categoryName: "Chăm sóc cơ thể (Body Care)", description: "Ngành hàng chăm sóc cơ thể: Sữa tắm, dưỡng thể, tẩy tế bào chết", parentId: null, productCount: 1 },

  // Danh mục trung gian / Danh mục con (Subcategories)
  { categoryId: 12, categoryCode: "DM-FOAM", categoryName: "Sữa rửa mặt", description: "Thuộc ngành hàng Chăm sóc da mặt", parentId: 1, parentName: "Chăm sóc da mặt (Skincare)", productCount: 2 },
  { categoryId: 6, categoryCode: "DM-SERUM", categoryName: "Serum & Tinh chất phục hồi", description: "Thuộc ngành hàng Chăm sóc da mặt", parentId: 1, parentName: "Chăm sóc da mặt (Skincare)", productCount: 2 },
  { categoryId: 7, categoryCode: "DM-SUN", categoryName: "Kem & Sữa chống nắng", description: "Thuộc ngành hàng Chăm sóc da mặt", parentId: 1, parentName: "Chăm sóc da mặt (Skincare)", productCount: 1 },
  { categoryId: 8, categoryCode: "DM-CLEANSER", categoryName: "Nước tẩy trang & Làm sạch", description: "Thuộc ngành hàng Chăm sóc da mặt", parentId: 1, parentName: "Chăm sóc da mặt (Skincare)", productCount: 1 },
  { categoryId: 13, categoryCode: "DM-CREAM", categoryName: "Kem dưỡng ẩm & Xịt khoáng", description: "Thuộc ngành hàng Chăm sóc da mặt", parentId: 1, parentName: "Chăm sóc da mặt (Skincare)", productCount: 2 },
  { categoryId: 9, categoryCode: "DM-SON", categoryName: "Son môi (Lipstick)", description: "Thuộc ngành hàng Trang điểm", parentId: 2, parentName: "Trang điểm (Makeup)", productCount: 1 },
  { categoryId: 10, categoryCode: "DM-POWDER", categoryName: "Phấn phủ & Kem nền", description: "Thuộc ngành hàng Trang điểm", parentId: 2, parentName: "Trang điểm (Makeup)", productCount: 1 },
  { categoryId: 11, categoryCode: "DM-SHAMPOO", categoryName: "Dầu gội & Chăm sóc tóc", description: "Thuộc ngành hàng Chăm sóc tóc", parentId: 3, parentName: "Chăm sóc tóc (Haircare)", productCount: 1 },
  { categoryId: 14, categoryCode: "DM-EDP", categoryName: "Nước hoa cao cấp (EDP/EDT)", description: "Thuộc ngành hàng Nước hoa & Hương thơm", parentId: 4, parentName: "Nước hoa & Hương thơm (Fragrance)", productCount: 1 },
  { categoryId: 15, categoryCode: "DM-BODYWASH", categoryName: "Sữa tắm & Dưỡng thể", description: "Thuộc ngành hàng Chăm sóc cơ thể", parentId: 5, parentName: "Chăm sóc cơ thể (Body Care)", productCount: 1 },
];

export const initialBranches = [
  { branchId: 1, branchName: "Kho Tổng Hà Nội - Mỹ Phẩm Trung Tâm", address: "Số 124 Hoàng Hoa Thám, Ba Đình, Hà Nội", phoneNumber: "02438889999", email: "hanoi.wh@cosmetics.vn", isActive: true },
  { branchId: 2, branchName: "Kho Chi Nhánh TP. Hồ Chí Minh", address: "Số 456 Nguyễn Thị Minh Khai, Quận 3, TP.HCM", phoneNumber: "02837778888", email: "hcm.wh@cosmetics.vn", isActive: true },
  { branchId: 3, branchName: "Kho Trung Chuyển Đà Nẵng", address: "Số 88 Nguyễn Văn Linh, Hải Châu, Đà Nẵng", phoneNumber: "02363556677", email: "danang.wh@cosmetics.vn", isActive: true }
];

export const initialSuppliers = [
  { id: 1, supplierCode: "NCC-LOREAL", name: "L'Oréal Việt Nam - Phân phối chính hãng", phone: "02839111888", email: "contact@loreal.vn", address: "Tòa nhà Vincom Center, Quận 1, TP.HCM" },
  { id: 2, supplierCode: "NCC-SHISEIDO", name: "Tập đoàn Mỹ phẩm Shiseido Việt Nam", phone: "02838299888", email: "supply@shiseido.com.vn", address: "Tầng 27, Bitexco Financial Tower, TP.HCM" },
  { id: 3, supplierCode: "NCC-AMORE", name: "AmorePacific Vietnam (Innisfree, Laneige)", phone: "02838247777", email: "orders@amorepacific.vn", address: "Tòa nhà Mplaza Saigon, Quận 1, TP.HCM" },
  { id: 4, supplierCode: "NCC-COCOON", name: "Công ty Cổ phần Mỹ phẩm Cocoon Việt Nam", phone: "02838383838", email: "info@cocoonvietnam.com", address: "Số 24 đường số 8, Phường An Phú, TP. Thủ Đức" }
];

export const initialBrands = [
  {
    brandId: 1,
    brandCode: "TH-LRP",
    brandName: "La Roche-Posay",
    supplierId: 1,
    supplierName: "L'Oréal Việt Nam - Phân phối chính hãng",
    country: "Pháp",
    description: "Thương hiệu dược mỹ phẩm hàng đầu của tập đoàn L'Oréal chuyên biệt cho làn da nhạy cảm",
    status: "ACTIVE"
  },
  {
    brandId: 2,
    brandCode: "TH-CERAVE",
    brandName: "CeraVe",
    supplierId: 1,
    supplierName: "L'Oréal Việt Nam - Phân phối chính hãng",
    country: "Mỹ",
    description: "Thương hiệu chăm sóc da phát triển bởi các chuyên gia da liễu với 3 ceramide thiết yếu",
    status: "ACTIVE"
  },
  {
    brandId: 3,
    brandCode: "TH-SHISEIDO",
    brandName: "Shiseido",
    supplierId: 2,
    supplierName: "Tập đoàn Mỹ phẩm Shiseido Việt Nam",
    country: "Nhật Bản",
    description: "Thương hiệu mỹ phẩm cao cấp và lâu đời hàng đầu Nhật Bản",
    status: "ACTIVE"
  },
  {
    brandId: 4,
    brandCode: "TH-ANESSA",
    brandName: "Anessa",
    supplierId: 2,
    supplierName: "Tập đoàn Mỹ phẩm Shiseido Việt Nam",
    country: "Nhật Bản",
    description: "Nhãn hàng chống nắng số 1 Nhật Bản thuộc tập đoàn Shiseido suốt 21 năm liên tiếp",
    status: "ACTIVE"
  },
  {
    brandId: 5,
    brandCode: "TH-INNIS",
    brandName: "Innisfree",
    supplierId: 3,
    supplierName: "AmorePacific Vietnam (Innisfree, Laneige)",
    country: "Hàn Quốc",
    description: "Thương hiệu mỹ phẩm chiết xuất thiên nhiên từ đảo Jeju xinh đẹp của AmorePacific",
    status: "ACTIVE"
  },
  {
    brandId: 6,
    brandCode: "TH-LANEIGE",
    brandName: "Laneige",
    supplierId: 3,
    supplierName: "AmorePacific Vietnam (Innisfree, Laneige)",
    country: "Hàn Quốc",
    description: "Thương hiệu làm đẹp dưỡng ẩm hàng đầu châu Á với công nghệ cấp nước độc quyền Water Bank",
    status: "ACTIVE"
  },
  {
    brandId: 7,
    brandCode: "TH-COCOON",
    brandName: "Cocoon",
    supplierId: 4,
    supplierName: "Công ty Cổ phần Mỹ phẩm Cocoon Việt Nam",
    country: "Việt Nam",
    description: "Mỹ phẩm thuần chay 100% từ nguyên liệu nông nghiệp đặc hữu Việt Nam (cà phê Đắk Lắk, bí đao...)",
    status: "ACTIVE"
  }
];

export const initialProducts = [
  {
    productId: 1,
    sku: "SKU-SERUM-LAROCHE-V1",
    productName: "Serum Phục Hồi Da La Roche-Posay Hyalu B5 30ml",
    categoryId: 6,
    categoryName: "Serum & Tinh chất phục hồi",
    parentCategoryId: 1,
    parentCategoryName: "Chăm sóc da mặt (Skincare)",
    unit: "Chai",
    importPrice: 680000,
    sellingPrice: 890000,
    minStock: 20,
    status: "ACTIVE",
    stockQuantity: 85,
    isLowStock: false,
    brand: "La Roche-Posay",
    version: 1
  },
  {
    productId: 2,
    sku: "SKU-SON-MAC-V2",
    productName: "Son Thỏi MAC Retro Matte Lipstick #707 Ruby Woo",
    categoryId: 9,
    categoryName: "Son môi (Lipstick)",
    parentCategoryId: 2,
    parentCategoryName: "Trang điểm (Makeup)",
    unit: "Thỏi",
    importPrice: 420000,
    sellingPrice: 580000,
    minStock: 25,
    status: "ACTIVE",
    stockQuantity: 120,
    isLowStock: false,
    brand: "M.A.C",
    version: 1
  },
  {
    productId: 3,
    sku: "SKU-SUN-ANESSA-V3",
    productName: "Sữa Chống Nắng Anessa Perfect UV Milk SPF50+ 60ml",
    categoryId: 7,
    categoryName: "Kem & Sữa chống nắng",
    parentCategoryId: 1,
    parentCategoryName: "Chăm sóc da mặt (Skincare)",
    unit: "Chai",
    importPrice: 460000,
    sellingPrice: 625000,
    minStock: 25,
    status: "ACTIVE",
    stockQuantity: 18,
    isLowStock: true,
    brand: "Anessa",
    version: 1
  },
  {
    productId: 4,
    sku: "SKU-CLEANSER-BIODERMA-V4",
    productName: "Nước Tẩy Trang Bioderma Sensibio H2O Nắp Hồng 500ml",
    categoryId: 8,
    categoryName: "Nước tẩy trang & Làm sạch",
    parentCategoryId: 1,
    parentCategoryName: "Chăm sóc da mặt (Skincare)",
    unit: "Chai",
    importPrice: 320000,
    sellingPrice: 450000,
    minStock: 30,
    status: "ACTIVE",
    stockQuantity: 8,
    isLowStock: true,
    brand: "Bioderma",
    version: 1
  },
  {
    productId: 5,
    sku: "SKU-SHAMPOO-COCOON-V5",
    productName: "Dầu Gội Bưởi Cocoon Giảm Gãy Rụng & Kích Thích Mọc Tóc 310ml",
    categoryId: 11,
    categoryName: "Dầu gội & Chăm sóc tóc",
    parentCategoryId: 3,
    parentCategoryName: "Chăm sóc tóc (Haircare)",
    unit: "Chai",
    importPrice: 185000,
    sellingPrice: 245000,
    minStock: 20,
    status: "ACTIVE",
    stockQuantity: 150,
    isLowStock: false,
    brand: "Cocoon",
    version: 1
  },
  {
    productId: 6,
    sku: "SKU-PERFUME-CHANEL-V6",
    productName: "Nước Hoa Nữ Chanel Coco Mademoiselle Eau De Parfum 50ml",
    categoryId: 14,
    categoryName: "Nước hoa cao cấp (EDP/EDT)",
    parentCategoryId: 4,
    parentCategoryName: "Nước hoa & Hương thơm (Fragrance)",
    unit: "Chai",
    importPrice: 2850000,
    sellingPrice: 3650000,
    minStock: 5,
    status: "ACTIVE",
    stockQuantity: 24,
    isLowStock: false,
    brand: "Chanel",
    version: 1
  },
  {
    productId: 7,
    sku: "SKU-POWDER-INNISFREE-V7",
    productName: "Phấn Phủ Kiềm Dầu Innisfree No-Sebum Mineral Powder 5g",
    categoryId: 10,
    categoryName: "Phấn phủ & Kem nền",
    parentCategoryId: 2,
    parentCategoryName: "Trang điểm (Makeup)",
    unit: "Hộp",
    importPrice: 95000,
    sellingPrice: 150000,
    minStock: 30,
    status: "ACTIVE",
    stockQuantity: 210,
    isLowStock: false,
    brand: "Innisfree",
    version: 1
  },
  {
    productId: 8,
    sku: "SKU-SERUM-ESTEE-V8",
    productName: "Tinh Chất Chống Lão Hóa Estée Lauder Advanced Night Repair 50ml",
    categoryId: 6,
    categoryName: "Serum & Tinh chất phục hồi",
    parentCategoryId: 1,
    parentCategoryName: "Chăm sóc da mặt (Skincare)",
    unit: "Chai",
    importPrice: 2150000,
    sellingPrice: 2950000,
    minStock: 10,
    status: "ACTIVE",
    stockQuantity: 35,
    isLowStock: false,
    brand: "Estée Lauder",
    version: 1
  },
  {
    productId: 9,
    sku: "SKU-CREAM-SIMPLE-V9",
    productName: "Kem Dưỡng Ẩm Simple Kind to Skin Hydrating Light 125ml",
    categoryId: 13,
    categoryName: "Kem dưỡng ẩm & Xịt khoáng",
    parentCategoryId: 1,
    parentCategoryName: "Chăm sóc da mặt (Skincare)",
    unit: "Chai",
    importPrice: 110000,
    sellingPrice: 165000,
    minStock: 10,
    status: "ACTIVE",
    stockQuantity: 25,
    isLowStock: false,
    brand: "Simple",
    version: 1
  },
  {
    productId: 12,
    sku: "SKU-FOAM-CERAVE-V12",
    productName: "Sữa Rửa Mặt CeraVe Foaming Facial Cleanser Cho Da Dầu 473ml",
    categoryId: 12,
    categoryName: "Sữa rửa mặt",
    parentCategoryId: 1,
    parentCategoryName: "Chăm sóc da mặt (Skincare)",
    unit: "Chai",
    importPrice: 285000,
    sellingPrice: 380000,
    minStock: 15,
    status: "ACTIVE",
    stockQuantity: 40,
    isLowStock: false,
    brand: "CeraVe",
    version: 1
  },
  {
    productId: 10,
    sku: "SKU-MIST-AVENE-V10",
    productName: "Xịt Khoáng Avene Thermal Spring Water 50ml",
    categoryId: 13,
    categoryName: "Kem dưỡng ẩm & Xịt khoáng",
    parentCategoryId: 1,
    parentCategoryName: "Chăm sóc da mặt (Skincare)",
    unit: "Chai",
    importPrice: 125000,
    sellingPrice: 175000,
    minStock: 15,
    status: "ACTIVE",
    stockQuantity: 30,
    isLowStock: false,
    brand: "Avene",
    version: 1
  }
];

export const initialBatches = [
  {
    batchId: 1,
    productId: 1,
    productName: "Serum Phục Hồi Da La Roche-Posay Hyalu B5 30ml",
    sku: "SKU-SERUM-LAROCHE-V1",
    batchCode: "LOT-B5-2024A",
    manufactureDate: "2024-01-10",
    expiryDate: "2027-01-10",
    quantity: 20,
    daysUntilExpiry: 60,
    expiryStatus: "EXPIRING_SOON"
  },
  {
    batchId: 5,
    productId: 1,
    productName: "Serum Phục Hồi Da La Roche-Posay Hyalu B5 30ml",
    sku: "SKU-SERUM-LAROCHE-V1",
    batchCode: "LOT-B5-2025B",
    manufactureDate: "2025-06-15",
    expiryDate: "2028-06-15",
    quantity: 65,
    daysUntilExpiry: 580,
    expiryStatus: "VALID"
  },
  {
    batchId: 2,
    productId: 3,
    productName: "Sữa Chống Nắng Anessa Perfect UV Milk SPF50+ 60ml",
    sku: "SKU-SUN-ANESSA-V3",
    batchCode: "LOT-ANE-2025D",
    manufactureDate: "2025-01-15",
    expiryDate: "2026-12-18",
    quantity: 8,
    daysUntilExpiry: 41,
    expiryStatus: "EXPIRING_SOON"
  },
  {
    batchId: 7,
    productId: 3,
    productName: "Sữa Chống Nắng Anessa Perfect UV Milk SPF50+ 60ml",
    sku: "SKU-SUN-ANESSA-V3",
    batchCode: "LOT-ANE-2026E",
    manufactureDate: "2025-06-10",
    expiryDate: "2028-06-10",
    quantity: 10,
    daysUntilExpiry: 580,
    expiryStatus: "VALID"
  },
  {
    batchId: 3,
    productId: 4,
    productName: "Nước Tẩy Trang Bioderma Sensibio H2O Nắp Hồng 500ml",
    sku: "SKU-CLEANSER-BIODERMA-V4",
    batchCode: "LOT-BIO-2024X",
    manufactureDate: "2023-10-01",
    expiryDate: "2026-10-20",
    quantity: 3,
    daysUntilExpiry: -18,
    expiryStatus: "EXPIRED"
  },
  {
    batchId: 8,
    productId: 4,
    productName: "Nước Tẩy Trang Bioderma Sensibio H2O Nắp Hồng 500ml",
    sku: "SKU-CLEANSER-BIODERMA-V4",
    batchCode: "LOT-BIO-2025Y",
    manufactureDate: "2025-02-10",
    expiryDate: "2027-08-15",
    quantity: 5,
    daysUntilExpiry: 270,
    expiryStatus: "VALID"
  },
  {
    batchId: 4,
    productId: 2,
    productName: "Son Thỏi MAC Retro Matte Lipstick #707 Ruby Woo",
    sku: "SKU-SON-MAC-V2",
    batchCode: "LOT-MAC-2025A",
    manufactureDate: "2025-02-01",
    expiryDate: "2027-04-10",
    quantity: 40,
    daysUntilExpiry: 140,
    expiryStatus: "VALID"
  },
  {
    batchId: 6,
    productId: 2,
    productName: "Son Thỏi MAC Retro Matte Lipstick #707 Ruby Woo",
    sku: "SKU-SON-MAC-V2",
    batchCode: "LOT-MAC-2026C",
    manufactureDate: "2026-03-01",
    expiryDate: "2029-03-01",
    quantity: 80,
    daysUntilExpiry: 845,
    expiryStatus: "VALID"
  },
  {
    batchId: 9,
    productId: 5,
    productName: "Dầu Gội Bưởi Cocoon Giảm Gãy Rụng & Kích Thích Mọc Tóc 310ml",
    sku: "SKU-SHAMPOO-COCOON-V5",
    batchCode: "LOT-COC-2025A",
    manufactureDate: "2025-01-15",
    expiryDate: "2027-05-10",
    quantity: 50,
    daysUntilExpiry: 170,
    expiryStatus: "VALID"
  },
  {
    batchId: 10,
    productId: 5,
    productName: "Dầu Gội Bưởi Cocoon Giảm Gãy Rụng & Kích Thích Mọc Tóc 310ml",
    sku: "SKU-SHAMPOO-COCOON-V5",
    batchCode: "LOT-COC-2026B",
    manufactureDate: "2025-08-01",
    expiryDate: "2028-11-20",
    quantity: 100,
    daysUntilExpiry: 720,
    expiryStatus: "VALID"
  },
  {
    batchId: 11,
    productId: 6,
    productName: "Nước Hoa Nữ Chanel Coco Mademoiselle Eau De Parfum 50ml",
    sku: "SKU-PERFUME-CHANEL-V6",
    batchCode: "LOT-CHA-2025A",
    manufactureDate: "2024-09-01",
    expiryDate: "2027-09-01",
    quantity: 10,
    daysUntilExpiry: 280,
    expiryStatus: "VALID"
  },
  {
    batchId: 12,
    productId: 6,
    productName: "Nước Hoa Nữ Chanel Coco Mademoiselle Eau De Parfum 50ml",
    sku: "SKU-PERFUME-CHANEL-V6",
    batchCode: "LOT-CHA-2026B",
    manufactureDate: "2025-03-10",
    expiryDate: "2029-01-10",
    quantity: 14,
    daysUntilExpiry: 780,
    expiryStatus: "VALID"
  },
  {
    batchId: 13,
    productId: 7,
    productName: "Phấn Phủ Kiềm Dầu Innisfree No-Sebum Mineral Powder 5g",
    sku: "SKU-POWDER-INNISFREE-V7",
    batchCode: "LOT-INN-2025A",
    manufactureDate: "2025-01-10",
    expiryDate: "2027-02-15",
    quantity: 70,
    daysUntilExpiry: 85,
    expiryStatus: "EXPIRING_SOON"
  },
  {
    batchId: 14,
    productId: 7,
    productName: "Phấn Phủ Kiềm Dầu Innisfree No-Sebum Mineral Powder 5g",
    sku: "SKU-POWDER-INNISFREE-V7",
    batchCode: "LOT-INN-2026B",
    manufactureDate: "2025-07-20",
    expiryDate: "2028-08-30",
    quantity: 140,
    daysUntilExpiry: 640,
    expiryStatus: "VALID"
  },
  {
    batchId: 15,
    productId: 8,
    productName: "Tinh Chất Chống Lão Hóa Estée Lauder Advanced Night Repair 50ml",
    sku: "SKU-SERUM-ESTEE-V8",
    batchCode: "LOT-EST-2025A",
    manufactureDate: "2024-11-10",
    expiryDate: "2027-06-10",
    quantity: 15,
    daysUntilExpiry: 200,
    expiryStatus: "VALID"
  },
  {
    batchId: 16,
    productId: 8,
    productName: "Tinh Chất Chống Lão Hóa Estée Lauder Advanced Night Repair 50ml",
    sku: "SKU-SERUM-ESTEE-V8",
    batchCode: "LOT-EST-2026B",
    manufactureDate: "2025-05-15",
    expiryDate: "2028-12-15",
    quantity: 20,
    daysUntilExpiry: 750,
    expiryStatus: "VALID"
  },
  {
    batchId: 17,
    productId: 9,
    productName: "Kem Dưỡng Ẩm Simple Kind to Skin Hydrating Light 125ml",
    sku: "SKU-CREAM-SIMPLE-V9",
    batchCode: "LOT-SIM-2024A",
    manufactureDate: "2024-05-01",
    expiryDate: "2026-12-30",
    quantity: 10,
    daysUntilExpiry: 37,
    expiryStatus: "EXPIRING_SOON"
  },
  {
    batchId: 18,
    productId: 9,
    productName: "Kem Dưỡng Ẩm Simple Kind to Skin Hydrating Light 125ml",
    sku: "SKU-CREAM-SIMPLE-V9",
    batchCode: "LOT-SIM-2026B",
    manufactureDate: "2025-03-10",
    expiryDate: "2028-05-20",
    quantity: 15,
    daysUntilExpiry: 540,
    expiryStatus: "VALID"
  },
  {
    batchId: 19,
    productId: 12,
    productName: "Sữa Rửa Mặt CeraVe Foaming Facial Cleanser Cho Da Dầu 473ml",
    sku: "SKU-FOAM-CERAVE-V12",
    batchCode: "LOT-CER-2025A",
    manufactureDate: "2024-09-15",
    expiryDate: "2027-03-25",
    quantity: 15,
    daysUntilExpiry: 125,
    expiryStatus: "VALID"
  },
  {
    batchId: 20,
    productId: 12,
    productName: "Sữa Rửa Mặt CeraVe Foaming Facial Cleanser Cho Da Dầu 473ml",
    sku: "SKU-FOAM-CERAVE-V12",
    batchCode: "LOT-CER-2026B",
    manufactureDate: "2025-04-10",
    expiryDate: "2028-09-10",
    quantity: 25,
    daysUntilExpiry: 650,
    expiryStatus: "VALID"
  },
  {
    batchId: 21,
    productId: 10,
    productName: "Xịt Khoáng Avene Thermal Spring Water 50ml",
    sku: "SKU-MIST-AVENE-V10",
    batchCode: "LOT-AVE-2025A",
    manufactureDate: "2024-12-01",
    expiryDate: "2027-01-10",
    quantity: 12,
    daysUntilExpiry: 50,
    expiryStatus: "EXPIRING_SOON"
  },
  {
    batchId: 22,
    productId: 10,
    productName: "Xịt Khoáng Avene Thermal Spring Water 50ml",
    sku: "SKU-MIST-AVENE-V10",
    batchCode: "LOT-AVE-2026B",
    manufactureDate: "2025-06-15",
    expiryDate: "2028-07-15",
    quantity: 18,
    daysUntilExpiry: 600,
    expiryStatus: "VALID"
  }
];

export const initialImportTickets = [
  {
    receiptId: 101,
    receiptDate: "2026-11-02T09:30:00",
    supplierId: 1,
    supplierName: "L'Oréal Việt Nam - Phân phối chính hãng",
    employeeId: 1,
    employeeName: "Quản trị viên Hệ thống",
    branchId: 1,
    branchName: "Kho Tổng Hà Nội - Mỹ Phẩm Trung Tâm",
    totalAmount: 57800000,
    status: "COMPLETED",
    notes: "Nhập định kỳ mỹ phẩm Skincare La Roche-Posay đầu tháng",
    details: [
      {
        id: 1,
        productId: 1,
        productName: "Serum Phục Hồi Da La Roche-Posay Hyalu B5 30ml",
        sku: "SKU-LAROCHE-B5",
        unit: "Chai",
        batchCode: "LOT-B5-2026A",
        expiryDate: "2028-05-10",
        quantity: 50,
        unitPrice: 680000,
        subtotal: 34000000
      },
      {
        id: 2,
        productId: 4,
        productName: "Nước Tẩy Trang Bioderma Sensibio H2O Nắp Hồng 500ml",
        sku: "SKU-BIODERMA-500",
        unit: "Chai",
        batchCode: "LOT-BIO-2026K",
        expiryDate: "2029-01-01",
        quantity: 70,
        unitPrice: 340000,
        subtotal: 23800000
      }
    ]
  },
  {
    receiptId: 102,
    receiptDate: "2026-11-05T14:15:00",
    supplierId: 3,
    supplierName: "AmorePacific Vietnam (Innisfree, Laneige)",
    employeeId: 2,
    employeeName: "Nguyễn Quốc Tiến Đạt",
    branchId: 1,
    branchName: "Kho Tổng Hà Nội - Mỹ Phẩm Trung Tâm",
    totalAmount: 19000000,
    status: "COMPLETED",
    notes: "Nhập bổ sung phấn kiềm dầu Innisfree",
    details: [
      {
        id: 3,
        productId: 7,
        productName: "Phấn Phủ Kiềm Dầu Innisfree No-Sebum Mineral Powder 5g",
        sku: "SKU-INNI-POWDER",
        unit: "Hộp",
        batchCode: "LOT-INNI-2026M",
        expiryDate: "2029-06-15",
        quantity: 200,
        unitPrice: 95000,
        subtotal: 19000000
      }
    ]
  },
  {
    receiptId: 103,
    receiptDate: "2026-10-18T10:00:00",
    supplierId: 2,
    supplierName: "Tập đoàn Mỹ phẩm Shiseido Việt Nam",
    employeeId: 3,
    employeeName: "Nguyễn Thị Thùy Duyên",
    branchId: 2,
    branchName: "Kho Chi Nhánh TP. Hồ Chí Minh",
    totalAmount: 27000000,
    status: "COMPLETED",
    notes: "Nhập bổ sung son kem lì Black Rouge Air Fit Velvet",
    details: [
      {
        id: 4,
        productId: 6,
        productName: "Son Kem Lì Black Rouge Air Fit Velvet Tint A12",
        sku: "SKU-BLACKROUGE-A12",
        unit: "Thỏi",
        batchCode: "LOT-BR-2026X",
        expiryDate: "2028-11-20",
        quantity: 150,
        unitPrice: 180000,
        subtotal: 27000000
      }
    ]
  },
  {
    receiptId: 104,
    receiptDate: "2026-09-25T15:30:00",
    supplierId: 4,
    supplierName: "Estée Lauder Companies Vietnam",
    employeeId: 2,
    employeeName: "Nguyễn Quốc Tiến Đạt",
    branchId: 1,
    branchName: "Kho Tổng Hà Nội - Mỹ Phẩm Trung Tâm",
    totalAmount: 86000000,
    status: "COMPLETED",
    notes: "Nhập lô tinh chất cao cấp Estée Lauder Advanced Night Repair",
    details: [
      {
        id: 5,
        productId: 5,
        productName: "Tinh Chất Phục Hồi Ban Đêm Estée Lauder Advanced Night Repair 50ml",
        sku: "SKU-ESTEE-ANR",
        unit: "Chai",
        batchCode: "LOT-EL-2026K",
        expiryDate: "2029-05-15",
        quantity: 40,
        unitPrice: 2150000,
        subtotal: 86000000
      }
    ]
  }
];

export const initialExportTickets = [
  {
    receiptId: 201,
    receiptDate: "2026-11-06T10:00:00",
    employeeId: 4,
    employeeName: "Nguyễn Thị Thanh Thảo",
    branchId: 1,
    branchName: "Kho Tổng Hà Nội - Mỹ Phẩm Trung Tâm",
    exportType: "TRANSFER",
    status: "COMPLETED",
    totalAmount: 26700000,
    totalQuantity: 30,
    notes: "Xuất điều chuyển cho chi nhánh Đà Nẵng",
    details: [
      {
        id: 1,
        productId: 1,
        productName: "Serum Phục Hồi Da La Roche-Posay Hyalu B5 30ml",
        sku: "SKU-LAROCHE-B5",
        unit: "Chai",
        batchCode: "LOT-B5-2026A",
        quantity: 30,
        unitPrice: 890000,
        subtotal: 26700000
      }
    ]
  },
  {
    receiptId: 202,
    receiptDate: "2026-11-07T08:45:00",
    employeeId: 5,
    employeeName: "Đỗ Nguyễn Mai Phương",
    branchId: 2,
    branchName: "Kho Chi Nhánh TP. Hồ Chí Minh",
    exportType: "TRANSFER",
    status: "COMPLETED",
    totalAmount: 11600000,
    totalQuantity: 20,
    notes: "Chuyển kho chi nhánh TP.HCM 20 thỏi son MAC Ruby Woo",
    details: [
      {
        id: 2,
        productId: 2,
        productName: "Son Thỏi MAC Retro Matte Lipstick #707 Ruby Woo",
        sku: "SKU-MAC-RUBYWOO",
        unit: "Thỏi",
        batchCode: "LOT-MAC-2026C",
        quantity: 20,
        unitPrice: 580000,
        subtotal: 11600000
      }
    ]
  }
];

export const initialUsers = [
  {
    userId: 1,
    username: "admin",
    password: "admin123",
    staffCode: "NV-ADMIN-00",
    fullName: "Admin",
    role: "ADMIN",
    position: "Quản trị viên Hệ thống Cấp cao",
    branchId: 1,
    branchName: "Kho Tổng Hà Nội - Mỹ Phẩm Trung Tâm",
    active: true,
    phoneNumber: "0901234567",
    citizenId: "001095012345",
    email: "admin@cosmetic.vn"
  },
  {
    userId: 2,
    username: "tiendat",
    password: "tiendat123",
    staffCode: "NV-MGR-01",
    fullName: "Nguyễn Quốc Tiến Đạt",
    role: "MANAGER",
    position: "Trưởng Quản lý Vận hành Kho",
    branchId: 1,
    branchName: "Kho Tổng Hà Nội - Mỹ Phẩm Trung Tâm",
    active: true,
    phoneNumber: "0903123401",
    citizenId: "001098012301",
    email: "tiendat.nguyen@cosmetic.vn"
  },
  {
    userId: 3,
    username: "thanhthao",
    password: "thanhthao123",
    staffCode: "NV-STAFF-01",
    fullName: "Nguyễn Thị Thanh Thảo",
    role: "STAFF",
    position: "Chuyên viên Điều phối & Kiểm kê Kho",
    branchId: 1,
    branchName: "Kho Tổng Hà Nội - Mỹ Phẩm Trung Tâm",
    active: true,
    phoneNumber: "0903123403",
    citizenId: "001202012303",
    email: "thanhthao.nguyen@cosmetic.vn"
  },
  {
    userId: 4,
    username: "maiphuong",
    password: "maiphuong123",
    staffCode: "NV-STAFF-02",
    fullName: "Đỗ Nguyễn Mai Phương",
    role: "STAFF",
    position: "Chuyên viên Nghiệp vụ Xuất Nhập Kho",
    branchId: 2,
    branchName: "Kho Chi Nhánh TP. Hồ Chí Minh",
    active: true,
    phoneNumber: "0903123404",
    citizenId: "079201012304",
    email: "maiphuong.do@cosmetic.vn"
  }
];
