export const initialCategories = [
  { categoryId: 1, categoryCode: "DM-SKIN", categoryName: "Chăm sóc da mặt (Skincare)", description: "Serum, toner, kem dưỡng ẩm, kem chống nắng, nước tẩy trang", productCount: 4 },
  { categoryId: 2, categoryCode: "DM-MAKEUP", categoryName: "Trang điểm (Makeup)", description: "Son môi, kem nền, phấn phủ, mascara, kẻ mắt", productCount: 2 },
  { categoryId: 3, categoryCode: "DM-HAIR", categoryName: "Chăm sóc tóc (Haircare)", description: "Dầu gội, dầu xả, serum dưỡng tóc, xịt bưởi kích mọc tóc", productCount: 1 },
  { categoryId: 4, categoryCode: "DM-PERFUME", categoryName: "Nước hoa & Hương thơm (Fragrance)", description: "Nước hoa EDP, EDT cao cấp, body mist", productCount: 1 },
  { categoryId: 5, categoryCode: "DM-BODY", categoryName: "Chăm sóc cơ thể (Body Care)", description: "Sữa tắm, dưỡng thể, tẩy tế bào chết body", productCount: 1 }
];

export const initialBranches = [
  { branchId: 1, branchCode: "CN-HN-01", branchName: "Kho Tổng Hà Nội - Mỹ Phẩm Trung Tâm", address: "Số 124 Hoàng Hoa Thám, Ba Đình, Hà Nội", phoneNumber: "02438889999", email: "hanoi.wh@cosmetics.vn", isActive: true },
  { branchId: 2, branchCode: "CN-HCM-02", branchName: "Kho Chi Nhánh TP. Hồ Chí Minh", address: "Số 456 Nguyễn Thị Minh Khai, Quận 3, TP.HCM", phoneNumber: "02837778888", email: "hcm.wh@cosmetics.vn", isActive: true },
  { branchId: 3, branchCode: "CN-DN-03", branchName: "Kho Trung Chuyển Đà Nẵng", address: "Số 88 Nguyễn Văn Linh, Hải Châu, Đà Nẵng", phoneNumber: "02363556677", email: "danang.wh@cosmetics.vn", isActive: true }
];

export const initialSuppliers = [
  { id: 1, supplierCode: "NCC-LOREAL", name: "L'Oréal Việt Nam - Phân phối chính hãng", phone: "02839111888", email: "contact@loreal.vn", address: "Tòa nhà Vincom Center, Quận 1, TP.HCM" },
  { id: 2, supplierCode: "NCC-SHISEIDO", name: "Tập đoàn Mỹ phẩm Shiseido Việt Nam", phone: "02838299888", email: "supply@shiseido.com.vn", address: "Tầng 27, Bitexco Financial Tower, TP.HCM" },
  { id: 3, supplierCode: "NCC-AMORE", name: "AmorePacific Vietnam (Innisfree, Laneige)", phone: "02838247777", email: "orders@amorepacific.vn", address: "Tòa nhà Mplaza Saigon, Quận 1, TP.HCM" },
  { id: 4, supplierCode: "NCC-COCOON", name: "Công ty Cổ phần Mỹ phẩm Cocoon Việt Nam", phone: "02838383838", email: "info@cocoonvietnam.com", address: "Số 24 đường số 8, Phường An Phú, TP. Thủ Đức" }
];

export const initialProducts = [
  {
    productId: 1,
    sku: "SKU-LAROCHE-B5",
    productName: "Serum Phục Hồi Da La Roche-Posay Hyalu B5 30ml",
    categoryId: 1,
    categoryName: "Chăm sóc da mặt (Skincare)",
    unit: "Chai",
    importPrice: 680000,
    sellingPrice: 890000,
    minStock: 20,
    status: "ACTIVE",
    stockQuantity: 85,
    isLowStock: false,
    brand: "La Roche-Posay"
  },
  {
    productId: 2,
    sku: "SKU-MAC-RUBYWOO",
    productName: "Son Thỏi MAC Retro Matte Lipstick #707 Ruby Woo",
    categoryId: 2,
    categoryName: "Trang điểm (Makeup)",
    unit: "Thỏi",
    importPrice: 420000,
    sellingPrice: 580000,
    minStock: 25,
    status: "ACTIVE",
    stockQuantity: 120,
    isLowStock: false,
    brand: "M.A.C"
  },
  {
    productId: 3,
    sku: "SKU-ANESSA-SUN",
    productName: "Sữa Chống Nắng Anessa Perfect UV Milk SPF50+ 60ml",
    categoryId: 1,
    categoryName: "Chăm sóc da mặt (Skincare)",
    unit: "Chai",
    importPrice: 460000,
    sellingPrice: 625000,
    minStock: 25,
    status: "ACTIVE",
    stockQuantity: 18,
    isLowStock: true,
    brand: "Anessa"
  },
  {
    productId: 4,
    sku: "SKU-BIODERMA-500",
    productName: "Nước Tẩy Trang Bioderma Sensibio H2O Nắp Hồng 500ml",
    categoryId: 1,
    categoryName: "Chăm sóc da mặt (Skincare)",
    unit: "Chai",
    importPrice: 320000,
    sellingPrice: 450000,
    minStock: 30,
    status: "ACTIVE",
    stockQuantity: 8,
    isLowStock: true,
    brand: "Bioderma"
  },
  {
    productId: 5,
    sku: "SKU-COCOON-POMELO",
    productName: "Dầu Gội Bưởi Cocoon Giảm Gãy Rụng & Kích Thích Mọc Tóc 310ml",
    categoryId: 3,
    categoryName: "Chăm sóc tóc (Haircare)",
    unit: "Chai",
    importPrice: 185000,
    sellingPrice: 245000,
    minStock: 20,
    status: "ACTIVE",
    stockQuantity: 150,
    isLowStock: false,
    brand: "Cocoon"
  },
  {
    productId: 6,
    sku: "SKU-CHANEL-COCO-50",
    productName: "Nước Hoa Nữ Chanel Coco Mademoiselle Eau De Parfum 50ml",
    categoryId: 4,
    categoryName: "Nước hoa & Hương thơm (Fragrance)",
    unit: "Chai",
    importPrice: 2850000,
    sellingPrice: 3650000,
    minStock: 5,
    status: "ACTIVE",
    stockQuantity: 24,
    isLowStock: false,
    brand: "Chanel"
  },
  {
    productId: 7,
    sku: "SKU-INNI-POWDER",
    productName: "Phấn Phủ Kiềm Dầu Innisfree No-Sebum Mineral Powder 5g",
    categoryId: 2,
    categoryName: "Trang điểm (Makeup)",
    unit: "Hộp",
    importPrice: 95000,
    sellingPrice: 150000,
    minStock: 30,
    status: "ACTIVE",
    stockQuantity: 210,
    isLowStock: false,
    brand: "Innisfree"
  },
  {
    productId: 8,
    sku: "SKU-ESTEE-ANR-50",
    productName: "Tinh Chất Chống Lão Hóa Estée Lauder Advanced Night Repair 50ml",
    categoryId: 1,
    categoryName: "Chăm sóc da mặt (Skincare)",
    unit: "Chai",
    importPrice: 2150000,
    sellingPrice: 2950000,
    minStock: 10,
    status: "ACTIVE",
    stockQuantity: 35,
    isLowStock: false,
    brand: "Estée Lauder"
  },
  {
    productId: 9,
    sku: "SKU-SIMPLE-LIGHT-OLD",
    productName: "Kem Dưỡng Ẩm Simple Kind to Skin Hydrating Light 125ml (Mẫu cũ ngừng sản xuất)",
    categoryId: 1,
    categoryName: "Chăm sóc da mặt (Skincare)",
    unit: "Chai",
    importPrice: 110000,
    sellingPrice: 165000,
    minStock: 10,
    status: "INACTIVE",
    stockQuantity: 0,
    isLowStock: false,
    brand: "Simple"
  },
  {
    productId: 10,
    sku: "SKU-AVENE-SPRING-OLD",
    productName: "Xịt Khoáng Avene Thermal Spring Water 50ml (Ngừng kinh doanh)",
    categoryId: 1,
    categoryName: "Chăm sóc da mặt (Skincare)",
    unit: "Chai",
    importPrice: 125000,
    sellingPrice: 175000,
    minStock: 15,
    status: "INACTIVE",
    stockQuantity: 3,
    isLowStock: false,
    brand: "Avene"
  }
];

export const initialBatches = [
  {
    batchId: 1,
    productId: 1,
    productName: "Serum Phục Hồi Da La Roche-Posay Hyalu B5 30ml",
    sku: "SKU-LAROCHE-B5",
    batchCode: "LOT-B5-2024A",
    manufactureDate: "2024-01-10",
    expiryDate: "2025-07-10",
    quantity: 20,
    daysUntilExpiry: 60,
    expiryStatus: "EXPIRING_SOON"
  },
  {
    batchId: 5,
    productId: 1,
    productName: "Serum Phục Hồi Da La Roche-Posay Hyalu B5 30ml",
    sku: "SKU-LAROCHE-B5",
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
    sku: "SKU-ANESSA-SUN",
    batchCode: "LOT-ANE-2025D",
    manufactureDate: "2025-01-15",
    expiryDate: "2026-12-18",
    quantity: 18,
    daysUntilExpiry: 41,
    expiryStatus: "EXPIRING_SOON"
  },
  {
    batchId: 3,
    productId: 4,
    productName: "Nước Tẩy Trang Bioderma Sensibio H2O Nắp Hồng 500ml",
    sku: "SKU-BIODERMA-500",
    batchCode: "LOT-BIO-2024X",
    manufactureDate: "2023-10-01",
    expiryDate: "2026-10-20",
    quantity: 8,
    daysUntilExpiry: -18,
    expiryStatus: "EXPIRED"
  },
  {
    batchId: 4,
    productId: 2,
    productName: "Son Thỏi MAC Retro Matte Lipstick #707 Ruby Woo",
    sku: "SKU-MAC-RUBYWOO",
    batchCode: "LOT-MAC-2026C",
    manufactureDate: "2026-03-01",
    expiryDate: "2029-03-01",
    quantity: 120,
    daysUntilExpiry: 845,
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
    exportType: "SALE",
    status: "COMPLETED",
    totalAmount: 26700000,
    totalQuantity: 30,
    notes: "Xuất bán cho chuỗi cửa hàng Hasaki Beauty Store",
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
    username: "thuyduyen",
    staffCode: "NV-ADMIN-01",
    fullName: "Nguyễn Thị Thùy Duyên",
    role: "ADMIN",
    position: "Quản trị viên Hệ thống Cấp cao",
    branchId: 1,
    branchName: "Kho Tổng Hà Nội - Mỹ Phẩm Trung Tâm",
    active: true,
    phoneNumber: "0903123402",
    citizenId: "079199012302",
    email: "thuyduyen.nguyen@cosmetic.vn"
  },
  {
    userId: 2,
    username: "tiendat",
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
  },
  {
    userId: 5,
    username: "admin",
    staffCode: "NV-ADMIN-00",
    fullName: "Nguyễn Thị Thùy Duyên",
    role: "ADMIN",
    position: "Quản trị viên Hệ thống Cấp cao",
    branchId: 1,
    branchName: "Kho Tổng Hà Nội - Mỹ Phẩm Trung Tâm",
    active: true,
    phoneNumber: "0901234567",
    citizenId: "001095012345",
    email: "admin@cosmetic.vn"
  }
];
