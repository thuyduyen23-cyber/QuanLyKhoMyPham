import { api, setAuthToken, setCurrentUserToStorage } from './api';
import {
  initialCategories,
  initialBranches,
  initialSuppliers,
  initialBrands,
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
const MOCK_BRANDS_KEY = 'mock_cosmetic_brands';
const MOCK_BRANCHES_KEY = 'mock_cosmetic_branches';
const MOCK_IMPORTS_KEY = 'mock_cosmetic_imports';
const MOCK_EXPORTS_KEY = 'mock_cosmetic_exports';
const MOCK_USERS_KEY = 'mock_cosmetic_users_v5';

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
let localCategories = getLocalData(MOCK_CATEGORIES_KEY, initialCategories);
let localProducts = getLocalData(MOCK_PRODUCTS_KEY, initialProducts);

function syncCategoriesAndClassifyProducts(catList, prodList) {
  const categories = Array.isArray(catList) ? [...catList] : [...initialCategories];
  const products = Array.isArray(prodList) ? [...prodList] : [...initialProducts];

  const norm = (str) => (str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();

  // 1. Đảm bảo đầy đủ 5 ngành hàng cha và các danh mục sản phẩm con (Subcategories)
  initialCategories.forEach((initCat) => {
    if (!initCat.parentId) {
      const existsParent = categories.find(
        c => Number(c.categoryId) === Number(initCat.categoryId) || (c.categoryCode && c.categoryCode === initCat.categoryCode)
      );
      if (!existsParent) {
        categories.push({ ...initCat });
      }
    }
  });

  initialCategories.filter(c => c.parentId != null).forEach((subTemplate) => {
    const parentObj = categories.find(
      c => !c.parentId && (
        Number(c.categoryId) === Number(subTemplate.parentId) ||
        norm(c.categoryName).includes(norm(subTemplate.parentName || '').split('(')[0].trim())
      )
    ) || categories.find(c => Number(c.categoryId) === Number(subTemplate.parentId));

    const parentId = parentObj ? parentObj.categoryId : subTemplate.parentId;
    const parentName = parentObj ? parentObj.categoryName : subTemplate.parentName;

    const existingSub = categories.find(c => {
      if (Number(c.categoryId) === Number(subTemplate.categoryId)) return true;
      if (c.categoryCode && subTemplate.categoryCode && c.categoryCode.toUpperCase() === subTemplate.categoryCode.toUpperCase()) return true;
      const n1 = norm(c.categoryName);
      const n2 = norm(subTemplate.categoryName);
      if (n1 === n2) return true;
      if (n2.includes('sua rua mat') && (n1 === 'sua rua mat' || n1.includes('sua rua mat'))) return true;
      return false;
    });

    if (existingSub) {
      if (!existingSub.parentId) {
        existingSub.parentId = parentId;
        existingSub.parentName = parentName;
      }
      if (!existingSub.categoryCode) {
        existingSub.categoryCode = subTemplate.categoryCode;
      }
    } else {
      categories.push({
        ...subTemplate,
        parentId,
        parentName
      });
    }
  });

  // Helper tìm danh mục con theo mã code hoặc từ khóa tên
  const findSubCat = (code, nameKeyword) => {
    return categories.find(c =>
      c.parentId != null && (
        (c.categoryCode && c.categoryCode.toUpperCase() === code) ||
        norm(c.categoryName).includes(nameKeyword)
      )
    );
  };

  // 2. Tự động phân nhóm toàn bộ các sản phẩm có sẵn trong kho vào đúng danh mục nhỏ
  products.forEach((p) => {
    if (!p.status) p.status = 'ACTIVE';
    const text = norm(`${p.productName || ''} ${p.sku || ''}`);

    // Bổ sung brand & supplierId chuẩn xác nếu sản phẩm cũ chưa có brand hoặc supplierId
    if (!p.brand || p.brand === 'Khác') {
      if (text.includes('la roche')) p.brand = 'La Roche-Posay';
      else if (text.includes('cerave')) p.brand = 'CeraVe';
      else if (text.includes('anessa')) p.brand = 'Anessa';
      else if (text.includes('bioderma')) p.brand = 'Bioderma';
      else if (text.includes('estee')) p.brand = 'Estée Lauder';
      else if (text.includes('simple')) p.brand = 'Simple';
      else if (text.includes('avene')) p.brand = 'Avene';
      else if (text.includes('mac')) p.brand = 'M.A.C';
      else if (text.includes('innisfree')) p.brand = 'Innisfree';
      else if (text.includes('cocoon')) p.brand = 'Cocoon';
      else if (text.includes('chanel')) p.brand = 'Chanel';
    }
    if (!p.supplierId) {
      const bLower = (p.brand || '').toLowerCase();
      if (bLower.includes('la roche') || bLower.includes('cerave') || bLower.includes('bioderma') || bLower.includes('avene')) {
        p.supplierId = 1;
        p.supplierName = "L'Oréal Việt Nam - Phân phối chính hãng";
      } else if (bLower.includes('shiseido') || bLower.includes('anessa') || bLower.includes('chanel')) {
        p.supplierId = 2;
        p.supplierName = "Tập đoàn Mỹ phẩm Shiseido Việt Nam";
      } else if (bLower.includes('innisfree') || bLower.includes('laneige') || bLower.includes('mac') || bLower.includes('estée') || bLower.includes('estee')) {
        p.supplierId = 3;
        p.supplierName = "AmorePacific Vietnam (Innisfree, Laneige)";
      } else if (bLower.includes('cocoon') || bLower.includes('simple')) {
        p.supplierId = 4;
        p.supplierName = "Công ty Cổ phần Mỹ phẩm Cocoon Việt Nam";
      }
    }

    const currentCat = categories.find(c =>
      Number(c.categoryId) === Number(p.categoryId) ||
      (p.categoryName && norm(c.categoryName) === norm(p.categoryName))
    );
    const isInSubCategory = currentCat && currentCat.parentId != null;

    let matchedSub = isInSubCategory ? currentCat : null;

    if (!matchedSub) {
      if (text.includes('srm') || text.includes('sua rua mat') || text.includes('foaming') || text.includes('gel rua mat')) {
        matchedSub = findSubCat('DM-FOAM', 'sua rua mat');
      } else if (text.includes('serum') || text.includes('tinh chat') || text.includes('hyalu b5') || text.includes('night repair')) {
        matchedSub = findSubCat('DM-SERUM', 'serum');
      } else if (text.includes('chong nang') || text.includes('sun') || text.includes('anessa') || text.includes('spf')) {
        matchedSub = findSubCat('DM-SUN', 'chong nang');
      } else if (text.includes('tay trang') || text.includes('sensibio') || text.includes('bioderma') || text.includes('micellar')) {
        matchedSub = findSubCat('DM-CLEANSER', 'tay trang');
      } else if (text.includes('kem duong') || text.includes('duong am') || text.includes('hydrating') || text.includes('xit khoang') || text.includes('simple') || text.includes('avene')) {
        matchedSub = findSubCat('DM-CREAM', 'kem duong');
      } else if (text.includes('son') || text.includes('lipstick') || text.includes('ruby woo')) {
        matchedSub = findSubCat('DM-SON', 'son');
      } else if (text.includes('phan') || text.includes('kem nen') || text.includes('powder') || text.includes('cushion')) {
        matchedSub = findSubCat('DM-POWDER', 'phan');
      } else if (text.includes('dau goi') || text.includes('dau xa') || text.includes('toc') || text.includes('pomelo') || text.includes('buoi') || text.includes('shampoo')) {
        matchedSub = findSubCat('DM-SHAMPOO', 'dau goi');
      } else if (text.includes('nuoc hoa') || text.includes('perfume') || text.includes('parfum') || text.includes('coco')) {
        matchedSub = findSubCat('DM-EDP', 'nuoc hoa');
      } else if (text.includes('sua tam') || text.includes('duong the') || text.includes('body')) {
        matchedSub = findSubCat('DM-BODYWASH', 'sua tam');
      }
    }

    // Nếu sản phẩm cũ chỉ mới gán vào ngành hàng cha hoặc chưa phân loại, tự động gán vào danh mục con tương ứng
    if (!matchedSub) {
      const targetParentId = (currentCat && !currentCat.parentId)
        ? currentCat.categoryId
        : (p.parentCategoryId || null);
      if (targetParentId) {
        matchedSub = categories.find(c => Number(c.parentId) === Number(targetParentId)) || null;
      }
      if (!matchedSub) {
        matchedSub = findSubCat('DM-CREAM', 'kem duong') || categories.find(c => c.parentId != null) || categories[0];
      }
    }

    if (matchedSub) {
      const parentCat = categories.find(c => Number(c.categoryId) === Number(matchedSub.parentId));
      p.categoryId = Number(matchedSub.categoryId);
      p.categoryName = matchedSub.categoryName;
      p.parentCategoryId = parentCat ? Number(parentCat.categoryId) : (matchedSub.parentId ? Number(matchedSub.parentId) : Number(matchedSub.categoryId));
      p.parentCategoryName = parentCat ? parentCat.categoryName : (matchedSub.parentName || matchedSub.categoryName);
    }
  });

  // Cập nhật productCount cho từng danh mục
  categories.forEach((c) => {
    if (!c.parentId) {
      const subIds = categories.filter(sc => Number(sc.parentId) === Number(c.categoryId)).map(sc => Number(sc.categoryId));
      c.productCount = products.filter(p => Number(p.categoryId) === Number(c.categoryId) || Number(p.parentCategoryId) === Number(c.categoryId) || subIds.includes(Number(p.categoryId))).length;
    } else {
      c.productCount = products.filter(p => Number(p.categoryId) === Number(c.categoryId)).length;
    }
  });

  return { categories, products };
}

let localBatches = getLocalData(MOCK_BATCHES_KEY, initialBatches);
if (!localBatches || localBatches.length < 15) {
  localBatches = initialBatches;
  setLocalData(MOCK_BATCHES_KEY, localBatches);
}

function syncProductStocksWithBatches(prodList, batchList) {
  const products = Array.isArray(prodList) ? prodList : [];
  const batches = Array.isArray(batchList) ? batchList : [];

  // Đảm bảo các lô mẫu trong initialBatches có mặt đầy đủ; tự động khôi phục các lô bị trừ về 0 do lỗi xuất kho chưa tạo phiếu trước đó
  initialBatches.forEach((ib) => {
    const existing = batches.find(b => Number(b.batchId) === Number(ib.batchId) || (b.batchCode && b.batchCode === ib.batchCode));
    if (!existing) {
      batches.push({ ...ib });
    } else if (Number(existing.quantity) === 0 && Number(ib.quantity) > 0) {
      // Nếu lô mẫu bị về 0 mà không nằm trong bất kỳ phiếu xuất đã lưu nào thì khôi phục số lượng gốc
      const wasExported = (getLocalData(MOCK_EXPORTS_KEY, initialExportTickets) || []).some(
        t => (t.details || []).some(d => d.batchCode === ib.batchCode || Number(d.batchId) === Number(ib.batchId))
      );
      if (!wasExported) {
        existing.quantity = ib.quantity;
      }
    }
  });

  products.forEach((p) => {
    const prodBatches = batches.filter(b => Number(b.productId) === Number(p.productId));
    if (prodBatches.length > 0) {
      let sumQty = 0;
      prodBatches.forEach((b) => {
        b.productName = p.productName;
        b.sku = p.sku;
        const q = Math.max(0, Number(b.quantity) || 0);
        b.quantity = q;
        sumQty += q;
      });
      p.stockQuantity = sumQty;
      p.isLowStock = p.stockQuantity <= (p.minStock || 10);
    } else if ((Number(p.stockQuantity) || 0) > 0) {
      // Nếu sản phẩm có tồn kho > 0 nhưng chưa có bản ghi lô thì tự tạo 1 lô khớp số lượng tồn
      const now = new Date();
      const mfgStr = `${now.getFullYear() - 1}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
      const expStr = `${now.getFullYear() + 2}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
      batches.push({
        batchId: Date.now() + Math.floor(Math.random() * 1000),
        productId: p.productId,
        productName: p.productName,
        sku: p.sku,
        batchCode: `LOT-${(p.sku || 'SP').replace(/^SKU-/, '').slice(0, 8)}-${now.getFullYear()}`,
        manufactureDate: mfgStr,
        expiryDate: expStr,
        quantity: Number(p.stockQuantity),
        daysUntilExpiry: 730,
        expiryStatus: 'VALID'
      });
      p.isLowStock = p.stockQuantity <= (p.minStock || 10);
    } else {
      p.stockQuantity = 0;
      p.isLowStock = true;
    }
  });

  return { products, batches };
}

const syncedInit = syncCategoriesAndClassifyProducts(localCategories, localProducts);
localCategories = syncedInit.categories;
localProducts = syncedInit.products;
const syncedStock = syncProductStocksWithBatches(localProducts, localBatches);
localProducts = syncedStock.products;
localBatches = syncedStock.batches;
setLocalData(MOCK_CATEGORIES_KEY, localCategories);
setLocalData(MOCK_PRODUCTS_KEY, localProducts);
setLocalData(MOCK_BATCHES_KEY, localBatches);
let localSuppliers = getLocalData(MOCK_SUPPLIERS_KEY, initialSuppliers);
let localBrands = getLocalData(MOCK_BRANDS_KEY, initialBrands);
let localBranches = getLocalData(MOCK_BRANCHES_KEY, initialBranches);
let localImports = getLocalData(MOCK_IMPORTS_KEY, initialImportTickets);
let localExports = getLocalData(MOCK_EXPORTS_KEY, initialExportTickets);

// Smart user sync: Đảm bảo bộ 4 nhân sự data init chuẩn (Admin: NV-ADMIN-00, Tiến Đạt: NV-MGR-01, Thanh Thảo: NV-STAFF-01, Mai Phương: NV-STAFF-02)
let localUsers = getLocalData(MOCK_USERS_KEY, null);
if (!localUsers || !localUsers.some(u => u.staffCode === 'NV-ADMIN-00') || localUsers.some(u => u.username === 'thuyduyen')) {
  localUsers = initialUsers;
  setLocalData(MOCK_USERS_KEY, localUsers);
} else {
  // Đảm bảo đồng bộ mật khẩu chuẩn từ DataInitializer cho 4 tài khoản gốc
  const defaultPasswords = {
    admin: 'admin123',
    tiendat: 'tiendat123',
    thanhthao: 'thanhthao123',
    maiphuong: 'maiphuong123'
  };
  let updatedPw = false;
  localUsers.forEach(u => {
    const uname = (u.username || '').toLowerCase();
    if (defaultPasswords[uname] && !u.password) {
      u.password = defaultPasswords[uname];
      updatedPw = true;
    }
  });
  if (updatedPw) {
    setLocalData(MOCK_USERS_KEY, localUsers);
  }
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
      // Nếu Backend đang chạy và trả về lỗi xác thực (401/403/400 - sai tài khoản hoặc mật khẩu), ném lỗi ngay!
      if (err.status === 401 || err.status === 403 || err.status === 400) {
        throw new Error(err.message || "Tài khoản hoặc mật khẩu không chính xác");
      }

      console.warn("Backend not reachable, verifying against local DataInitializer credentials:", err.message);
      const uname = (username || '').trim().toLowerCase();
      const foundUser = localUsers.find(u => (u.username || '').toLowerCase() === uname);

      if (foundUser && (foundUser.active === false || foundUser.isActive === false)) {
        throw new Error(`Tài khoản @${foundUser.username} đã bị khóa do nhân sự đã nghỉ việc! Vui lòng liên hệ Quản trị viên (ADMIN).`);
      }

      const defaultPasswords = {
        admin: 'admin123',
        tiendat: 'tiendat123',
        thanhthao: 'thanhthao123',
        maiphuong: 'maiphuong123'
      };
      const expectedPassword = foundUser
        ? (foundUser.password || defaultPasswords[(foundUser.username || '').toLowerCase()])
        : null;

      if (foundUser && expectedPassword && password === expectedPassword) {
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
      throw new Error("Tài khoản hoặc mật khẩu không chính xác");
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
      
      const expiringSoonCount = localBatches.filter(b => (Number(b.quantity) || 0) > 0 && b.expiryStatus === 'EXPIRING_SOON').length;
      const expiredCount = localBatches.filter(b => (Number(b.quantity) || 0) > 0 && b.expiryStatus === 'EXPIRED').length;

      const synced = syncCategoriesAndClassifyProducts(localCategories, localProducts);
      localCategories = synced.categories;
      localProducts = synced.products;

      const categoryDistribution = {};
      localCategories.filter(c => !c.parentId).forEach(c => {
        const subIds = localCategories
          .filter(sc => Number(sc.parentId) === Number(c.categoryId))
          .map(sc => Number(sc.categoryId));
        categoryDistribution[c.categoryName] = localProducts.filter(
          p => Number(p.categoryId) === Number(c.categoryId) ||
               Number(p.parentCategoryId) === Number(c.categoryId) ||
               subIds.includes(Number(p.categoryId))
        ).length;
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
      query.set('size', params.size !== undefined ? params.size : 100);

      const res = await api.get(`/products?${query.toString()}`);
      isBackendLive = true;
      const backendProducts = res.content || [];
      const seenSkus = new Set(backendProducts.map(p => (p.sku || '').trim().toUpperCase()).filter(Boolean));
      const mergedProducts = [...backendProducts];
      (localProducts || []).forEach(lp => {
        const sku = (lp.sku || '').trim().toUpperCase();
        if (sku && !seenSkus.has(sku)) {
          seenSkus.add(sku);
          mergedProducts.push(lp);
        }
      });
      const synced = syncCategoriesAndClassifyProducts(localCategories, mergedProducts);
      localCategories = synced.categories;
      localProducts = synced.products;
      setLocalData(MOCK_CATEGORIES_KEY, localCategories);
      setLocalData(MOCK_PRODUCTS_KEY, localProducts);
      return { products: synced.products, total: synced.products.length, isLive: true };
    } catch (err) {
      isBackendLive = false;
      const synced = syncCategoriesAndClassifyProducts(localCategories, localProducts);
      localCategories = synced.categories;
      localProducts = synced.products;
      const syncedStock = syncProductStocksWithBatches(localProducts, localBatches);
      localProducts = syncedStock.products;
      localBatches = syncedStock.batches;
      setLocalData(MOCK_CATEGORIES_KEY, localCategories);
      setLocalData(MOCK_PRODUCTS_KEY, localProducts);
      setLocalData(MOCK_BATCHES_KEY, localBatches);
      let list = [...localProducts];
      if (params.keyword) {
        const kw = params.keyword.toLowerCase();
        list = list.filter(p => p.productName.toLowerCase().includes(kw) || p.sku.toLowerCase().includes(kw));
      }
      if (params.categoryId) {
        const cid = Number(params.categoryId);
        list = list.filter(p => Number(p.categoryId) === cid || Number(p.parentCategoryId) === cid);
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
    const resolvedCat = localCategories.find(c => Number(c.categoryId) === Number(productData.categoryId));
    const resolvedParent = localCategories.find(
      c => Number(c.categoryId) === Number(resolvedCat?.parentId || productData.parentCategoryId)
    );
    const enrichedPayload = {
      ...productData,
      categoryId: resolvedCat ? Number(resolvedCat.categoryId) : Number(productData.categoryId),
      categoryName: resolvedCat ? resolvedCat.categoryName : (productData.categoryName || 'Mỹ phẩm'),
      parentCategoryId: resolvedParent
        ? Number(resolvedParent.categoryId)
        : (resolvedCat?.parentId ? Number(resolvedCat.parentId) : Number(productData.parentCategoryId || productData.categoryId)),
      parentCategoryName: resolvedParent
        ? resolvedParent.categoryName
        : (resolvedCat?.parentName || productData.parentCategoryName || resolvedCat?.categoryName || 'Mỹ phẩm')
    };

    try {
      const res = await api.post('/products', enrichedPayload);
      isBackendLive = true;
      return {
        ...res,
        categoryId: enrichedPayload.categoryId,
        categoryName: enrichedPayload.categoryName,
        parentCategoryId: enrichedPayload.parentCategoryId,
        parentCategoryName: enrichedPayload.parentCategoryName
      };
    } catch (err) {
      isBackendLive = false;
      const prodName = enrichedPayload.productName?.trim();

      const cat = resolvedCat;
      const catCode = cat?.categoryCode ? cat.categoryCode.replace('DM-', '').trim() : 'GEN';
      const brandCode = (enrichedPayload.brand || 'BRAND').trim().replace(/[^A-Za-z0-9]/g, '').toUpperCase();
      const sku = (enrichedPayload.sku && enrichedPayload.sku.trim())
        ? enrichedPayload.sku.toUpperCase()
        : `SKU-${catCode}-${brandCode}-V${localProducts.length + 1}`;

      const newProduct = {
        productId: Date.now(),
        sku,
        productName: prodName,
        supplierId: enrichedPayload.supplierId ? Number(enrichedPayload.supplierId) : null,
        supplierName: enrichedPayload.supplierName || '',
        brand: enrichedPayload.brand ? enrichedPayload.brand.trim() : 'Khác',
        categoryId: enrichedPayload.categoryId,
        categoryName: enrichedPayload.categoryName,
        parentCategoryId: enrichedPayload.parentCategoryId,
        parentCategoryName: enrichedPayload.parentCategoryName,
        unit: enrichedPayload.unit || 'Chai',
        importPrice: Number(enrichedPayload.importPrice) || 0,
        sellingPrice: Number(enrichedPayload.sellingPrice) || 0,
        minStock: Number(enrichedPayload.minStock) || 10,
        status: 'ACTIVE',
        stockQuantity: 0,
        isLowStock: true,
        version: 1
      };
      localProducts.unshift(newProduct);
      const synced = syncCategoriesAndClassifyProducts(localCategories, localProducts);
      localCategories = synced.categories;
      localProducts = synced.products;
      setLocalData(MOCK_CATEGORIES_KEY, localCategories);
      setLocalData(MOCK_PRODUCTS_KEY, localProducts);
      return newProduct;
    }
  },

  updateProduct: async (id, productData) => {
    const resolvedCat = localCategories.find(c => Number(c.categoryId) === Number(productData.categoryId));
    const resolvedParent = localCategories.find(
      c => Number(c.categoryId) === Number(resolvedCat?.parentId || productData.parentCategoryId)
    );
    const enrichedPayload = {
      ...productData,
      categoryId: resolvedCat ? Number(resolvedCat.categoryId) : Number(productData.categoryId),
      categoryName: resolvedCat ? resolvedCat.categoryName : productData.categoryName,
      parentCategoryId: resolvedParent
        ? Number(resolvedParent.categoryId)
        : (resolvedCat?.parentId ? Number(resolvedCat.parentId) : Number(productData.parentCategoryId || productData.categoryId)),
      parentCategoryName: resolvedParent
        ? resolvedParent.categoryName
        : (resolvedCat?.parentName || productData.parentCategoryName || resolvedCat?.categoryName)
    };

    try {
      const res = await api.put(`/products/${id}`, enrichedPayload);
      isBackendLive = true;
      return {
        ...res,
        categoryId: enrichedPayload.categoryId,
        categoryName: enrichedPayload.categoryName,
        parentCategoryId: enrichedPayload.parentCategoryId,
        parentCategoryName: enrichedPayload.parentCategoryName
      };
    } catch (err) {
      isBackendLive = false;
      const index = localProducts.findIndex(p => p.productId === Number(id));
      if (index !== -1) {
        localProducts[index] = {
          ...localProducts[index],
          ...enrichedPayload,
          brand: enrichedPayload.brand ? enrichedPayload.brand.trim() : localProducts[index].brand,
          status: enrichedPayload.status || localProducts[index].status || 'ACTIVE',
          isLowStock: (enrichedPayload.status || localProducts[index].status || 'ACTIVE') === 'ACTIVE' && (Number(enrichedPayload.stockQuantity) || 0) <= (Number(enrichedPayload.minStock) || 10),
          version: (localProducts[index].version || 1) + 1
        };
        const synced = syncCategoriesAndClassifyProducts(localCategories, localProducts);
        localCategories = synced.categories;
        localProducts = synced.products;
        setLocalData(MOCK_CATEGORIES_KEY, localCategories);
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
      const idx = localProducts.findIndex(p => p.productId === Number(id));
      if (idx !== -1) {
        localProducts[idx].status = 'INACTIVE';
        localProducts[idx].isLowStock = false;
        setLocalData(MOCK_PRODUCTS_KEY, localProducts);
      }
      return true;
    }
  },

  // --- CATEGORIES ---
  getCategories: async () => {
    try {
      const res = await api.get('/categories');
      isBackendLive = true;
      const synced = syncCategoriesAndClassifyProducts(res || [], localProducts);
      localCategories = synced.categories;
      return { categories: synced.categories, isLive: true };
    } catch (err) {
      isBackendLive = false;
      const synced = syncCategoriesAndClassifyProducts(localCategories, localProducts);
      localCategories = synced.categories;
      localProducts = synced.products;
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
      let code = data.categoryCode ? data.categoryCode.trim().toUpperCase() : '';
      if (code && !code.startsWith('DM-')) {
        code = 'DM-' + code;
      }
      if (!code) {
        code = 'DM-' + Date.now().toString().slice(-4);
      }

      const parent = data.parentId ? localCategories.find(c => c.categoryId === Number(data.parentId)) : null;

      const newCat = {
        categoryId: Date.now(),
        categoryCode: code,
        categoryName: data.categoryName,
        description: data.description,
        parentId: parent ? parent.categoryId : null,
        parentName: parent ? parent.categoryName : null,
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
        let code = data.categoryCode ? data.categoryCode.trim().toUpperCase() : localCategories[idx].categoryCode;
        if (code && !code.startsWith('DM-')) {
          code = 'DM-' + code;
        }

        const parent = data.parentId ? localCategories.find(c => c.categoryId === Number(data.parentId)) : null;

        localCategories[idx] = {
          ...localCategories[idx],
          ...data,
          categoryCode: code,
          parentId: parent ? parent.categoryId : null,
          parentName: parent ? parent.categoryName : null
        };
        setLocalData(MOCK_CATEGORIES_KEY, localCategories);
        return localCategories[idx];
      }
      throw new Error("Không tìm thấy danh mục");
    }
  },

  deleteCategory: async (id) => {
    const cat = localCategories.find(c => Number(c.categoryId) === Number(id));
    if (cat && !cat.parentId) {
      throw new Error("Ngành hàng chính (Cấp 1) không được phép xóa, chỉ được phép chỉnh sửa!");
    }
    const subIds = localCategories
      .filter(c => Number(c.parentId) === Number(id))
      .map(c => Number(c.categoryId));
    const productCount = localProducts.filter(
      p => Number(p.categoryId) === Number(id) || Number(p.parentCategoryId) === Number(id) || subIds.includes(Number(p.categoryId))
    ).length;
    if (productCount > 0) {
      throw new Error(`Danh mục '${cat?.categoryName || id}' đang có ${productCount} sản phẩm trong kho, chỉ danh mục trống (0 sản phẩm) mới được xóa!`);
    }

    try {
      await api.del(`/categories/${id}`);
      isBackendLive = true;
      return true;
    } catch (err) {
      if (err.status === 400 || err.status === 403 || err.status === 409) {
        throw new Error(err.message);
      }
      isBackendLive = false;
      localCategories = localCategories.filter(c => c.categoryId !== Number(id));
      setLocalData(MOCK_CATEGORIES_KEY, localCategories);
      return true;
    }
  },

  // --- BATCHES & EXPIRY (FEFO) ---
  getBatches: async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const enrichBatch = (b) => {
      if (!b.expiryDate) return b;
      const exp = new Date(b.expiryDate);
      exp.setHours(0, 0, 0, 0);
      const diffDays = Math.round((exp - today) / (1000 * 60 * 60 * 24));
      const status = diffDays < 0 ? 'EXPIRED' : (diffDays <= 90 ? 'EXPIRING_SOON' : 'VALID');
      return {
        ...b,
        daysUntilExpiry: diffDays,
        expiryStatus: status
      };
    };

    try {
      const res = await api.get('/batches');
      isBackendLive = true;
      const backendList = Array.isArray(res) ? res : (res?.content || []);
      const seenCodes = new Set(backendList.map(b => (b.batchCode || '').trim().toUpperCase()).filter(Boolean));
      const merged = [...backendList];
      (localBatches || []).forEach(lb => {
        const code = (lb.batchCode || '').trim().toUpperCase();
        if (code && !seenCodes.has(code)) {
          seenCodes.add(code);
          merged.push(lb);
        }
      });
      const savedCodes = getLocalData('mock_cosmetic_used_batch_codes', []);
      const allUsed = Array.from(new Set([...savedCodes, ...Array.from(seenCodes)]));
      setLocalData('mock_cosmetic_used_batch_codes', allUsed);
      const enriched = merged
        .filter(b => (Number(b.quantity) || 0) > 0)
        .map(enrichBatch);
      return { batches: enriched, isLive: true };
    } catch (err) {
      isBackendLive = false;
      // Tự động bảo đảm mọi sản phẩm tồn kho đều có ít nhất 2 lô FEFO để xuất và tách dòng tự động
      let hasNewBatches = false;
      localProducts.forEach((prod) => {
        if (!prod || !prod.productId) return;
        const pQty = Number(prod.stockQuantity) || 0;
        if (pQty <= 0) return;

        const existingBatches = localBatches.filter((b) => Number(b.productId) === Number(prod.productId));
        const totalBatchQty = existingBatches.reduce((s, b) => s + (Number(b.quantity) || 0), 0);

        if (existingBatches.length === 0 || totalBatchQty < pQty) {
          hasNewBatches = true;
          const neededQty = pQty - totalBatchQty;
          const cleanSku = (prod.sku || `SP${prod.productId}`).replace(/[^A-Za-z0-9]/g, '').slice(0, 8);
          const qty1 = Math.max(1, Math.floor(neededQty / 2));
          const qty2 = neededQty - qty1;

          localBatches.push({
            batchId: Date.now() + Math.floor(Math.random() * 100000),
            productId: prod.productId,
            productName: prod.productName,
            sku: prod.sku,
            batchCode: `LOT-${cleanSku}-26A`,
            manufactureDate: '2024-03-15',
            expiryDate: '2027-03-15', // HSD thấp hơn
            quantity: qty1,
            daysUntilExpiry: 110,
            expiryStatus: 'VALID'
          });

          if (qty2 > 0) {
            localBatches.push({
              batchId: Date.now() + Math.floor(Math.random() * 100000) + 1,
              productId: prod.productId,
              productName: prod.productName,
              sku: prod.sku,
              batchCode: `LOT-${cleanSku}-27B`,
              manufactureDate: '2025-01-10',
              expiryDate: '2028-06-20', // HSD cao hơn
              quantity: qty2,
              daysUntilExpiry: 570,
              expiryStatus: 'VALID'
            });
          }
        }
      });

      if (hasNewBatches) {
        setLocalData(MOCK_BATCHES_KEY, localBatches);
      }

      const enriched = localBatches
        .filter(b => (Number(b.quantity) || 0) > 0)
        .map(enrichBatch);
      return { batches: enriched, isLive: false };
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
  getAllUsedBatchCodes: (extraBatches = [], extraTickets = [], extraLines = []) => {
    const used = new Set();
    const savedCodes = getLocalData('mock_cosmetic_used_batch_codes', []);
    (savedCodes || []).forEach(c => {
      if (c) used.add(String(c).trim().toUpperCase());
    });
    (localBatches || []).forEach(b => {
      if (b?.batchCode) used.add(String(b.batchCode).trim().toUpperCase());
    });
    (localImports || []).forEach(t => {
      (t?.details || []).forEach(d => {
        if (d?.batchCode) used.add(String(d.batchCode).trim().toUpperCase());
      });
    });
    (extraBatches || []).forEach(b => {
      if (b?.batchCode) used.add(String(b.batchCode).trim().toUpperCase());
    });
    (extraTickets || []).forEach(t => {
      (t?.details || []).forEach(d => {
        if (d?.batchCode) used.add(String(d.batchCode).trim().toUpperCase());
      });
    });
    (extraLines || []).forEach(d => {
      const code = typeof d === 'string' ? d : d?.batchCode;
      if (code) used.add(String(code).trim().toUpperCase());
    });
    return used;
  },

  generateUniqueBatchCode: (extraBatches = [], extraTickets = [], extraLines = []) => {
    const used = warehouseService.getAllUsedBatchCodes(extraBatches, extraTickets, extraLines);
    const year = new Date().getFullYear();
    const pattern = new RegExp(`^LOT-${year}-(\\d+)$`, 'i');
    let maxSeq = Number(getLocalData('mock_cosmetic_lot_seq', 0)) || 0;
    used.forEach(code => {
      const m = String(code).match(pattern);
      if (m) {
        const num = parseInt(m[1], 10);
        if (num > maxSeq) maxSeq = num;
      }
    });
    let seq = maxSeq + 1;
    while (true) {
      const candidate = `LOT-${year}-${String(seq).padStart(2, '0')}`;
      if (!used.has(candidate)) {
        return candidate;
      }
      seq++;
    }
  },

  getImportTickets: async (params = {}) => {
    try {
      const query = new URLSearchParams();
      if (params.from) query.set('from', params.from);
      if (params.to) query.set('to', params.to);
      if (params.supplierId) query.set('supplierId', params.supplierId);
      const res = await api.get(`/import-tickets?${query.toString()}`);
      isBackendLive = true;
      const backendTickets = res.content || [];
      const seenIds = new Set(backendTickets.map(t => Number(t.receiptId)));
      const merged = [...backendTickets];
      (localImports || []).forEach(lt => {
        if (!seenIds.has(Number(lt.receiptId))) {
          merged.push(lt);
        }
      });
      return { tickets: merged, total: merged.length, isLive: true };
    } catch (err) {
      isBackendLive = false;
      return { tickets: localImports, total: localImports.length, isLive: false };
    }
  },

  createImportTicket: async (ticketData, currentUser) => {
    if (!ticketData.supplierId) {
      throw new Error("Vui lòng chọn Nhà cung cấp trước khi lập phiếu nhập kho!");
    }
    if (!ticketData.details || ticketData.details.length === 0) {
      throw new Error("Phiếu nhập kho phải có ít nhất 1 dòng sản phẩm!");
    }

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const oneYearAgoStr = `${now.getFullYear() - 1}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const seenCodes = new Set();

    for (let i = 0; i < ticketData.details.length; i++) {
      const d = ticketData.details[i];
      if (!d.productId) {
        throw new Error(`Dòng ${i + 1}: Vui lòng chọn Sản phẩm mỹ phẩm!`);
      }
      const code = (d.batchCode || '').trim().toUpperCase();
      if (!code) {
        throw new Error(`Dòng ${i + 1}: Vui lòng nhập Số lô sản xuất!`);
      }
      if (seenCodes.has(code)) {
        throw new Error(`Dòng ${i + 1}: Số lô "${code}" bị trùng lặp giữa các dòng trong cùng phiếu nhập!`);
      }
      const existsInBatches = (localBatches || []).some(b => b.batchCode && b.batchCode.trim().toUpperCase() === code);
      const existsInImports = (localImports || []).some(t => (t.details || []).some(line => line.batchCode && line.batchCode.trim().toUpperCase() === code));
      if (existsInBatches || existsInImports) {
        throw new Error(`Dòng ${i + 1}: Số lô "${code}" đã được sử dụng ở lần nhập kho trước! Số lô phải khác nhau mỗi lần nhập kho.`);
      }
      seenCodes.add(code);

      if (!d.manufactureDate) {
        throw new Error(`Dòng ${i + 1}: Vui lòng nhập đầy đủ Ngày sản xuất (NSX)!`);
      }
      if (d.manufactureDate > todayStr) {
        throw new Error(`Dòng ${i + 1}: Ngày sản xuất (${d.manufactureDate}) không được lớn hơn ngày hiện tại (${todayStr})!`);
      }
      if (d.manufactureDate < oneYearAgoStr) {
        throw new Error(`Dòng ${i + 1}: Ngày sản xuất (${d.manufactureDate}) đã quá 1 năm! Chỉ cho phép nhập sản phẩm có ngày sản xuất trong vòng 1 năm gần đây (từ ${oneYearAgoStr} đến ${todayStr}).`);
      }
      if (!d.expiryDate) {
        throw new Error(`Dòng ${i + 1}: Vui lòng nhập đầy đủ Hạn sử dụng (HSD)!`);
      }
      const mfgParts = d.manufactureDate.split('-');
      const minExpStr = `${parseInt(mfgParts[0], 10) + 3}-${mfgParts[1]}-${mfgParts[2]}`;
      if (d.expiryDate < minExpStr) {
        throw new Error(`Dòng ${i + 1}: Hạn sử dụng (${d.expiryDate}) phải tối thiểu 3 năm kể từ Ngày sản xuất (${d.manufactureDate}). Hạn hợp lệ từ ${minExpStr} trở đi!`);
      }
      if (!d.quantity || Number(d.quantity) <= 0) {
        throw new Error(`Dòng ${i + 1}: Vui lòng nhập Số lượng nhập lớn hơn 0!`);
      }
      if (d.unitPrice === '' || d.unitPrice === null || d.unitPrice === undefined || Number(d.unitPrice) <= 0) {
        throw new Error(`Dòng ${i + 1}: Vui lòng nhập Đơn giá nhập lớn hơn 0!`);
      }
      if (Number(d.unitPrice) > 10000000) {
        throw new Error(`Dòng ${i + 1}: Đơn giá 1 sản phẩm chỉ được giới hạn tối đa 10.000.000 đ (10 triệu đồng)!`);
      }
    }

    const recordUsedBatchCodes = (detailsList) => {
      const savedCodes = getLocalData('mock_cosmetic_used_batch_codes', []);
      const nextSet = new Set(savedCodes);
      const year = new Date().getFullYear();
      const pattern = new RegExp(`^LOT-${year}-(\\d+)$`, 'i');
      let maxSeq = Number(getLocalData('mock_cosmetic_lot_seq', 0)) || 0;
      (detailsList || []).forEach(d => {
        if (d?.batchCode) {
          const code = String(d.batchCode).trim().toUpperCase();
          nextSet.add(code);
          const m = code.match(pattern);
          if (m) {
            const num = parseInt(m[1], 10);
            if (num > maxSeq) maxSeq = num;
          }
        }
      });
      setLocalData('mock_cosmetic_used_batch_codes', Array.from(nextSet));
      setLocalData('mock_cosmetic_lot_seq', maxSeq);
    };

    try {
      const res = await api.post('/import-tickets', ticketData);
      isBackendLive = true;
      recordUsedBatchCodes(ticketData.details);
      return res;
    } catch (err) {
      isBackendLive = false;
      recordUsedBatchCodes(ticketData.details);
      const supp = localSuppliers.find(s => s.id === Number(ticketData.supplierId));
      let totalAmount = 0;
      const formattedDetails = ticketData.details.map((d, index) => {
        const baseProd = localProducts.find(p => Number(p.productId) === Number(d.productId));
        const incomingPrice = Number(d.unitPrice) || 0;
        const incomingQty = Number(d.quantity) || 0;
        const sub = incomingQty * incomingPrice;
        totalAmount += sub;

        let targetProd = baseProd;
        if (baseProd) {
          const existingPrice = Number(baseProd.importPrice) || 0;
          const hasExistingBatchesOrStock =
            (Number(baseProd.stockQuantity) || 0) > 0 ||
            (localBatches || []).some(b => Number(b.productId) === Number(baseProd.productId));

          if (existingPrice > 0 && hasExistingBatchesOrStock && existingPrice !== incomingPrice) {
            // Tìm xem đã có dòng sản phẩm tách riêng nào cùng tên và cùng mức giá vốn mới này chưa
            const samePriceProd = localProducts.find(
              p =>
                (p.productName || '').trim().toLowerCase() === (baseProd.productName || '').trim().toLowerCase() &&
                Number(p.importPrice) === incomingPrice
            );
            if (samePriceProd) {
              targetProd = samePriceProd;
              targetProd.stockQuantity = (Number(targetProd.stockQuantity) || 0) + incomingQty;
              targetProd.isLowStock = targetProd.stockQuantity <= (Number(targetProd.minStock) || 10);
            } else {
              // Tách riêng thành 1 dòng sản phẩm mới với giá vốn mới, giữ nguyên dòng sản phẩm và lô cũ với giá cũ
              const baseSku = (baseProd.sku || 'SKU-SP').replace(/-G\d+$/i, '');
              let variantSeq = 2;
              let candidateSku = `${baseSku}-G${variantSeq}`;
              while (localProducts.some(p => (p.sku || '').toUpperCase() === candidateSku.toUpperCase())) {
                variantSeq++;
                candidateSku = `${baseSku}-G${variantSeq}`;
              }
              const newSplitProd = {
                ...baseProd,
                productId: Date.now() + Math.floor(Math.random() * 100000) + index + 10,
                sku: candidateSku,
                importPrice: incomingPrice,
                stockQuantity: incomingQty,
                isLowStock: incomingQty <= (Number(baseProd.minStock) || 10),
                status: 'ACTIVE',
                version: 1
              };
              localProducts.unshift(newSplitProd);
              targetProd = newSplitProd;
            }
          } else {
            // Sản phẩm mới chưa nhập lần nào hoặc nhập cùng mức giá vốn cũ
            targetProd.stockQuantity = (Number(targetProd.stockQuantity) || 0) + incomingQty;
            targetProd.importPrice = incomingPrice;
            targetProd.isLowStock = targetProd.stockQuantity <= (Number(targetProd.minStock) || 10);
          }
        }

        // Create new unique batch gắn với dòng sản phẩm tương ứng (targetProd) và lưu rõ đơn giá nhập của lô
        const code = d.batchCode.trim().toUpperCase();
        const exp = d.expiryDate ? new Date(d.expiryDate) : new Date();
        const diffDays = Math.ceil((exp - new Date()) / (1000 * 60 * 60 * 24));
        const targetProductId = targetProd ? targetProd.productId : d.productId;
        localBatches.push({
          batchId: Date.now() + index,
          productId: targetProductId,
          productName: targetProd ? targetProd.productName : "Sản phẩm",
          sku: targetProd ? targetProd.sku : "SKU",
          batchCode: code,
          manufactureDate: d.manufactureDate || null,
          expiryDate: d.expiryDate,
          quantity: incomingQty,
          unitPrice: incomingPrice,
          importPrice: incomingPrice,
          daysUntilExpiry: diffDays,
          expiryStatus: diffDays < 0 ? 'EXPIRED' : (diffDays <= 60 ? 'EXPIRING_SOON' : 'VALID')
        });

        return {
          id: Date.now() + index,
          productId: targetProductId,
          productName: targetProd ? targetProd.productName : "Sản phẩm mỹ phẩm",
          sku: targetProd ? targetProd.sku : "SKU",
          unit: targetProd ? targetProd.unit : "Hộp",
          batchCode: code,
          manufactureDate: d.manufactureDate || null,
          expiryDate: d.expiryDate,
          quantity: incomingQty,
          unitPrice: incomingPrice,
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
      const enrichTicketBatchDates = (ticketList) => {
        return (ticketList || []).map(t => ({
          ...t,
          details: (t.details || []).map(d => {
            const matchedBatch = (localBatches || []).find(
              b =>
                (d.batchCode && b.batchCode && b.batchCode.trim().toUpperCase() === d.batchCode.trim().toUpperCase()) ||
                (d.batchId && String(b.batchId) === String(d.batchId))
            );
            return {
              ...d,
              batchCode: matchedBatch ? matchedBatch.batchCode : d.batchCode,
              manufactureDate: matchedBatch?.manufactureDate || d.manufactureDate || 'N/A',
              expiryDate: matchedBatch?.expiryDate || d.expiryDate || 'N/A'
            };
          })
        }));
      };

      const res = await api.get('/export-tickets?size=100');
      isBackendLive = true;
      return { tickets: enrichTicketBatchDates(res.content), total: res.totalElements, isLive: true };
    } catch (err) {
      isBackendLive = false;
      const enrichedLocal = (localExports || []).map(t => ({
        ...t,
        details: (t.details || []).map(d => {
          const matchedBatch = (localBatches || []).find(
            b =>
              (d.batchCode && b.batchCode && b.batchCode.trim().toUpperCase() === d.batchCode.trim().toUpperCase()) ||
              (d.batchId && String(b.batchId) === String(d.batchId))
          );
          return {
            ...d,
            batchCode: matchedBatch ? matchedBatch.batchCode : d.batchCode,
            manufactureDate: matchedBatch?.manufactureDate || d.manufactureDate || 'N/A',
            expiryDate: matchedBatch?.expiryDate || d.expiryDate || 'N/A'
          };
        })
      }));
      return { tickets: enrichedLocal, total: enrichedLocal.length, isLive: false };
    }
  },

  createExportTicket: async (ticketData, currentUser) => {
    const syncLocalExportAllocation = (shouldCommit = true) => {
      // QUAN TRỌNG: Deep clone danh sách sản phẩm và lô hàng trước khi kiểm tra & phân bổ.
      // Nếu bất kỳ dòng nào trong phiếu xuất bị lỗi (ví dụ dòng 2 vượt tồn kho),
      // toàn bộ dữ liệu gốc localProducts và localBatches tuyệt đối không bị trừ!
      const clonedProducts = JSON.parse(JSON.stringify(localProducts || []));
      const clonedBatches = JSON.parse(JSON.stringify(localBatches || []));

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
      const getDaysUntilExp = (b) => {
        if (!b) return 9999;
        if (!b.expiryDate) return typeof b.daysUntilExpiry === 'number' ? b.daysUntilExpiry : 9999;
        const exp = new Date(String(b.expiryDate).slice(0, 10));
        exp.setHours(0, 0, 0, 0);
        return Math.round((exp - today) / (1000 * 60 * 60 * 24));
      };
      const isBatchDisposalOnly = (b) => {
        if (!b) return false;
        if (b.expiryStatus === 'EXPIRED' || b.expiryStatus === 'EXPIRING_SOON') return true;
        return getDaysUntilExp(b) <= 90;
      };

      for (let i = 0; i < ticketData.details.length; i++) {
        const d = ticketData.details[i];
        const prod = clonedProducts.find(p => Number(p.productId) === Number(d.productId));
        const reqQty = Number(d.quantity) || 0;
        if (prod && prod.stockQuantity < reqQty) {
          throw new Error(`Dòng ${i + 1}: Sản phẩm '${prod.productName}' không đủ tồn kho (Còn: ${prod.stockQuantity}, yêu cầu: ${reqQty})`);
        }

        // Triển khai nguyên tắc FEFO (First Expired, First Out):
        // Sắp xếp các lô có tồn kho > 0 của sản phẩm tăng dần theo HSD
        const allProdBatches = clonedBatches
          .filter(b => Number(b.productId) === Number(d.productId) && (Number(b.quantity) || 0) > 0)
          .sort((a, b) => String(a.expiryDate || '2099-12-31').localeCompare(String(b.expiryDate || '2099-12-31')));

        let prodBatches;
        if (isDisposal) {
          prodBatches = allProdBatches.filter(b => isBatchDisposalOnly(b));
          if (prodBatches.length === 0) {
            throw new Error(`Dòng ${i + 1}: Sản phẩm '${prod?.productName}' hiện không có lô hàng nào cận date hoặc đã quá hạn để xuất hủy!`);
          }
        } else {
          prodBatches = allProdBatches.filter(b => !isBatchDisposalOnly(b));
          if (prodBatches.length === 0) {
            throw new Error(`Dòng ${i + 1}: Sản phẩm '${prod?.productName}' hiện không có lô hàng nào còn hạn an toàn để xuất (lô cận date không cho xuất kho, chỉ cho hủy lô)!`);
          }
        }

        const totalValidQty = prodBatches.reduce((sum, b) => sum + (Number(b.quantity) || 0), 0);
        if (reqQty > totalValidQty) {
          throw new Error(
            isDisposal
              ? `Dòng ${i + 1}: Sản phẩm '${prod?.productName}' chỉ còn ${totalValidQty} ${prod?.unit || 'ĐVT'} thuộc lô cận date / quá hạn để xuất hủy (yêu cầu: ${reqQty})!`
              : `Dòng ${i + 1}: Sản phẩm '${prod?.productName}' chỉ còn ${totalValidQty} ${prod?.unit || 'ĐVT'} thuộc các lô còn hạn an toàn (yêu cầu: ${reqQty}). Lô cận date hoặc quá hạn không được xuất kho, chỉ được phép hủy lô!`
          );
        }

        let needed = reqQty;
        const exportPrice = prod?.importPrice != null ? Number(prod.importPrice) : (Number(d.unitPrice) || 0);

        if (d.batchId || d.batchCode) {
          // Tìm lô theo cả batchId hoặc batchCode
          const anyMatchedBatch = clonedBatches.find(
            b =>
              Number(b.productId) === Number(d.productId) &&
              ((d.batchId && String(b.batchId) === String(d.batchId)) ||
               (d.batchCode && b.batchCode && b.batchCode.trim().toUpperCase() === d.batchCode.trim().toUpperCase()))
          );

          if (!anyMatchedBatch) {
            throw new Error(`Dòng ${i + 1}: Không tìm thấy lô hàng đã chọn của sản phẩm '${prod?.productName}'!`);
          }

          const disposalOnly = isBatchDisposalOnly(anyMatchedBatch);
          if (!isDisposal && disposalOnly) {
            throw new Error(`Dòng ${i + 1}: Lô '${anyMatchedBatch.batchCode}' (HSD: ${anyMatchedBatch.expiryDate}) là lô cận date hoặc đã hết hạn. Hàng cận date không cho phép xuất kho, chỉ cho phép Xuất hủy lô!`);
          }
          if (isDisposal && !disposalOnly) {
            throw new Error(`Dòng ${i + 1}: Lô '${anyMatchedBatch.batchCode}' vẫn còn hạn dài an toàn (${anyMatchedBatch.expiryDate}). Xuất hủy chỉ áp dụng cho lô cận date hoặc quá hạn!`);
          }

          const currentBatchAvail = Number(anyMatchedBatch.quantity) || 0;
          if (currentBatchAvail <= 0) {
            throw new Error(`Dòng ${i + 1}: Lô '${anyMatchedBatch.batchCode}' đã được phân bổ hết tồn kho ở dòng trên! Vui lòng chọn lô khác hoặc chọn "Tự động phân bổ FEFO".`);
          }
          if (needed > currentBatchAvail) {
            throw new Error(`Dòng ${i + 1}: Số lượng yêu cầu xuất (${needed}) vượt quá tồn kho còn lại của lô '${anyMatchedBatch.batchCode}' (chỉ còn ${currentBatchAvail} ${prod?.unit || 'ĐVT'})!`);
          }

          const take = Math.min(currentBatchAvail, needed);
          anyMatchedBatch.quantity -= take;
          const sub = take * exportPrice;
          totalAmount += sub;
          totalQuantity += take;

          formattedDetails.push({
            id: Date.now() + Math.floor(Math.random() * 10000) + formattedDetails.length,
            productId: d.productId,
            productName: prod ? prod.productName : "Sản phẩm",
            sku: prod ? prod.sku : "SKU",
            unit: prod ? prod.unit : "Hộp",
            batchId: anyMatchedBatch.batchId,
            batchCode: anyMatchedBatch.batchCode,
            manufactureDate: anyMatchedBatch.manufactureDate || 'N/A',
            expiryDate: anyMatchedBatch.expiryDate || 'N/A',
            quantity: take,
            unitPrice: exportPrice,
            subtotal: sub,
          });
          needed -= take;
        } else {
          for (const b of prodBatches) {
            if (needed <= 0) break;
            if ((Number(b.quantity) || 0) <= 0) continue;
            const take = Math.min(b.quantity, needed);
            b.quantity -= take;
            const sub = take * exportPrice;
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
              unitPrice: exportPrice,
              subtotal: sub,
            });

            needed -= take;
          }
        }

        if (prod) {
          prod.stockQuantity = Math.max(0, prod.stockQuantity - reqQty);
          prod.version = (prod.version || 1) + 1;
          prod.isLowStock = prod.stockQuantity <= (prod.minStock || 10);
        }
      }

      // Chỉ khi shouldCommit === true VÀ TẤT CẢ các dòng đều hợp lệ thì mới chính thức ghi nhận trừ tồn kho vào localProducts và localBatches!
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
        exportType: ticketData.exportType || "TRANSFER",
        status: "COMPLETED",
        notes: ticketData.notes || "",
        totalAmount,
        totalQuantity,
        details: formattedDetails,
      };

      if (shouldCommit) {
        localProducts = clonedProducts;
        localBatches = clonedBatches;
        localExports.unshift(newTicket);
        setLocalData(MOCK_EXPORTS_KEY, localExports);
        setLocalData(MOCK_PRODUCTS_KEY, localProducts);
        setLocalData(MOCK_BATCHES_KEY, localBatches);
      }
      return newTicket;
    };

      // 1. KIỂM TRA TRƯỚC TOÀN BỘ CÁC DÒNG TRÊN BẢN SAO (clonedProducts, clonedBatches)
      // Tuyệt đối không gọi API Backend hay ghi vào localStorage nếu bất kỳ dòng nào không đủ tồn kho lô!
      const localNewTicket = syncLocalExportAllocation(false);

      try {
        const res = await api.post('/export-tickets', ticketData);
        isBackendLive = true;
        // Backend thành công -> chính thức commit bản sao đã trừ kho vào localStorage
        syncLocalExportAllocation(true);
        return {
          ...res,
          details: localNewTicket.details
        };
      } catch (err) {
        if (err.status === 400 || err.status === 404 || err.status === 409) {
          throw new Error(err.message);
        }
        isBackendLive = false;
        return syncLocalExportAllocation(true);
      }
  },

  // --- SUPPLIERS ---
  getSuppliers: async () => {
    try {
      const res = await api.get('/suppliers?size=100');
      isBackendLive = true;
      const list = (res.content || []).map(s => ({
        ...s,
        isActive: s.isActive !== undefined && s.isActive !== null ? s.isActive : true
      }));
      return { suppliers: list, total: res.totalElements, isLive: true };
    } catch (err) {
      isBackendLive = false;
      localSuppliers = (localSuppliers || []).map(s => ({
        ...s,
        isActive: s.isActive !== undefined && s.isActive !== null ? s.isActive : true
      }));
      setLocalData(MOCK_SUPPLIERS_KEY, localSuppliers);
      return { suppliers: localSuppliers, total: localSuppliers.length, isLive: false };
    }
  },

  createSupplier: async (data) => {
    const cleanName = (data.name || '').trim();
    const cleanPhone = (data.phone || '').trim();
    const cleanEmail = (data.email || '').trim().toLowerCase();
    const cleanAddr = (data.address || '').trim();

    if ((localSuppliers || []).some(s => (s.name || '').trim().toLowerCase() === cleanName.toLowerCase())) {
      throw new Error(`Tên nhà cung cấp "${cleanName}" đã tồn tại trên hệ thống!`);
    }
    if (cleanPhone && (localSuppliers || []).some(s => (s.phone || '').trim() === cleanPhone)) {
      throw new Error(`Số điện thoại "${cleanPhone}" đã được đăng ký bởi nhà cung cấp khác!`);
    }
    if (cleanEmail && (localSuppliers || []).some(s => (s.email || '').trim().toLowerCase() === cleanEmail)) {
      throw new Error(`Email "${cleanEmail}" đã được đăng ký bởi nhà cung cấp khác!`);
    }
    if (cleanAddr && (localSuppliers || []).some(s => (s.address || '').trim().toLowerCase() === cleanAddr.toLowerCase())) {
      throw new Error(`Địa chỉ "${cleanAddr}" đã bị trùng với nhà cung cấp khác trên hệ thống!`);
    }

    try {
      const res = await api.post('/suppliers', { ...data, isActive: data.isActive ?? true });
      isBackendLive = true;
      return res;
    } catch (err) {
      if (err.status && err.status >= 400 && err.status < 500) throw new Error(err.message);
      isBackendLive = false;
      const newSup = {
        id: Date.now(),
        supplierCode: data.supplierCode ? data.supplierCode.trim().toUpperCase() : 'NCC-' + String(Date.now()).slice(-4),
        ...data,
        isActive: data.isActive ?? true
      };
      localSuppliers.push(newSup);
      setLocalData(MOCK_SUPPLIERS_KEY, localSuppliers);
      return newSup;
    }
  },

  updateSupplier: async (id, data) => {
    const numId = Number(id);
    const cleanName = (data.name || '').trim();
    const cleanPhone = (data.phone || '').trim();
    const cleanEmail = (data.email || '').trim().toLowerCase();
    const cleanAddr = (data.address || '').trim();

    if (cleanName && (localSuppliers || []).some(s => Number(s.id) !== numId && (s.name || '').trim().toLowerCase() === cleanName.toLowerCase())) {
      throw new Error(`Tên nhà cung cấp "${cleanName}" đã tồn tại trên hệ thống!`);
    }
    if (cleanPhone && (localSuppliers || []).some(s => Number(s.id) !== numId && (s.phone || '').trim() === cleanPhone)) {
      throw new Error(`Số điện thoại "${cleanPhone}" đã được sử dụng bởi nhà cung cấp khác!`);
    }
    if (cleanEmail && (localSuppliers || []).some(s => Number(s.id) !== numId && (s.email || '').trim().toLowerCase() === cleanEmail)) {
      throw new Error(`Email "${cleanEmail}" đã được sử dụng bởi nhà cung cấp khác!`);
    }
    if (cleanAddr && (localSuppliers || []).some(s => Number(s.id) !== numId && (s.address || '').trim().toLowerCase() === cleanAddr.toLowerCase())) {
      throw new Error(`Địa chỉ "${cleanAddr}" đã bị trùng với nhà cung cấp khác trên hệ thống!`);
    }

    try {
      const res = await api.put(`/suppliers/${id}`, data);
      isBackendLive = true;
      return res;
    } catch (err) {
      if (err.status && err.status >= 400 && err.status < 500) throw new Error(err.message);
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
      const idx = localSuppliers.findIndex(s => s.id === Number(id));
      if (idx !== -1) {
        const nextActive = localSuppliers[idx].isActive === false ? true : false;
        return await warehouseService.updateSupplier(id, { ...localSuppliers[idx], isActive: nextActive });
      }
      const res = await api.del(`/suppliers/${id}`);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      const idx = localSuppliers.findIndex(s => s.id === Number(id));
      if (idx !== -1) {
        localSuppliers[idx].isActive = localSuppliers[idx].isActive === false ? true : false;
        setLocalData(MOCK_SUPPLIERS_KEY, localSuppliers);
        return localSuppliers[idx];
      }
      return { success: true };
    }
  },

  // --- BRANDS (QUẢN LÝ THƯƠNG HIỆU - LIÊN KẾT CÔNG TY A -> THƯƠNG HIỆU B) ---
  getBrands: async () => {
    try {
      const res = await api.get('/brands');
      isBackendLive = true;
      return { brands: Array.isArray(res) ? res : (res?.content || []), isLive: true };
    } catch (err) {
      isBackendLive = false;
      const enriched = (localBrands || []).map(b => {
        const pCount = (localProducts || []).filter(p => p.brand && p.brand.toLowerCase() === b.brandName.toLowerCase()).length;
        return {
          ...b,
          productCount: pCount
        };
      });
      return { brands: enriched, total: enriched.length, isLive: false };
    }
  },

  createBrand: async (data) => {
    const cleanBrandName = (data.brandName || '').trim();
    if ((localBrands || []).some(b => (b.brandName || '').trim().toLowerCase() === cleanBrandName.toLowerCase())) {
      throw new Error(`Thương hiệu "${cleanBrandName}" đã tồn tại trên hệ thống! Vui lòng nhập tên thương hiệu không trùng với thương hiệu cũ.`);
    }

    try {
      const res = await api.post('/brands', data);
      isBackendLive = true;
      return res;
    } catch (err) {
      if (err.status === 400 || err.status === 409) throw new Error(err.message);
      isBackendLive = false;
      const supplier = (localSuppliers || []).find(s => Number(s.id) === Number(data.supplierId));
      let code = data.brandCode ? data.brandCode.trim().toUpperCase() : '';
      if (!code) {
        const clean = data.brandName.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
        code = `TH-${clean || 'BRAND'}`;
      }
      const newBrand = {
        brandId: Date.now(),
        brandCode: code,
        brandName: data.brandName.trim(),
        supplierId: data.supplierId ? Number(data.supplierId) : null,
        supplierName: supplier ? supplier.name : (data.supplierName || 'Công ty phân phối'),
        country: data.country ? data.country.trim() : 'Quốc tế',
        description: data.description ? data.description.trim() : '',
        status: 'ACTIVE',
        productCount: 0
      };
      localBrands.push(newBrand);
      setLocalData(MOCK_BRANDS_KEY, localBrands);
      return newBrand;
    }
  },

  updateBrand: async (brandId, data) => {
    const numId = Number(brandId);
    const cleanBrandName = (data.brandName || '').trim();
    if (cleanBrandName && (localBrands || []).some(b => Number(b.brandId) !== numId && (b.brandName || '').trim().toLowerCase() === cleanBrandName.toLowerCase())) {
      throw new Error(`Thương hiệu "${cleanBrandName}" đã tồn tại trên hệ thống! Không được phép đặt tên trùng với thương hiệu cũ.`);
    }

    try {
      const res = await api.put(`/brands/${brandId}`, data);
      isBackendLive = true;
      return res;
    } catch (err) {
      if (err.status === 400 || err.status === 409) throw new Error(err.message);
      isBackendLive = false;
      const idx = localBrands.findIndex(b => b.brandId === Number(brandId));
      if (idx !== -1) {
        const supplier = (localSuppliers || []).find(s => Number(s.id) === Number(data.supplierId));
        localBrands[idx] = {
          ...localBrands[idx],
          brandName: data.brandName ? data.brandName.trim() : localBrands[idx].brandName,
          supplierId: data.supplierId ? Number(data.supplierId) : localBrands[idx].supplierId,
          supplierName: supplier ? supplier.name : (data.supplierName || localBrands[idx].supplierName),
          country: data.country ? data.country.trim() : localBrands[idx].country,
          description: data.description !== undefined ? data.description.trim() : localBrands[idx].description
        };
        setLocalData(MOCK_BRANDS_KEY, localBrands);
        return localBrands[idx];
      }
      throw new Error('Không tìm thấy thương hiệu để cập nhật');
    }
  },

  deleteBrand: async (brandId) => {
    try {
      const res = await api.delete(`/brands/${brandId}`);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      localBrands = localBrands.filter(b => b.brandId !== Number(brandId));
      setLocalData(MOCK_BRANDS_KEY, localBrands);
      return { success: true };
    }
  },

  // --- BRANCHES ---
  getBranches: async () => {
    try {
      const res = await api.get('/branches?size=100');
      isBackendLive = true;
      return { branches: res.content, total: res.totalElements, isLive: true };
    } catch (err) {
      isBackendLive = false;
      return { branches: localBranches, total: localBranches.length, isLive: false };
    }
  },

  updateBranch: async (id, data) => {
    const numId = Number(id);
    const cleanName = (data.branchName || '').trim();
    const cleanPhone = (data.phoneNumber || '').trim();
    const cleanEmail = (data.email || '').trim().toLowerCase();
    const cleanAddr = (data.address || '').trim();

    if (cleanName && (localBranches || []).some(b => Number(b.branchId) !== numId && (b.branchName || '').trim().toLowerCase() === cleanName.toLowerCase())) {
      throw new Error(`Tên điểm kho "${cleanName}" đã tồn tại trên hệ thống!`);
    }
    if (cleanPhone && (localBranches || []).some(b => Number(b.branchId) !== numId && (b.phoneNumber || '').trim() === cleanPhone)) {
      throw new Error(`Số điện thoại "${cleanPhone}" đã được sử dụng bởi điểm kho khác!`);
    }
    if (cleanEmail && (localBranches || []).some(b => Number(b.branchId) !== numId && (b.email || '').trim().toLowerCase() === cleanEmail)) {
      throw new Error(`Email "${cleanEmail}" đã được sử dụng bởi điểm kho khác!`);
    }
    if (cleanAddr && (localBranches || []).some(b => Number(b.branchId) !== numId && (b.address || '').trim().toLowerCase() === cleanAddr.toLowerCase())) {
      throw new Error(`Địa chỉ "${cleanAddr}" đã bị trùng với một điểm kho khác trên hệ thống!`);
    }

    try {
      const res = await api.put(`/branches/${id}`, data);
      isBackendLive = true;
      return res;
    } catch (err) {
      if (err.status && err.status >= 400 && err.status < 500) throw new Error(err.message);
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
    const cleanName = (data.branchName || '').trim();
    const cleanPhone = (data.phoneNumber || '').trim();
    const cleanEmail = (data.email || '').trim().toLowerCase();
    const cleanAddr = (data.address || '').trim();

    if ((localBranches || []).some(b => (b.branchName || '').trim().toLowerCase() === cleanName.toLowerCase())) {
      throw new Error(`Tên điểm kho "${cleanName}" đã tồn tại trên hệ thống!`);
    }
    if (cleanPhone && (localBranches || []).some(b => (b.phoneNumber || '').trim() === cleanPhone)) {
      throw new Error(`Số điện thoại "${cleanPhone}" đã được sử dụng bởi điểm kho khác!`);
    }
    if (cleanEmail && (localBranches || []).some(b => (b.email || '').trim().toLowerCase() === cleanEmail)) {
      throw new Error(`Email "${cleanEmail}" đã được sử dụng bởi điểm kho khác!`);
    }
    if (cleanAddr && (localBranches || []).some(b => (b.address || '').trim().toLowerCase() === cleanAddr.toLowerCase())) {
      throw new Error(`Địa chỉ "${cleanAddr}" đã bị trùng với một điểm kho khác trên hệ thống!`);
    }

    try {
      const res = await api.post('/branches', data);
      isBackendLive = true;
      return res;
    } catch (err) {
      if (err.status && err.status >= 400 && err.status < 500) throw new Error(err.message);
      isBackendLive = false;
      const maxId = localBranches.reduce((max, b) => Math.max(max, Number(b.branchId) || 0), 0);
      const newB = {
        branchId: maxId + 1,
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
    const syncStaffCodes = (userList) => {
      const list = Array.isArray(userList) ? [...userList] : [];
      const getPrefix = (r) => {
        const up = (r || 'STAFF').toUpperCase();
        if (up === 'ADMIN') return 'ADMIN';
        if (up === 'MANAGER') return 'MGR';
        return 'STAFF';
      };

      const used = new Set();
      list.forEach((u) => {
        const prefix = getPrefix(u.role);
        if (prefix === 'ADMIN') {
          u.staffCode = 'NV-ADMIN-00';
          used.add('NV-ADMIN-00');
          u.branchId = null;
          u.branchName = null;
          u.phoneNumber = null;
          u.email = null;
        } else if (u.staffCode && new RegExp(`^NV-${prefix}-\\d+$`, 'i').test(u.staffCode.trim())) {
          const code = u.staffCode.trim().toUpperCase();
          if (!used.has(code)) {
            u.staffCode = code;
            used.add(code);
          } else {
            u.staffCode = '';
          }
        } else {
          u.staffCode = '';
        }
      });

      list.forEach((u) => {
        const isAct = u.role === 'ADMIN' ? true : (u.active !== false && u.isActive !== false);
        u.active = isAct;
        u.isActive = isAct;
        if (!u.staffCode) {
          const prefix = getPrefix(u.role);
          let seq = 1;
          while (true) {
            const candidate = `NV-${prefix}-${String(seq).padStart(2, '0')}`;
            if (!used.has(candidate)) {
              u.staffCode = candidate;
              used.add(candidate);
              break;
            }
            seq++;
          }
        }
      });

      return list;
    };

    try {
      const res = await api.get('/admin/users?size=100');
      isBackendLive = true;
      const synced = syncStaffCodes(res.content || []);
      localUsers = synced;
      setLocalData(MOCK_USERS_KEY, localUsers);
      return { users: synced, total: res.totalElements, isLive: true };
    } catch (err) {
      isBackendLive = false;
      localUsers = syncStaffCodes(localUsers);
      setLocalData(MOCK_USERS_KEY, localUsers);
      return { users: localUsers, total: localUsers.length, isLive: false };
    }
  },

  createUser: async (userData) => {
    if (userData.role === 'ADMIN') {
      throw new Error("Hệ thống chỉ duy trì 1 tài khoản ADMIN duy nhất, chỉ được tạo STAFF hoặc MANAGER!");
    }
    const rolePrefix = (userData.role || 'STAFF').toUpperCase() === 'MANAGER' ? 'MGR' : 'STAFF';
    const nextRoleCode = () => {
      const pattern = new RegExp(`^NV-${rolePrefix}-(\\d+)$`, 'i');
      let maxSeq = 0;
      (localUsers || []).forEach(u => {
        const m = (u.staffCode || '').trim().match(pattern);
        if (m) {
          const n = parseInt(m[1], 10);
          if (n > maxSeq) maxSeq = n;
        }
      });
      return `NV-${rolePrefix}-${String(maxSeq + 1).padStart(2, '0')}`;
    };
    const syncedCode = (userData.staffCode && new RegExp(`^NV-${rolePrefix}-\\d+$`, 'i').test(userData.staffCode.trim()))
      ? userData.staffCode.trim().toUpperCase()
      : nextRoleCode();
    const payload = { ...userData, staffCode: syncedCode };

    try {
      const res = await api.post('/admin/users', payload);
      isBackendLive = true;
      return res;
    } catch (err) {
      if (err.status && err.status >= 400 && err.status < 500) {
        throw new Error(err.message);
      }
      isBackendLive = false;
      // Check duplicate username / staffCode / CCCD / phone / email
      if (localUsers.some(u => u.username.toLowerCase() === payload.username.trim().toLowerCase())) {
        throw new Error(`Tên đăng nhập '${payload.username}' đã tồn tại trên hệ thống`);
      }
      if (payload.staffCode && localUsers.some(u => u.staffCode && u.staffCode.trim().toUpperCase() === payload.staffCode.trim().toUpperCase())) {
        throw new Error(`Mã nhân viên '${payload.staffCode}' đã được đăng ký bởi nhân sự khác`);
      }
      if (payload.citizenId && localUsers.some(u => u.citizenId && u.citizenId.trim() === payload.citizenId.trim())) {
        throw new Error(`Số CCCD '${payload.citizenId}' đã được đăng ký bởi nhân sự khác`);
      }
      if (payload.phoneNumber && localUsers.some(u => u.phoneNumber && u.phoneNumber.trim() === payload.phoneNumber.trim())) {
        throw new Error(`Số điện thoại '${payload.phoneNumber}' đã được đăng ký bởi nhân sự khác`);
      }
      if (payload.email && localUsers.some(u => u.email && u.email.trim().toLowerCase() === payload.email.trim().toLowerCase())) {
        throw new Error(`Email '${payload.email}' đã được đăng ký bởi nhân sự khác`);
      }

      const branch = localBranches.find(b => b.branchId === Number(payload.branchId));
      const newUser = {
        userId: Date.now(),
        username: payload.username.trim(),
        password: payload.password || "123456",
        staffCode: syncedCode,
        fullName: payload.fullName.trim(),
        citizenId: payload.citizenId ? payload.citizenId.trim() : "",
        phoneNumber: payload.phoneNumber ? payload.phoneNumber.trim() : "",
        email: payload.email ? payload.email.trim() : "",
        position: payload.position ? payload.position.trim() : "Nhân viên kiểm kho",
        role: payload.role || "STAFF",
        branchId: payload.branchId ? Number(payload.branchId) : 1,
        branchName: branch ? branch.branchName : "Kho Tổng Hà Nội",
        active: true
      };

      localUsers.unshift(newUser);
      setLocalData(MOCK_USERS_KEY, localUsers);
      return newUser;
    }
  },

  deleteUser: async (userId, currentUsername) => {
    return await warehouseService.toggleUserStatus(userId, undefined, currentUsername);
  },

  toggleUserStatus: async (userId, nextActiveState, currentUsername) => {
    const targetLocal = localUsers.find(u => Number(u.userId) === Number(userId));
    if (targetLocal) {
      if (targetLocal.role === 'ADMIN') {
        throw new Error("Tài khoản Quản trị viên (ADMIN) là cố định duy nhất, không được phép khóa hoặc xóa!");
      }
      if (currentUsername && targetLocal.username.toLowerCase() === currentUsername.toLowerCase()) {
        throw new Error("Bạn không thể tự khóa hoặc xóa tài khoản của chính mình!");
      }
    }

    try {
      const query = nextActiveState !== undefined ? `?active=${nextActiveState}` : '';
      const res = await api.patch(`/admin/users/${userId}/status${query}`);
      isBackendLive = true;
      if (targetLocal) {
        const act = res?.isActive !== undefined ? res.isActive : (nextActiveState !== undefined ? nextActiveState : !targetLocal.active);
        targetLocal.active = act;
        targetLocal.isActive = act;
        setLocalData(MOCK_USERS_KEY, localUsers);
      }
      return res;
    } catch (err) {
      if (err.status === 400 || err.status === 403) throw new Error(err.message);
      isBackendLive = false;
      const idx = localUsers.findIndex(u => Number(u.userId) === Number(userId));
      if (idx !== -1) {
        if (localUsers[idx].role === 'ADMIN') {
          throw new Error("Tài khoản Quản trị viên (ADMIN) là cố định duy nhất, không được phép khóa hoặc xóa!");
        }
        if (currentUsername && localUsers[idx].username.toLowerCase() === currentUsername.toLowerCase()) {
          throw new Error("Bạn không thể tự khóa hoặc xóa tài khoản của chính mình!");
        }
        const curAct = localUsers[idx].active !== false && localUsers[idx].isActive !== false;
        const nextAct = nextActiveState !== undefined ? Boolean(nextActiveState) : !curAct;
        localUsers[idx].active = nextAct;
        localUsers[idx].isActive = nextAct;
        setLocalData(MOCK_USERS_KEY, localUsers);
        return localUsers[idx];
      }
      throw new Error("Không tìm thấy nhân sự");
    }
  },

  changeUserRole: async (userId, newRole) => {
    if (newRole === 'ADMIN') {
      throw new Error("Hệ thống chỉ duy trì 1 tài khoản ADMIN duy nhất, không thể gán quyền ADMIN!");
    }
    try {
      const res = await api.patch(`/admin/users/${userId}/role?role=${newRole}`);
      isBackendLive = true;
      return res;
    } catch (err) {
      isBackendLive = false;
      const u = localUsers.find(user => user.userId === Number(userId));
      if (u) {
        if (u.role === 'ADMIN') {
          throw new Error("Không thể thay đổi quyền hạn của tài khoản Quản trị viên ADMIN!");
        }
        u.role = newRole;
        const prefix = newRole === 'MANAGER' ? 'MGR' : 'STAFF';
        if (!u.staffCode || !new RegExp(`^NV-${prefix}-\\d+$`, 'i').test(u.staffCode.trim())) {
          const pattern = new RegExp(`^NV-${prefix}-(\\d+)$`, 'i');
          let maxSeq = 0;
          localUsers.forEach(item => {
            if (item.userId === Number(userId)) return;
            const m = (item.staffCode || '').trim().match(pattern);
            if (m) {
              const n = parseInt(m[1], 10);
              if (n > maxSeq) maxSeq = n;
            }
          });
          u.staffCode = `NV-${prefix}-${String(maxSeq + 1).padStart(2, '0')}`;
        }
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
      const idx = localUsers.findIndex(u => String(u.userId) === String(userId));
      if (idx !== -1 && res) {
        localUsers[idx] = { ...localUsers[idx], ...res };
        setLocalData(MOCK_USERS_KEY, localUsers);
      }
      return res;
    } catch (err) {
      // Nếu lỗi 4xx từ Backend (trùng dữ liệu, dữ liệu không hợp lệ, cấm quyền) -> CHẶN NGAY, không fallback
      if (err.status && err.status >= 400 && err.status < 500) {
        throw new Error(err.message);
      }
      // Nếu lỗi 5xx / mạng (Backend chưa chạy hoặc proxy 500) -> fallback local kèm kiểm tra trùng đầy đủ
      isBackendLive = false;
      const idx = localUsers.findIndex(u => String(u.userId) === String(userId));
      if (idx !== -1) {
        if (userData.role === 'ADMIN' && localUsers[idx].role !== 'ADMIN') {
          throw new Error("Không thể gán quyền ADMIN! Chỉ có thể gán STAFF hoặc MANAGER.");
        }
        const cleanStaffCode = (userData.staffCode || '').trim().toUpperCase();
        const cleanCccd = (userData.citizenId || '').trim();
        const cleanPhone = (userData.phoneNumber || '').trim();
        const cleanEmail = (userData.email || '').trim().toLowerCase();

        if (cleanStaffCode && localUsers.some(u => String(u.userId) !== String(userId) && (u.staffCode || '').trim().toUpperCase() === cleanStaffCode)) {
          throw new Error(`Mã nhân viên '${cleanStaffCode}' đã được sử dụng bởi nhân sự khác`);
        }
        if (cleanCccd && localUsers.some(u => String(u.userId) !== String(userId) && (u.citizenId || '').trim() === cleanCccd)) {
          throw new Error(`Số CCCD '${cleanCccd}' đã được sử dụng bởi nhân sự khác`);
        }
        if (cleanPhone && localUsers.some(u => String(u.userId) !== String(userId) && (u.phoneNumber || '').trim() === cleanPhone)) {
          throw new Error(`Số điện thoại '${cleanPhone}' đã được sử dụng bởi nhân sự khác`);
        }
        if (cleanEmail && localUsers.some(u => String(u.userId) !== String(userId) && (u.email || '').trim().toLowerCase() === cleanEmail)) {
          throw new Error(`Email '${cleanEmail}' đã được sử dụng bởi nhân sự khác`);
        }

        const branch = localBranches.find(b => b.branchId === Number(userData.branchId));
        const isTargetAdmin = localUsers[idx].role === 'ADMIN';
        if (isTargetAdmin && (userData.active === false || userData.isActive === false)) {
          throw new Error("Không được phép khóa tài khoản Quản trị viên (ADMIN)!");
        }
        const nextActive = isTargetAdmin
          ? true
          : (userData.active !== undefined ? Boolean(userData.active) : (userData.isActive !== undefined ? Boolean(userData.isActive) : (localUsers[idx].active !== false)));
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
          branchName: branch ? branch.branchName : localUsers[idx].branchName,
          active: nextActive,
          isActive: nextActive,
          ...(userData.password ? { password: userData.password } : {})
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
      const idx = localUsers.findIndex(u => (u.username || '').toLowerCase() === (res.username || currentUsername || '').toLowerCase());
      if (idx !== -1) {
        localUsers[idx] = { ...localUsers[idx], ...updated };
        setLocalData(MOCK_USERS_KEY, localUsers);
      }
      setCurrentUserToStorage(updated);
      return updated;
    } catch (err) {
      if (err.status && err.status >= 400 && err.status < 500) {
        throw new Error(err.message);
      }
      isBackendLive = false;
      const uname = currentUsername || "";
      const idx = localUsers.findIndex(u => u.username.toLowerCase() === uname.toLowerCase());
      if (idx !== -1) {
        const curId = localUsers[idx].userId;
        const cleanCccd = (profileData.citizenId || '').trim();
        const cleanPhone = (profileData.phoneNumber || '').trim();
        const cleanEmail = (profileData.email || '').trim().toLowerCase();

        if (cleanCccd && localUsers.some(u => String(u.userId) !== String(curId) && (u.citizenId || '').trim() === cleanCccd)) {
          throw new Error(`Số CCCD '${cleanCccd}' đã được sử dụng bởi nhân sự khác`);
        }
        if (cleanPhone && localUsers.some(u => String(u.userId) !== String(curId) && (u.phoneNumber || '').trim() === cleanPhone)) {
          throw new Error(`Số điện thoại '${cleanPhone}' đã được sử dụng bởi nhân sự khác`);
        }
        if (cleanEmail && localUsers.some(u => String(u.userId) !== String(curId) && (u.email || '').trim().toLowerCase() === cleanEmail)) {
          throw new Error(`Email '${cleanEmail}' đã được sử dụng bởi nhân sự khác`);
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
  },

  // --- FINANCIAL REPORTS (Lưu bản ghi vào bảng financial_reports trên CSDL / DBeaver) ---
  saveFinancialReport: async (reportPayload) => {
    try {
      const res = await api.post('/reports', reportPayload);
      isBackendLive = true;
      return res;
    } catch (err) {
      return null;
    }
  },

  getFinancialReports: async () => {
    try {
      const res = await api.get('/reports');
      isBackendLive = true;
      return Array.isArray(res) ? res : [];
    } catch (err) {
      return [];
    }
  }
};
