import { api, setAuthToken, setCurrentUserToStorage } from './api';
import {
  initialCategories,
  initialBranches,
  initialSuppliers,
  initialProducts,
  initialBatches,
  initialImportTickets,
  initialExportTickets,
  initialUsers
} from './mockData';

// Local storage keys for mock persistence
const MOCK_PRODUCTS_KEY = 'mock_cosmetic_products';
const MOCK_CATEGORIES_KEY = 'mock_cosmetic_categories';
const MOCK_BATCHES_KEY = 'mock_cosmetic_batches';
const MOCK_SUPPLIERS_KEY = 'mock_cosmetic_suppliers';
const MOCK_BRANCHES_KEY = 'mock_cosmetic_branches';
const MOCK_IMPORTS_KEY = 'mock_cosmetic_imports';
const MOCK_EXPORTS_KEY = 'mock_cosmetic_exports';
const MOCK_USERS_KEY = 'mock_cosmetic_users_v3';

function getLocalData(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch (e) {
    return fallback;
  }
}

function setLocalData(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {}
}

// In-memory / localStorage state
let localProducts = getLocalData(MOCK_PRODUCTS_KEY, initialProducts);
if (!localProducts || !localProducts.some(p => p.status === 'INACTIVE')) {
  localProducts = initialProducts;
  setLocalData(MOCK_PRODUCTS_KEY, localProducts);
}
let localCategories = getLocalData(MOCK_CATEGORIES_KEY, initialCategories);
let localBatches = getLocalData(MOCK_BATCHES_KEY, initialBatches);
let localSuppliers = getLocalData(MOCK_SUPPLIERS_KEY, initialSuppliers);
let localBranches = getLocalData(MOCK_BRANCHES_KEY, initialBranches);
let localImports = getLocalData(MOCK_IMPORTS_KEY, initialImportTickets);
let localExports = getLocalData(MOCK_EXPORTS_KEY, initialExportTickets);

// Smart user sync: Đảm bảo bộ nhân sự data init mới nhất luôn được khởi tạo đầy đủ (Thùy Duyên: ADMIN, Tiến Đạt: MANAGER, Thanh Thảo & Mai Phương: STAFF)
const MOCK_USERS_V3_KEY = 'mock_cosmetic_users_v3';
let localUsers = getLocalData(MOCK_USERS_V3_KEY, null);
if (!localUsers || !localUsers.some(u => u.username === 'thuyduyen' && u.role === 'ADMIN') || !localUsers.some(u => u.username === 'tiendat' && u.role === 'MANAGER')) {
  localUsers = initialUsers;
  setLocalData(MOCK_USERS_V3_KEY, localUsers);
  setLocalData(MOCK_USERS_KEY, localUsers);
  try {
    localStorage.removeItem('mock_cosmetic_users');
    localStorage.removeItem('mock_cosmetic_users_v2');
  } catch (e) {}
}

// Track whether backend is reachable
let isBackendLive = false;

export const warehouseService = {
  getIsBackendLive: () => isBackendLive,

  // --- AUTH ---
  login: async (username, password) => {
    try {
      const res = await api.post('/auth/login', { username, password });
      isBackendLive = true;
      setAuthToken(res.token);
      const user = {
        username: res.username,
        fullName: res.fullName,
        role: res.role,
        branchId: res.branchId,
        branchName: res.branchName,
      };
      setCurrentUserToStorage(user);
      return { success: true, user, isLive: true };
    } catch (err) {
      console.warn("Backend not reachable or login failed, testing demo fallback:", err.message);
      // Demo mock fallback: hỗ trợ cả username chính thức và alias nhanh
      const uname = (username || '').trim().toLowerCase();
      const foundUser = localUsers.find(u => {
        const uLower = (u.username || '').toLowerCase();
        if (uLower === uname) return true;
        if (uname === 'admin' && (u.username === 'thuyduyen' || u.username === 'admin')) return true;
        if (uname === 'manager' && u.username === 'tiendat') return true;
        if (uname === 'staff' && (u.username === 'thanhthao' || u.username === 'maiphuong')) return true;
        return false;
      });

      if (foundUser && password.length >= 4) {
        isBackendLive = false;
        const fakeToken = "mock-jwt-token-" + Date.now();
        setAuthToken(fakeToken);
        const user = {
          username: foundUser.username,
          fullName: foundUser.fullName,
          role: foundUser.role,
          position: foundUser.position,
          phoneNumber: foundUser.phoneNumber,
          citizenId: foundUser.citizenId,
          email: foundUser.email,
          branchId: foundUser.branchId,
          branchName: foundUser.branchName || "Kho Tổng Hà Nội - Mỹ Phẩm Trung Tâm",
        };
        setCurrentUserToStorage(user);
        return { success: true, user, isLive: false };
      }
      throw new Error(err.message || "Tài khoản hoặc mật khẩu không chính xác");
    }
  },

  getCurrentUser: async () => {
    try {
      const user = await api.get('/auth/me');
      isBackendLive = true;
      return user;
    } catch (err) {
      isBackendLive = false;
      return null;
    }
  },

  // --- DASHBOARD STATS ---
  getDashboardStats: async () => {
    try {
      const stats = await api.get('/dashboard/stats');
      isBackendLive = true;
      return { stats, isLive: true };
    } catch (err) {
      isBackendLive = false;
      // Calculate local stats
      const totalProducts = localProducts.length;
      const totalStockQuantity = localProducts.reduce((sum, p) => sum + (p.stockQuantity || 0), 0);
      const totalInventoryValue = localProducts.reduce((sum, p) => sum + (p.stockQuantity || 0) * (p.importPrice || 0), 0);
      const lowStockCount = localProducts.filter(p => p.status === 'ACTIVE' && p.stockQuantity <= (p.minStock || 10)).length;
      
      const expiringSoonCount = localBatches.filter(b => b.expiryStatus === 'EXPIRING_SOON').length;
      const expiredCount = localBatches.filter(b => b.expiryStatus === 'EXPIRED').length;

      const categoryDistribution = {};
      localCategories.forEach(c => {
        categoryDistribution[c.categoryName] = localProducts.filter(p => p.categoryId === c.categoryId).length;
      });

      const stats = {
        totalProducts,
        totalStockQuantity,
        totalInventoryValue,
        lowStockCount,
        expiringSoonCount,
        expiredCount,
        totalImportTicketsThisMonth: localImports.length,
        totalExportTicketsThisMonth: localExports.length,
        totalImportAmountThisMonth: localImports.reduce((sum, t) => sum + (t.totalAmount || 0), 0),
        totalExportAmountThisMonth: localExports.reduce((sum, t) => sum + (t.totalAmount || 0), 0),
        categoryDistribution,
        recentImports: localImports.slice(0, 5),
        recentExports: localExports.slice(0, 5),
      };

      return { stats, isLive: false };
    }
  },

  // --- PRODUCTS ---
  getProducts: async (params = {}) => {
    try {
      const query = new URLSearchParams();
      if (params.keyword) query.set('keyword', params.keyword);
      if (params.categoryId) query.set('categoryId', params.categoryId);
      if (params.status) query.set('status', params.status);
      if (params.page !== undefined) query.set('page', params.page);
      if (params.size !== undefined) query.set('size', params.size);

      const res = await api.get(`/products?${query.toString()}`);
      isBackendLive = true;
      return { products: res.content, total: res.totalElements, isLive: true };
    } catch (err) {
      isBackendLive = false;
      let list = [...localProducts];
      if (params.keyword) {
        const kw = params.keyword.toLowerCase();
        list = list.filter(p => p.productName.toLowerCase().includes(kw) || p.sku.toLowerCase().includes(kw));
      }
      if (params.categoryId) {
        list = list.filter(p => p.categoryId === Number(params.categoryId));
      }
      if (params.status) {
        list = list.filter(p => p.status === params.status);
      }
      if (params.filterStock === 'low') {
        list = list.filter(p => p.status === 'ACTIVE' && p.stockQuantity <= (p.minStock || 10));
      }
      return { products: list, total: list.length, isLive: false };
    }
  },

  createProduct: async (productData) => {
    try {
      const res = await api.post('/products', productData);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      const cat = localCategories.find(c => c.categoryId === Number(productData.categoryId));
      const newProduct = {
        productId: Date.now(),
        sku: productData.sku.toUpperCase(),
        productName: productData.productName,
        categoryId: productData.categoryId,
        categoryName: cat ? cat.categoryName : 'Khác',
        unit: productData.unit || 'Chai',
        importPrice: Number(productData.importPrice) || 0,
        sellingPrice: Number(productData.sellingPrice) || 0,
        minStock: Number(productData.minStock) || 10,
        status: productData.status || 'ACTIVE',
        stockQuantity: 0, // Cố định bằng 0 khi tạo mới, số lượng chỉ tăng khi lập Phiếu Nhập Kho
        isLowStock: (productData.status || 'ACTIVE') === 'ACTIVE',
      };
      localProducts.unshift(newProduct);
      setLocalData(MOCK_PRODUCTS_KEY, localProducts);
      return newProduct;
    }
  },

  updateProduct: async (id, productData) => {
    try {
      const res = await api.put(`/products/${id}`, productData);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      const index = localProducts.findIndex(p => p.productId === Number(id));
      if (index !== -1) {
        const cat = localCategories.find(c => c.categoryId === Number(productData.categoryId));
        const updatedStatus = productData.status || localProducts[index].status;
        localProducts[index] = {
          ...localProducts[index],
          ...productData,
          categoryName: cat ? cat.categoryName : localProducts[index].categoryName,
          isLowStock: updatedStatus === 'ACTIVE' && (Number(productData.stockQuantity) || 0) <= (Number(productData.minStock) || 10),
        };
        setLocalData(MOCK_PRODUCTS_KEY, localProducts);
        return localProducts[index];
      }
      throw new Error("Không tìm thấy sản phẩm");
    }
  },

  deleteProduct: async (id) => {
    try {
      await api.del(`/products/${id}`);
      isBackendLive = true;
      return true;
    } catch (err) {
      isBackendLive = false;
      localProducts = localProducts.filter(p => p.productId !== Number(id));
      setLocalData(MOCK_PRODUCTS_KEY, localProducts);
      return true;
    }
  },

  // --- CATEGORIES ---
  getCategories: async () => {
    try {
      const res = await api.get('/categories');
      isBackendLive = true;
      return { categories: res, isLive: true };
    } catch (err) {
      isBackendLive = false;
      return { categories: localCategories, isLive: false };
    }
  },

  createCategory: async (data) => {
    try {
      const res = await api.post('/categories', data);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      const newCat = {
        categoryId: Date.now(),
        categoryCode: data.categoryCode ? data.categoryCode.trim().toUpperCase() : 'DM-' + Date.now().toString().slice(-4),
        categoryName: data.categoryName,
        description: data.description,
        productCount: 0,
      };
      localCategories.push(newCat);
      setLocalData(MOCK_CATEGORIES_KEY, localCategories);
      return newCat;
    }
  },

  updateCategory: async (id, data) => {
    try {
      const res = await api.put(`/categories/${id}`, data);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      const idx = localCategories.findIndex(c => c.categoryId === Number(id));
      if (idx !== -1) {
        localCategories[idx] = { ...localCategories[idx], ...data };
        setLocalData(MOCK_CATEGORIES_KEY, localCategories);
        return localCategories[idx];
      }
      throw new Error("Không tìm thấy danh mục");
    }
  },

  deleteCategory: async (id) => {
    try {
      await api.del(`/categories/${id}`);
      isBackendLive = true;
      return true;
    } catch (err) {
      isBackendLive = false;
      localCategories = localCategories.filter(c => c.categoryId !== Number(id));
      setLocalData(MOCK_CATEGORIES_KEY, localCategories);
      return true;
    }
  },

  // --- BATCHES & EXPIRY (FEFO) ---
  getBatches: async () => {
    try {
      const res = await api.get('/batches');
      isBackendLive = true;
      return { batches: res, isLive: true };
    } catch (err) {
      isBackendLive = false;
      return { batches: localBatches, isLive: false };
    }
  },

  createBatch: async (data) => {
    try {
      const res = await api.post('/batches', data);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      const prod = localProducts.find(p => p.productId === Number(data.productId));
      const exp = new Date(data.expiryDate);
      const now = new Date();
      const diffDays = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
      let status = 'VALID';
      if (diffDays < 0) status = 'EXPIRED';
      else if (diffDays <= 60) status = 'EXPIRING_SOON';

      const newBatch = {
        batchId: Date.now(),
        productId: data.productId,
        productName: prod ? prod.productName : "Sản phẩm",
        sku: prod ? prod.sku : "SKU",
        batchCode: data.batchCode.toUpperCase(),
        manufactureDate: data.manufactureDate,
        expiryDate: data.expiryDate,
        daysUntilExpiry: diffDays,
        expiryStatus: status,
      };
      localBatches.push(newBatch);
      setLocalData(MOCK_BATCHES_KEY, localBatches);
      return newBatch;
    }
  },

  // --- IMPORT TICKETS ---
  getImportTickets: async (params = {}) => {
    try {
      const query = new URLSearchParams();
      if (params.from) query.set('from', params.from);
      if (params.to) query.set('to', params.to);
      if (params.supplierId) query.set('supplierId', params.supplierId);
      const res = await api.get(`/import-tickets?${query.toString()}`);
      isBackendLive = true;
      return { tickets: res.content, total: res.totalElements, isLive: true };
    } catch (err) {
      isBackendLive = false;
      return { tickets: localImports, total: localImports.length, isLive: false };
    }
  },

  createImportTicket: async (ticketData, currentUser) => {
    try {
      const res = await api.post('/import-tickets', ticketData);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      const supp = localSuppliers.find(s => s.id === Number(ticketData.supplierId));
      let totalAmount = 0;
      const formattedDetails = ticketData.details.map((d, index) => {
        const prod = localProducts.find(p => p.productId === Number(d.productId));
        const sub = (Number(d.quantity) || 0) * (Number(d.unitPrice) || 0);
        totalAmount += sub;

        // Auto update product stock
        if (prod) {
          prod.stockQuantity = (prod.stockQuantity || 0) + Number(d.quantity);
        }

        // Auto create/link batch
        if (d.batchCode) {
          const exp = d.expiryDate ? new Date(d.expiryDate) : new Date();
          const diffDays = Math.ceil((exp - new Date()) / (1000 * 60 * 60 * 24));
          const existingBatch = localBatches.find(b => b.productId === Number(d.productId) && b.batchCode === d.batchCode.toUpperCase());
          if (existingBatch) {
            existingBatch.quantity = (existingBatch.quantity || 0) + Number(d.quantity);
            if (!existingBatch.manufactureDate && d.manufactureDate) existingBatch.manufactureDate = d.manufactureDate;
            if (!existingBatch.expiryDate && d.expiryDate) existingBatch.expiryDate = d.expiryDate;
          } else {
            localBatches.push({
              batchId: Date.now() + index,
              productId: d.productId,
              productName: prod ? prod.productName : "Sản phẩm",
              sku: prod ? prod.sku : "SKU",
              batchCode: d.batchCode.toUpperCase(),
              manufactureDate: d.manufactureDate || null,
              expiryDate: d.expiryDate,
              quantity: Number(d.quantity),
              daysUntilExpiry: diffDays,
              expiryStatus: diffDays < 0 ? 'EXPIRED' : (diffDays <= 60 ? 'EXPIRING_SOON' : 'VALID')
            });
          }
        }

        return {
          id: Date.now() + index,
          productId: d.productId,
          productName: prod ? prod.productName : "Sản phẩm mỹ phẩm",
          sku: prod ? prod.sku : "SKU",
          unit: prod ? prod.unit : "Hộp",
          batchCode: d.batchCode || "LOT-DEFAULT",
          manufactureDate: d.manufactureDate || null,
          expiryDate: d.expiryDate,
          quantity: Number(d.quantity),
          unitPrice: Number(d.unitPrice),
          subtotal: sub,
        };
      });

      const newTicket = {
        receiptId: Date.now(),
        receiptDate: new Date().toISOString(),
        supplierId: ticketData.supplierId,
        supplierName: supp ? supp.name : "Nhà cung cấp mỹ phẩm",
        employeeId: 1,
        employeeName: currentUser ? currentUser.fullName : "Nhân viên lập phiếu",
        branchId: currentUser ? currentUser.branchId : 1,
        branchName: currentUser ? currentUser.branchName : "Kho Tổng Hà Nội",
        totalAmount,
        status: "COMPLETED",
        notes: ticketData.notes || "",
        details: formattedDetails,
      };

      localImports.unshift(newTicket);
      setLocalData(MOCK_IMPORTS_KEY, localImports);
      setLocalData(MOCK_PRODUCTS_KEY, localProducts);
      setLocalData(MOCK_BATCHES_KEY, localBatches);
      return newTicket;
    }
  },

  // --- EXPORT TICKETS ---
  getExportTickets: async (params = {}) => {
    try {
      const res = await api.get('/export-tickets');
      isBackendLive = true;
      return { tickets: res.content, total: res.totalElements, isLive: true };
    } catch (err) {
      isBackendLive = false;
      return { tickets: localExports, total: localExports.length, isLive: false };
    }
  },

  createExportTicket: async (ticketData, currentUser) => {
    try {
      const res = await api.post('/export-tickets', ticketData);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      let totalAmount = 0;
      let totalQuantity = 0;
      const formattedDetails = [];

      const isTransfer = (ticketData.exportType || '').toUpperCase() === 'TRANSFER';
      const isDisposal = (ticketData.exportType || '').toUpperCase() === 'DISPOSAL';

      if (isTransfer) {
        if (!ticketData.targetBranchId) {
          throw new Error("Vui lòng chọn chi nhánh tiếp nhận hàng khi xuất luân chuyển nội bộ!");
        }
        if (Number(ticketData.targetBranchId) === Number(ticketData.branchId)) {
          throw new Error("Chi nhánh tiếp nhận phải khác với chi nhánh xuất hàng!");
        }
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      for (let i = 0; i < ticketData.details.length; i++) {
        const d = ticketData.details[i];
        const prod = localProducts.find(p => p.productId === Number(d.productId));
        const reqQty = Number(d.quantity) || 0;
        if (prod && prod.stockQuantity < reqQty) {
          throw new Error(`Sản phẩm '${prod.productName}' không đủ tồn kho (Còn: ${prod.stockQuantity}, yêu cầu: ${reqQty})`);
        }

        // Kiểm tra lô cụ thể nếu người dùng chọn đích danh
        if (d.batchId) {
          const selectedBatch = localBatches.find(b => b.batchId === Number(d.batchId));
          if (selectedBatch && selectedBatch.expiryDate) {
            const expDate = new Date(selectedBatch.expiryDate);
            expDate.setHours(0, 0, 0, 0);
            const isExpired = expDate < today;

            if (!isDisposal && isExpired) {
              throw new Error(`Lô '${selectedBatch.batchCode}' của sản phẩm '${prod?.productName}' đã hết hạn vào ngày ${selectedBatch.expiryDate}. Nghiêm cấm xuất bán hàng đã hết hạn sử dụng!`);
            }
            if (isDisposal && !isExpired && (!ticketData.notes || !ticketData.notes.toLowerCase().includes('hỏng'))) {
              throw new Error(`Lô '${selectedBatch.batchCode}' vẫn còn hạn sử dụng (${selectedBatch.expiryDate}). Xuất hủy chỉ áp dụng cho các lô hàng đã hết hạn hoặc bị hỏng!`);
            }
          }
        }

        // Triển khai nguyên tắc FEFO (First Expired, First Out):
        // Sắp xếp các lô có tồn kho của sản phẩm tăng dần theo HSD
        let allProdBatches = localBatches
          .filter(b => b.productId === Number(d.productId) && (b.quantity || 0) > 0)
          .sort((a, b) => new Date(a.expiryDate || '2099-12-31') - new Date(b.expiryDate || '2099-12-31'));

        let prodBatches;
        if (isDisposal) {
          // Xuất hủy: Lọc các lô đã hết hạn trước
          prodBatches = allProdBatches.filter(b => b.expiryDate && new Date(b.expiryDate) < today);
          if (prodBatches.length === 0) {
            prodBatches = allProdBatches; // Nếu không có lô hết hạn thì lấy tất cả (cho phép xuất hủy hàng hỏng)
          }
        } else {
          // Xuất bán / Luân chuyển: CHỈ LẤY CÁC LÔ CÒN HẠN SỬ DỤNG!
          prodBatches = allProdBatches.filter(b => !b.expiryDate || new Date(b.expiryDate) >= today);

          if (prodBatches.length === 0 && allProdBatches.length > 0) {
            throw new Error(`Sản phẩm '${prod?.productName}' hiện chỉ có các lô đã hết hạn sử dụng. Không thể xuất bán, vui lòng lập phiếu xuất hủy!`);
          }
        }

        let needed = reqQty;
        if (prodBatches.length > 0) {
          for (const b of prodBatches) {
            if (needed <= 0) break;
            const take = Math.min(b.quantity, needed);
            b.quantity -= take;
            const sub = take * Number(d.unitPrice);
            totalAmount += sub;
            totalQuantity += take;

            formattedDetails.push({
              id: Date.now() + Math.floor(Math.random() * 10000) + formattedDetails.length,
              productId: d.productId,
              productName: prod ? prod.productName : "Sản phẩm",
              sku: prod ? prod.sku : "SKU",
              unit: prod ? prod.unit : "Hộp",
              batchId: b.batchId,
              batchCode: b.batchCode,
              manufactureDate: b.manufactureDate || 'N/A',
              expiryDate: b.expiryDate || 'N/A',
              quantity: take,
              unitPrice: Number(d.unitPrice),
              subtotal: sub,
            });

            needed -= take;
          }

          if (needed > 0) {
            const sub = needed * Number(d.unitPrice);
            totalAmount += sub;
            totalQuantity += needed;
            formattedDetails.push({
              id: Date.now() + Math.floor(Math.random() * 10000) + formattedDetails.length,
              productId: d.productId,
              productName: prod ? prod.productName : "Sản phẩm",
              sku: prod ? prod.sku : "SKU",
              unit: prod ? prod.unit : "Hộp",
              batchId: null,
              batchCode: "LOT-CHUNG",
              manufactureDate: 'N/A',
              expiryDate: 'N/A',
              quantity: needed,
              unitPrice: Number(d.unitPrice),
              subtotal: sub,
            });
          }
        } else {
          // Chưa có lô phân định, dùng lô được chọn hoặc mặc định của sản phẩm
          const fallbackBatch = localBatches.find(b => b.batchId === Number(d.batchId));
          const sub = reqQty * Number(d.unitPrice);
          totalAmount += sub;
          totalQuantity += reqQty;
          formattedDetails.push({
            id: Date.now() + Math.floor(Math.random() * 10000) + formattedDetails.length,
            productId: d.productId,
            productName: prod ? prod.productName : "Sản phẩm",
            sku: prod ? prod.sku : "SKU",
            unit: prod ? prod.unit : "Hộp",
            batchId: fallbackBatch?.batchId || null,
            batchCode: fallbackBatch?.batchCode || "LOT-CHUNG",
            manufactureDate: fallbackBatch?.manufactureDate || 'N/A',
            expiryDate: fallbackBatch?.expiryDate || 'N/A',
            quantity: reqQty,
            unitPrice: Number(d.unitPrice),
            subtotal: sub,
          });
        }

        if (prod) {
          prod.stockQuantity -= reqQty;
        }
      }

      const branch = localBranches.find(b => b.branchId === Number(ticketData.branchId));
      const targetBranch = ticketData.targetBranchId ? localBranches.find(b => b.branchId === Number(ticketData.targetBranchId)) : null;

      const newTicket = {
        receiptId: Date.now(),
        receiptDate: new Date().toISOString(),
        employeeId: 1,
        employeeName: currentUser ? currentUser.fullName : "Nhân viên xuất kho",
        branchId: ticketData.branchId,
        branchName: branch ? branch.branchName : "Kho Tổng Hà Nội",
        targetBranchId: targetBranch?.branchId || null,
        targetBranchName: targetBranch?.branchName || null,
        exportType: ticketData.exportType || "SALE",
        status: "COMPLETED",
        notes: ticketData.notes || "",
        totalAmount,
        totalQuantity,
        details: formattedDetails,
      };

      localExports.unshift(newTicket);
      setLocalData(MOCK_EXPORTS_KEY, localExports);
      setLocalData(MOCK_PRODUCTS_KEY, localProducts);
      setLocalData(MOCK_BATCHES_KEY, localBatches);
      return newTicket;
    }
  },

  // --- SUPPLIERS ---
  getSuppliers: async () => {
    try {
      const res = await api.get('/suppliers');
      isBackendLive = true;
      return { suppliers: res.content, total: res.totalElements, isLive: true };
    } catch (err) {
      isBackendLive = false;
      return { suppliers: localSuppliers, total: localSuppliers.length, isLive: false };
    }
  },

  createSupplier: async (data) => {
    try {
      const res = await api.post('/suppliers', data);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      const newSup = {
        id: Date.now(),
        supplierCode: data.supplierCode ? data.supplierCode.trim().toUpperCase() : 'NCC-' + String(Date.now()).slice(-4),
        ...data
      };
      localSuppliers.push(newSup);
      setLocalData(MOCK_SUPPLIERS_KEY, localSuppliers);
      return newSup;
    }
  },

  updateSupplier: async (id, data) => {
    try {
      const res = await api.put(`/suppliers/${id}`, data);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      const idx = localSuppliers.findIndex(s => s.id === Number(id));
      if (idx !== -1) {
        localSuppliers[idx] = { ...localSuppliers[idx], ...data };
        setLocalData(MOCK_SUPPLIERS_KEY, localSuppliers);
        return localSuppliers[idx];
      }
      throw new Error("Không tìm thấy nhà cung cấp");
    }
  },

  deleteSupplier: async (id) => {
    try {
      const res = await api.del(`/suppliers/${id}`);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      // Check if supplier is used in import tickets
      const hasTickets = localImports.some(t => t.supplierId === Number(id));
      if (hasTickets) {
        throw new Error("Không thể xóa nhà cung cấp này vì đã có dữ liệu phiếu nhập kho!");
      }
      localSuppliers = localSuppliers.filter(s => s.id !== Number(id));
      setLocalData(MOCK_SUPPLIERS_KEY, localSuppliers);
      return { success: true };
    }
  },

  // --- BRANCHES ---
  getBranches: async () => {
    try {
      const res = await api.get('/branches');
      isBackendLive = true;
      return { branches: res.content, total: res.totalElements, isLive: true };
    } catch (err) {
      isBackendLive = false;
      return { branches: localBranches, total: localBranches.length, isLive: false };
    }
  },

  updateBranch: async (id, data) => {
    try {
      const res = await api.put(`/branches/${id}`, data);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      const idx = localBranches.findIndex(b => b.branchId === Number(id));
      if (idx !== -1) {
        localBranches[idx] = { ...localBranches[idx], ...data };
        setLocalData(MOCK_BRANCHES_KEY, localBranches);
        return localBranches[idx];
      }
      throw new Error("Không tìm thấy chi nhánh");
    }
  },

  createBranch: async (data) => {
    try {
      const res = await api.post('/branches', data);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      const newB = {
        branchId: Date.now(),
        branchCode: data.branchCode ? data.branchCode.trim().toUpperCase() : 'CN-' + String(Date.now()).slice(-4),
        ...data,
        isActive: true
      };
      localBranches.push(newB);
      setLocalData(MOCK_BRANCHES_KEY, localBranches);
      return newB;
    }
  },

  // --- USERS ---
  getUsers: async () => {
    try {
      const res = await api.get('/admin/users');
      isBackendLive = true;
      return { users: res.content, total: res.totalElements, isLive: true };
    } catch (err) {
      isBackendLive = false;
      return { users: localUsers, total: localUsers.length, isLive: false };
    }
  },

  createUser: async (userData) => {
    try {
      const res = await api.post('/admin/users', userData);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      // Check duplicate username
      if (localUsers.some(u => u.username.toLowerCase() === userData.username.trim().toLowerCase())) {
        throw new Error(`Tên đăng nhập '${userData.username}' đã tồn tại trên hệ thống`);
      }
      if (userData.citizenId && localUsers.some(u => u.citizenId && u.citizenId.trim() === userData.citizenId.trim())) {
        throw new Error(`Số CCCD '${userData.citizenId}' đã được đăng ký bởi nhân sự khác`);
      }
      if (userData.phoneNumber && localUsers.some(u => u.phoneNumber && u.phoneNumber.trim() === userData.phoneNumber.trim())) {
        throw new Error(`Số điện thoại '${userData.phoneNumber}' đã được đăng ký bởi nhân sự khác`);
      }
      if (userData.email && localUsers.some(u => u.email && u.email.trim().toLowerCase() === userData.email.trim().toLowerCase())) {
        throw new Error(`Email '${userData.email}' đã được đăng ký bởi nhân sự khác`);
      }

      const branch = localBranches.find(b => b.branchId === Number(userData.branchId));
      const newUser = {
        userId: Date.now(),
        username: userData.username.trim(),
        staffCode: userData.staffCode ? userData.staffCode.trim().toUpperCase() : 'NV' + String(Date.now()).slice(-4),
        fullName: userData.fullName.trim(),
        citizenId: userData.citizenId ? userData.citizenId.trim() : "",
        phoneNumber: userData.phoneNumber ? userData.phoneNumber.trim() : "",
        email: userData.email ? userData.email.trim() : "",
        position: userData.position ? userData.position.trim() : "Nhân viên kiểm kho",
        role: userData.role || "STAFF",
        branchId: userData.branchId ? Number(userData.branchId) : 1,
        branchName: branch ? branch.branchName : "Kho Tổng Hà Nội",
        active: true
      };

      localUsers.unshift(newUser);
      setLocalData(MOCK_USERS_KEY, localUsers);
      return newUser;
    }
  },

  deleteUser: async (userId) => {
    try {
      const res = await api.del(`/admin/users/${userId}`);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      localUsers = localUsers.filter(u => u.userId !== Number(userId));
      setLocalData(MOCK_USERS_KEY, localUsers);
      return { success: true };
    }
  },

  changeUserRole: async (userId, newRole) => {
    try {
      const res = await api.patch(`/admin/users/${userId}/role?role=${newRole}`);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      const u = localUsers.find(user => user.userId === Number(userId));
      if (u) {
        u.role = newRole;
        setLocalData(MOCK_USERS_KEY, localUsers);
        return u;
      }
      throw new Error("Không tìm thấy nhân viên");
    }
  },

  updateUser: async (userId, userData) => {
    try {
      const res = await api.put(`/admin/users/${userId}`, userData);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      const idx = localUsers.findIndex(u => u.userId === Number(userId));
      if (idx !== -1) {
        if (userData.citizenId && localUsers.some(u => u.userId !== Number(userId) && u.citizenId && u.citizenId.trim() === userData.citizenId.trim())) {
          throw new Error(`Số CCCD '${userData.citizenId}' đã được sử dụng bởi nhân sự khác`);
        }
        if (userData.phoneNumber && localUsers.some(u => u.userId !== Number(userId) && u.phoneNumber && u.phoneNumber.trim() === userData.phoneNumber.trim())) {
          throw new Error(`Số điện thoại '${userData.phoneNumber}' đã được sử dụng bởi nhân sự khác`);
        }
        if (userData.email && localUsers.some(u => u.userId !== Number(userId) && u.email && u.email.trim().toLowerCase() === userData.email.trim().toLowerCase())) {
          throw new Error(`Email '${userData.email}' đã được sử dụng bởi nhân sự khác`);
        }

        const branch = localBranches.find(b => b.branchId === Number(userData.branchId));
        localUsers[idx] = {
          ...localUsers[idx],
          staffCode: userData.staffCode !== undefined ? userData.staffCode.trim().toUpperCase() : localUsers[idx].staffCode,
          fullName: userData.fullName || localUsers[idx].fullName,
          position: userData.position !== undefined ? userData.position : localUsers[idx].position,
          phoneNumber: userData.phoneNumber !== undefined ? userData.phoneNumber : localUsers[idx].phoneNumber,
          citizenId: userData.citizenId !== undefined ? userData.citizenId : localUsers[idx].citizenId,
          email: userData.email !== undefined ? userData.email : localUsers[idx].email,
          role: userData.role || localUsers[idx].role,
          branchId: userData.branchId ? Number(userData.branchId) : localUsers[idx].branchId,
          branchName: branch ? branch.branchName : localUsers[idx].branchName
        };
        setLocalData(MOCK_USERS_KEY, localUsers);
        return localUsers[idx];
      }
      throw new Error("Không tìm thấy người dùng");
    }
  },

  updateProfile: async (profileData, currentUsername) => {
    try {
      const res = await api.put('/auth/profile', profileData);
      isBackendLive = true;
      const updated = {
        username: res.username,
        fullName: res.fullName,
        role: res.role,
        position: res.position,
        phoneNumber: res.phoneNumber,
        citizenId: res.citizenId,
        email: res.email,
        branchId: res.branchId,
        branchName: res.branchName
      };
      setCurrentUserToStorage(updated);
      return updated;
    } catch (err) {
      isBackendLive = false;
      const uname = currentUsername || "";
      const idx = localUsers.findIndex(u => u.username.toLowerCase() === uname.toLowerCase());
      if (idx !== -1) {
        const curId = localUsers[idx].userId;
        if (profileData.citizenId && localUsers.some(u => u.userId !== curId && u.citizenId && u.citizenId.trim() === profileData.citizenId.trim())) {
          throw new Error(`Số CCCD '${profileData.citizenId}' đã được sử dụng bởi nhân sự khác`);
        }
        if (profileData.phoneNumber && localUsers.some(u => u.userId !== curId && u.phoneNumber && u.phoneNumber.trim() === profileData.phoneNumber.trim())) {
          throw new Error(`Số điện thoại '${profileData.phoneNumber}' đã được sử dụng bởi nhân sự khác`);
        }
        if (profileData.email && localUsers.some(u => u.userId !== curId && u.email && u.email.trim().toLowerCase() === profileData.email.trim().toLowerCase())) {
          throw new Error(`Email '${profileData.email}' đã được sử dụng bởi nhân sự khác`);
        }

        localUsers[idx] = {
          ...localUsers[idx],
          fullName: profileData.fullName ? profileData.fullName.trim() : localUsers[idx].fullName,
          phoneNumber: profileData.phoneNumber !== undefined ? profileData.phoneNumber.trim() : localUsers[idx].phoneNumber,
          citizenId: profileData.citizenId !== undefined ? profileData.citizenId.trim() : localUsers[idx].citizenId,
          email: profileData.email !== undefined ? profileData.email.trim() : localUsers[idx].email
        };
        setLocalData(MOCK_USERS_KEY, localUsers);

        const updatedUser = {
          ...localUsers[idx]
        };
        setCurrentUserToStorage(updatedUser);
        return updatedUser;
      }
      throw new Error("Không tìm thấy tài khoản để cập nhật");
    }
  }
};
