import React, { useState, useEffect } from 'react';
import {
  PackageCheck,
  Search,
  Plus,
  Filter,
  AlertTriangle,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Tag,
  Package,
  ArrowUpDown,
  DollarSign,
  Layers,
  ShieldCheck,
  Eye
} from 'lucide-react';
import { warehouseService } from '../services/warehouseService';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import CustomSelect from '../components/CustomSelect';
import { ButterflyLogo } from '../components/ButterflyLogo';

export default function ProductsView({ initialCategoryId = '', initialFilterStock = 'all', onClearCategory, onClearFilterStock }) {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brandsList, setBrandsList] = useState([]);
  const [suppliersList, setSuppliersList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [keyword, setKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategoryId ? String(initialCategoryId) : '');
  const [filterStock, setFilterStock] = useState(initialFilterStock || 'all'); // all, low
  const [filterBrand, setFilterBrand] = useState('all'); // all, La Roche-Posay, M.A.C, etc.
  const [filterStatus, setFilterStatus] = useState('all'); // all, ACTIVE, INACTIVE
  const [priceRange, setPriceRange] = useState('all'); // all, under200, 200to500, 500to1000, above1000
  const [sortBy, setSortBy] = useState('name_asc'); // name_asc, name_desc, price_asc, price_desc, stock_desc, stock_asc

  useEffect(() => {
    if (initialCategoryId) {
      setSelectedCategory(String(initialCategoryId));
    }
  }, [initialCategoryId]);

  useEffect(() => {
    if (initialFilterStock) {
      setFilterStock(initialFilterStock);
    }
  }, [initialFilterStock]);

  // Modal State (Create & Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    sku: '',
    productName: '',
    supplierId: '',
    brand: '',
    parentCategoryId: '',
    categoryId: '',
    unit: 'Chai',
    minStock: 15,
    stockQuantity: 0,
    status: 'ACTIVE'
  });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [duplicateNotice, setDuplicateNotice] = useState('');

  // Delete Confirm Modal State
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Check RBAC: Only ADMIN and MANAGER can Add, Edit, Delete
  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  useEffect(() => {
    loadCategories();
    loadSuppliers();
    loadBrands();
    loadProducts();
  }, []);

  const loadSuppliers = async () => {
    try {
      const res = await warehouseService.getSuppliers();
      setSuppliersList(res.suppliers || []);
    } catch (e) {
      console.error(e);
    }
  };

  const loadBrands = async () => {
    try {
      const res = await warehouseService.getBrands();
      setBrandsList(res.brands || []);
    } catch (e) {
      console.error(e);
    }
  };

  const loadCategories = async () => {
    try {
      const res = await warehouseService.getCategories();
      setCategories(res.categories || []);
    } catch (e) {
      console.error(e);
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await warehouseService.getProducts();
      setProducts(res.products || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const generateSKU = (catId, brandName, ver = 1) => {
    const cat = categories.find(c => c.categoryId === Number(catId));
    const catCode = cat?.categoryCode ? cat.categoryCode.replace('DM-', '').trim() : 'SP';
    const brandCode = (brandName || 'BRAND').trim().replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    return `SKU-${catCode}-${brandCode}-V${ver}`;
  };

  const findDuplicateProduct = (name, excludeId = null) => {
    if (!name || !name.trim()) return null;
    const target = name.trim().toLowerCase();
    return products.find(p => p.productId !== excludeId && (p.productName || '').trim().toLowerCase() === target) || null;
  };

  const checkDuplicateName = (name, excludeId = null) => {
    return Boolean(findDuplicateProduct(name, excludeId));
  };

  const isProductInCategory = (p, targetCatId) => {
    if (!targetCatId) return true;
    const idNum = Number(targetCatId);
    if (Number(p.categoryId) === idNum || Number(p.parentCategoryId) === idNum) {
      return true;
    }
    const subCatIds = categories
      .filter(sc => sc.parentId != null && Number(sc.parentId) === idNum)
      .map(sc => Number(sc.categoryId));
    if (subCatIds.includes(Number(p.categoryId))) {
      return true;
    }
    const targetCat = categories.find(c => Number(c.categoryId) === idNum);
    if (targetCat) {
      const tName = (targetCat.categoryName || '').trim().toLowerCase();
      if (
        (p.categoryName || '').trim().toLowerCase() === tName ||
        (p.parentCategoryName || '').trim().toLowerCase() === tName
      ) {
        return true;
      }
    }
    return false;
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    const activeSuppliers = suppliersList.filter(s => s.isActive !== false);
    const firstSupplier = activeSuppliers[0] || suppliersList[0] || null;
    const defaultSupplierId = firstSupplier ? firstSupplier.id : '';
    const supplierBrands = defaultSupplierId
      ? brandsList.filter(b => Number(b.supplierId) === Number(defaultSupplierId))
      : brandsList;
    const defaultBrand = supplierBrands[0]?.brandName || '';

    const parentCats = categories.filter(c => !c.parentId);
    let chosenParent = parentCats[0] || categories[0] || null;
    let chosenSub = null;

    // Nếu đang lọc theo một phân loại ngành hàng hoặc danh mục con, tự động chọn sẵn phân loại đó khi thêm sản phẩm mới
    if (selectedCategory) {
      const activeCat = categories.find(c => Number(c.categoryId) === Number(selectedCategory));
      if (activeCat) {
        if (activeCat.parentId) {
          chosenParent = categories.find(c => Number(c.categoryId) === Number(activeCat.parentId)) || chosenParent;
          chosenSub = activeCat;
        } else {
          chosenParent = activeCat;
        }
      }
    }

    if (!chosenSub && chosenParent) {
      const subCats = categories.filter(c => Number(c.parentId) === Number(chosenParent.categoryId));
      chosenSub = subCats.length > 0 ? subCats[0] : chosenParent;
    }

    const autoSku = generateSKU(chosenSub?.categoryId || 1, defaultBrand, products.length + 1);

    setFormData({
      sku: autoSku,
      productName: '',
      supplierId: defaultSupplierId,
      brand: defaultBrand,
      parentCategoryId: chosenParent?.categoryId || '',
      categoryId: chosenSub?.categoryId || '',
      unit: 'Chai',
      minStock: 15,
      stockQuantity: 0,
      status: 'ACTIVE'
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingProduct(p);
    const matchedBrand = brandsList.find(b => (b.brandName || '').toLowerCase() === (p.brand || '').toLowerCase());
    const resolvedSupplierId = p.supplierId || matchedBrand?.supplierId || suppliersList[0]?.id || '';

    const matchedCat = categories.find(c => Number(c.categoryId) === Number(p.categoryId));
    const resolvedParentCatId = matchedCat?.parentId || p.parentCategoryId || matchedCat?.categoryId || '';

    setFormData({
      sku: p.sku,
      productName: p.productName,
      supplierId: resolvedSupplierId,
      brand: p.brand || '',
      parentCategoryId: resolvedParentCatId,
      categoryId: p.categoryId,
      unit: p.unit || 'Chai',
      minStock: p.minStock || 15,
      stockQuantity: p.stockQuantity || 0,
      status: p.status || 'ACTIVE'
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');

    if (!formData.supplierId) {
      setErrorMsg('Vui lòng chọn Nhà cung cấp!');
      setSaving(false);
      return;
    }
    if (!formData.brand) {
      setErrorMsg('Vui lòng chọn Nhãn hiệu thuộc nhà cung cấp đã chọn!');
      setSaving(false);
      return;
    }
    if (!formData.parentCategoryId || !formData.categoryId) {
      setErrorMsg('Vui lòng chọn đầy đủ Phân loại ngành hàng và Danh mục sản phẩm!');
      setSaving(false);
      return;
    }
    if (!formData.productName || !formData.productName.trim()) {
      setErrorMsg('Vui lòng nhập Tên mỹ phẩm!');
      setSaving(false);
      return;
    }

    const dupProd = findDuplicateProduct(formData.productName, editingProduct?.productId);

    try {
      const selectedSup = suppliersList.find(s => Number(s.id) === Number(formData.supplierId));
      const selectedCat = categories.find(c => Number(c.categoryId) === Number(formData.categoryId));
      const selectedParentCat = categories.find(c => Number(c.categoryId) === Number(formData.parentCategoryId));
      const payload = {
        ...formData,
        supplierId: Number(formData.supplierId),
        supplierName: selectedSup ? selectedSup.name : '',
        parentCategoryId: Number(formData.parentCategoryId),
        parentCategoryName: selectedParentCat ? selectedParentCat.categoryName : '',
        categoryId: Number(formData.categoryId),
        categoryName: selectedCat ? selectedCat.categoryName : '',
        status: formData.status || 'ACTIVE',
        stockQuantity: editingProduct ? (Number(formData.stockQuantity) || 0) : 0
      };
      if (editingProduct) {
        await warehouseService.updateProduct(editingProduct.productId, payload);
      } else {
        await warehouseService.createProduct(payload);
      }
      setIsModalOpen(false);
      if (dupProd) {
        setDuplicateNotice(
          `Thông báo: Sản phẩm "${formData.productName.trim()}" trùng tên với mặt hàng đã có (${dupProd.sku}). Hệ thống vẫn ghi nhận với mã SKU riêng: ${formData.sku}.`
        );
        setTimeout(() => setDuplicateNotice(''), 8000);
      }
      await Promise.all([loadCategories(), loadProducts()]);
    } catch (err) {
      setErrorMsg(err.message || 'Có lỗi xảy ra khi lưu sản phẩm');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!productToDelete) return;
    setDeleting(true);
    try {
      await warehouseService.deleteProduct(productToDelete.productId);
      setProductToDelete(null);
      await loadProducts();
    } catch (err) {
      alert(err.message || 'Không thể xóa sản phẩm');
    } finally {
      setDeleting(false);
    }
  };

  const formatVND = (num) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num || 0);
  };

  // Chuyển đổi trạng thái nhanh giữa Đang bán <-> Ngừng bán
  const handleToggleStatus = async (product) => {
    if (!canManage) return;
    const newStatus = product.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const actionText = newStatus === 'ACTIVE' ? 'mở bán lại' : 'chuyển sang ngừng bán';
    try {
      await warehouseService.updateProduct(product.productId, {
        ...product,
        status: newStatus
      });
      await loadProducts();
    } catch (err) {
      alert(`Không thể ${actionText} sản phẩm: ${err.message}`);
    }
  };

  // Filter & Sort Logic
  const filteredProducts = products
    .filter((p) => {
      // 1. Keyword search (Chỉ tìm chính xác theo Tên mỹ phẩm hoặc Mã SKU, không lấy nhầm tên danh mục)
      const kw = keyword.toLowerCase().trim();
      let matchKeyword = true;
      if (kw) {
        matchKeyword =
          p.productName?.toLowerCase().includes(kw) ||
          p.sku?.toLowerCase().includes(kw);
      }

      // 2. Category filter (hỗ trợ cả ngành hàng cha và danh mục sản phẩm con)
      const matchCategory = isProductInCategory(p, selectedCategory);

      // 3. Stock filter: Chỉ tính hàng sắp hết cho các sản phẩm đang kinh doanh (ACTIVE).
      const matchStock =
        filterStock === 'all' ||
        (filterStock === 'low' && p.status === 'ACTIVE' && p.stockQuantity <= (p.minStock || 10));

      // 4. Brand filter (Lọc theo Thương hiệu)
      const matchBrand = filterBrand === 'all' || p.brand === filterBrand;

      // 5. Price range filter (theo giá vốn nhập hoặc giá bán)
      let matchPrice = true;
      const price = Number(p.importPrice || p.sellingPrice) || 0;
      if (priceRange === 'under200') {
        matchPrice = price < 200000;
      } else if (priceRange === '200to500') {
        matchPrice = price >= 200000 && price <= 500000;
      } else if (priceRange === '500to1000') {
        matchPrice = price > 500000 && price <= 1000000;
      } else if (priceRange === 'above1000') {
        matchPrice = price > 1000000;
      }

      // 6. Status filter (Đang bán / Ngừng bán - Ẩn)
      const isProdInactive = p.status === 'INACTIVE' || p.status === 'DISCONTINUED';
      let matchStatus = true;
      if (filterStatus === 'ACTIVE') {
        matchStatus = !isProdInactive;
      } else if (filterStatus === 'INACTIVE') {
        matchStatus = isProdInactive;
      }

      return matchKeyword && matchCategory && matchStock && matchBrand && matchPrice && matchStatus;
    })
    .sort((a, b) => {
      // 5. Sort options
      if (sortBy === 'name_asc') {
        return (a.productName || '').localeCompare(b.productName || '', 'vi');
      }
      if (sortBy === 'name_desc') {
        return (b.productName || '').localeCompare(a.productName || '', 'vi');
      }
      if (sortBy === 'price_asc') {
        return (a.sellingPrice || 0) - (b.sellingPrice || 0);
      }
      if (sortBy === 'price_desc') {
        return (b.sellingPrice || 0) - (a.sellingPrice || 0);
      }
      if (sortBy === 'stock_desc') {
        return (b.stockQuantity || 0) - (a.stockQuantity || 0);
      }
      if (sortBy === 'stock_asc') {
        return (a.stockQuantity || 0) - (b.stockQuantity || 0);
      }
      return 0;
    });

  // Stock & Status summary
  const totalStockQuantity = filteredProducts.reduce((sum, p) => sum + (p.stockQuantity || 0), 0);
  const lowStockCount = filteredProducts.filter((p) => p.status === 'ACTIVE' && p.stockQuantity <= (p.minStock || 10)).length;
  const countActive = products.filter(p => p.status === 'ACTIVE').length;
  const countInactive = products.filter(p => p.status === 'INACTIVE' || p.status === 'DISCONTINUED').length;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Header & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#036666] tracking-tight flex items-center gap-2">
            <ButterflyLogo className="w-6 h-6 text-[#248277]" />
            <span>Sản Phẩm</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Quản lý thông tin mỹ phẩm, thương hiệu, phân loại ngành hàng và lưu trữ kho
          </p>
        </div>

        {canManage ? (
          <button
            onClick={openCreateModal}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white rounded-xl text-xs font-bold shadow-md shadow-[#248277]/20 transition-all active:scale-95 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm sản phẩm</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-forest-50 text-forest-800 rounded-xl text-xs font-medium border border-forest-200">
            <Eye className="w-4 h-4 text-forest-700" />
            <span>Chế độ Tra cứu & Điều phối Bán hàng</span>
          </div>
        )}
      </div>

      {duplicateNotice && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-semibold flex items-center justify-between gap-3 shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{duplicateNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setDuplicateNotice('')}
            className="text-amber-700 hover:text-amber-950 font-bold text-xs px-2 py-0.5 rounded hover:bg-amber-100 cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-3 rounded-xl border border-forest-100/80 shadow-sm flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-forest-50 text-forest-800 flex items-center justify-center font-bold">
            💄
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase">Sản phẩm hiển thị</div>
            <div className="text-base font-black text-slate-800">{filteredProducts.length} mặt hàng</div>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Package className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase">Tổng tồn kho</div>
            <div className="text-base font-black text-emerald-700">{totalStockQuantity.toLocaleString('vi-VN')} ĐVT</div>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-amber-500 uppercase">Cảnh báo sắp hết</div>
            <div className="text-base font-black text-amber-700">{lowStockCount} sản phẩm</div>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <DollarSign className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-indigo-500 uppercase">Khoảng giá lọc</div>
            <div className="text-xs font-bold text-indigo-700 truncate">
              {priceRange === 'all' && 'Tất cả giá'}
              {priceRange === 'under200' && '< 200.000 đ'}
              {priceRange === '200to500' && '200k - 500k'}
              {priceRange === '500to1000' && '500k - 1 triệu'}
              {priceRange === 'above1000' && '> 1 triệu đ'}
            </div>
          </div>
        </div>
      </div>

      {/* Alert Filter Banner: Đang lọc các sản phẩm sắp hết hàng */}
      {filterStock === 'low' && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between gap-3 text-xs text-amber-900 shadow-2xs">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Đang lọc: <strong>Sản phẩm sắp hết hàng ({lowStockCount})</strong>
            </span>
          </div>
          <button
            onClick={() => {
              setFilterStock('all');
              if (onClearFilterStock) onClearFilterStock();
            }}
            className="px-2.5 py-1 bg-white hover:bg-amber-100 text-amber-800 font-semibold rounded-lg border border-amber-200 transition-colors cursor-pointer shrink-0"
          >
            ✕ Bỏ lọc
          </button>
        </div>
      )}



      {/* Thanh Chọn Nhanh Danh Mục Sản Phẩm (Bấm vào từng danh mục để xem sản phẩm riêng) */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-sm space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-forest-950">
            <Layers className="w-4 h-4 text-forest-700" />
            <span>Phân loại ngành hàng:</span>
            {selectedCategory && (
              <span className="text-[11px] font-semibold text-forest-900 bg-forest-50 px-2 py-0.5 rounded-full border border-forest-200">
                Đang lọc: {categories.find(c => String(c.categoryId) === String(selectedCategory))?.categoryName}
              </span>
            )}
          </div>
          {selectedCategory && (
            <button
              onClick={() => {
                setSelectedCategory('');
                if (onClearCategory) onClearCategory();
              }}
              className="text-[11px] text-forest-700 hover:text-forest-950 font-bold underline cursor-pointer"
            >
              ✕ Bỏ lọc danh mục
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          <button
            onClick={() => {
              setSelectedCategory('');
              if (onClearCategory) onClearCategory();
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              !selectedCategory
                ? 'bg-gradient-to-r from-[#248277] to-[#358F80] text-white shadow-md shadow-[#248277]/25'
                : 'bg-white text-slate-700 hover:bg-[#EBF9F1] hover:text-[#036666] border border-[#BDEFD4]'
            }`}
          >
            <span>Tất cả sản phẩm</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
              !selectedCategory ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
            }`}>
              {products.length}
            </span>
          </button>

          {categories.filter(c => !c.parentId).map((c) => {
            const count = products.filter(p => isProductInCategory(p, c.categoryId)).length;
            const selectedCatObj = categories.find(cat => String(cat.categoryId) === String(selectedCategory));
            const isSelected =
              String(selectedCategory) === String(c.categoryId) ||
              (selectedCatObj && String(selectedCatObj.parentId) === String(c.categoryId));
            return (
              <button
                key={c.categoryId}
                onClick={() => {
                  const nextVal = String(selectedCategory) === String(c.categoryId) ? '' : String(c.categoryId);
                  setSelectedCategory(nextVal);
                  if (!nextVal && onClearCategory) onClearCategory();
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#248277] to-[#358F80] text-white shadow-md shadow-[#248277]/25 ring-2 ring-[#78C6A3]'
                    : 'bg-white text-slate-700 hover:bg-[#EBF9F1] hover:text-[#036666] hover:border-[#78C6A3] border border-[#BDEFD4]'
                }`}
              >
                <span>{c.categoryName}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Hàng 2: Danh mục sản phẩm con (Subcategories) thuộc ngành hàng đang chọn */}
        {(() => {
          if (!selectedCategory) return null;
          const activeCat = categories.find(c => String(c.categoryId) === String(selectedCategory));
          if (!activeCat) return null;
          const parentId = activeCat.parentId ? activeCat.parentId : activeCat.categoryId;
          const parentCat = categories.find(c => Number(c.categoryId) === Number(parentId));
          const subCats = categories.filter(c => Number(c.parentId) === Number(parentId));
          if (subCats.length === 0) return null;

          return (
            <div className="pt-2 border-t border-slate-100 flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-thin">
              <span className="text-[11px] font-bold text-slate-500 shrink-0">
                Nhóm danh mục con ({parentCat?.categoryName?.split('(')[0]?.trim()}):
              </span>
              <button
                type="button"
                onClick={() => setSelectedCategory(String(parentId))}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all shrink-0 flex items-center gap-1 cursor-pointer ${
                  String(selectedCategory) === String(parentId)
                    ? 'bg-[#036666] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-[#EBF9F1] hover:text-[#036666]'
                }`}
              >
                <span>Tất cả</span>
                <span className="text-[10px] opacity-80 font-mono">
                  ({products.filter(p => isProductInCategory(p, parentId)).length})
                </span>
              </button>
              {subCats.map((sc) => {
                const subCount = products.filter(p => isProductInCategory(p, sc.categoryId)).length;
                const isSubSelected = String(selectedCategory) === String(sc.categoryId);
                return (
                  <button
                    key={sc.categoryId}
                    type="button"
                    onClick={() => setSelectedCategory(isSubSelected ? String(parentId) : String(sc.categoryId))}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all shrink-0 flex items-center gap-1 cursor-pointer ${
                      isSubSelected
                        ? 'bg-[#036666] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-[#EBF9F1] hover:text-[#036666]'
                    }`}
                  >
                    <span>{sc.categoryName}</span>
                    <span className="text-[10px] opacity-80 font-mono">({subCount})</span>
                  </button>
                );
              })}
            </div>
          );
        })()}
      </div>

      {/* Comprehensive Filter & Sort Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search by Name / SKU / Status */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo tên mỹ phẩm, mã SKU, hoặc gõ 'ngừng bán'..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
            />
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-[#248277] shrink-0" />
            <CustomSelect
              value={sortBy}
              onChange={(val) => setSortBy(val)}
              options={[
                { value: 'name_asc', label: 'Tên A → Z' },
                { value: 'name_desc', label: 'Tên Z → A' },
                { value: 'price_asc', label: 'Giá bán: Thấp → Cao' },
                { value: 'price_desc', label: 'Giá bán: Cao → Thấp' },
                { value: 'stock_desc', label: 'Tồn kho: Nhiều nhất' },
                { value: 'stock_asc', label: 'Tồn kho: Ít nhất' }
              ]}
              className="w-48"
              rounded="rounded-2xl"
            />
          </div>
        </div>

        {/* Second Row: Specific Filters (Status, Price, Category, Stock Level) */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="font-bold text-[#036666] flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5 text-[#248277]" />
            Lọc theo:
          </span>

          {/* 1. Lọc theo Thương hiệu mỹ phẩm */}
          <CustomSelect
            value={filterBrand}
            onChange={(val) => setFilterBrand(val)}
            options={[
              { value: 'all', label: '🏷️ Tất cả thương hiệu' },
              ...Array.from(new Set(products.map(p => p.brand).filter(Boolean))).map(b => ({
                value: b,
                label: `Thương hiệu ${b}`
              }))
            ]}
            className="w-52"
            rounded="rounded-2xl"
          />

          {/* 2. Lọc theo Giá bán */}
          <CustomSelect
            value={priceRange}
            onChange={(val) => setPriceRange(val)}
            options={[
              { value: 'all', label: '💵 Tất cả mức giá bán' },
              { value: 'under200', label: 'Dưới 200.000 đ' },
              { value: '200to500', label: 'Từ 200.000 đ - 500.000 đ' },
              { value: '500to1000', label: 'Từ 500.000 đ - 1.000.000 đ' },
              { value: 'above1000', label: 'Trên 1.000.000 đ' }
            ]}
            className="w-48"
            rounded="rounded-2xl"
          />

          {/* 3. Lọc theo Danh mục */}
          <CustomSelect
            value={selectedCategory}
            onChange={(val) => setSelectedCategory(val)}
            options={[
              { value: '', label: '🏷️ Tất cả danh mục mỹ phẩm' },
              ...categories.map((c) => ({
                value: String(c.categoryId),
                label: c.categoryName
              }))
            ]}
            placeholder="🏷️ Tất cả danh mục"
            className="w-56"
            rounded="rounded-2xl"
            searchable={categories.length > 5}
          />

          {/* 4. Lọc theo Tồn kho */}
          <CustomSelect
            value={filterStock}
            onChange={(val) => setFilterStock(val)}
            options={[
              { value: 'all', label: 'Tất cả mức tồn' },
              { value: 'low', label: 'Sắp hết hàng' }
            ]}
            className="w-44"
            rounded="rounded-2xl"
          />

          {/* 5. Lọc theo Trạng thái kinh doanh (Đang bán / Ngừng bán) */}
          <CustomSelect
            value={filterStatus}
            onChange={(val) => setFilterStatus(val)}
            options={[
              { value: 'all', label: `Tất cả trạng thái (${products.length})` },
              { value: 'ACTIVE', label: `Đang bán (${countActive})` },
              { value: 'INACTIVE', label: `Ngừng bán / Ẩn (${countInactive})` }
            ]}
            className="w-48"
            rounded="rounded-2xl"
          />

          {(keyword || selectedCategory || filterStock !== 'all' || filterBrand !== 'all' || priceRange !== 'all' || filterStatus !== 'all') && (
            <button
              onClick={() => {
                setKeyword('');
                setSelectedCategory('');
                setFilterStock('all');
                setFilterBrand('all');
                setPriceRange('all');
                setFilterStatus('all');
                setSortBy('name_asc');
              }}
              className="px-2.5 py-1 text-slate-500 hover:text-rose-600 text-xs underline font-medium ml-auto cursor-pointer"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">SKU / Sản phẩm</th>
                <th className="py-3.5 px-3">Thương hiệu</th>
                <th className="py-3.5 px-3">Danh mục</th>
                <th className="py-3.5 px-3 text-center">ĐVT</th>
                <th className="py-3.5 px-3 text-right">Giá vốn nhập</th>
                <th className="py-3.5 px-3 text-center">Tồn kho</th>
                <th className="py-3.5 px-3 text-center">Trạng thái</th>
                {canManage && <th className="py-3.5 px-4 text-center">Thao tác</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={canManage ? 8 : 7} className="py-12 text-center text-slate-400">
                    Đang tải danh sách sản phẩm mỹ phẩm...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={canManage ? 8 : 7} className="py-12 text-center text-slate-400">
                    Không tìm thấy sản phẩm nào phù hợp với bộ lọc
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const isLow = p.stockQuantity <= (p.minStock || 10);
                  return (
                    <tr key={p.productId} className="hover:bg-slate-50/70 transition-colors">
                      {/* Name & SKU */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-forest-100 to-forest-50 text-forest-800 border border-forest-200/60 flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                            💄
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 leading-snug">{p.productName}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="font-mono text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded font-medium">
                                {p.sku}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Brand */}
                      <td className="py-3.5 px-3 font-bold text-[#036666]">
                        {p.brand || 'Khác'}
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-3 font-medium text-slate-600">
                        {(() => {
                          const catObj = categories.find(c => Number(c.categoryId) === Number(p.categoryId));
                          const parentObj = categories.find(
                            c => Number(c.categoryId) === Number(p.parentCategoryId || catObj?.parentId)
                          );
                          const parentLabel = p.parentCategoryName || parentObj?.categoryName || '';
                          const catLabel = p.categoryName || catObj?.categoryName || 'Mỹ phẩm';
                          return parentLabel && parentLabel !== catLabel ? (
                            <div className="flex flex-col">
                              <span className="text-[10px] text-slate-400 font-semibold">{parentLabel}</span>
                              <span className="font-bold text-slate-700">{catLabel}</span>
                            </div>
                          ) : (
                            <span className="font-bold text-slate-700">{catLabel}</span>
                          );
                        })()}
                      </td>

                      {/* Unit */}
                      <td className="py-3.5 px-3 text-center text-slate-600 font-medium">
                        {p.unit || 'Chai'}
                      </td>

                      {/* Import Price (Giá vốn) */}
                      <td className="py-3.5 px-3 text-right font-bold text-[#248277]">
                        {formatVND(p.importPrice)}
                      </td>

                      {/* Stock Quantity & State */}
                      <td className="py-3.5 px-3 text-center">
                        <div className="inline-flex flex-col items-center">
                          {p.stockQuantity === 0 ? (
                            <span className="font-bold text-xs px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                              Hết hàng (0)
                            </span>
                          ) : isLow ? (
                            <span className="font-bold text-xs px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                              Sắp hết ({p.stockQuantity})
                            </span>
                          ) : (
                            <span className="font-semibold text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                              {p.stockQuantity} {p.unit || ''}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Trạng thái kinh doanh: Đang bán hoặc Ngừng bán / Ẩn */}
                      <td className="py-3.5 px-3 text-center">
                        {p.status === 'INACTIVE' || p.status === 'DISCONTINUED' ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200 shadow-2xs">
                            <XCircle className="w-3.5 h-3.5 text-slate-400" />
                            <span>Ngừng bán</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 shadow-2xs">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                            <span>Đang bán</span>
                          </span>
                        )}
                      </td>

                      {/* Actions for MANAGER & ADMIN */}
                      {canManage && (
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => openEditModal(p)}
                              title="Chỉnh sửa sản phẩm"
                              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleToggleStatus(p)}
                              title={p.status === 'INACTIVE' ? 'Mở bán lại sản phẩm' : 'Ngừng bán / Ẩn sản phẩm (Giữ đối chiếu phiếu nhập xuất)'}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                                p.status === 'INACTIVE'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                              }`}
                            >
                              {p.status === 'INACTIVE' ? 'Mở bán lại' : 'Ngừng bán'}
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Chỉnh Sửa Mỹ Phẩm' : 'Thêm Sản Phẩm Mỹ Phẩm Mới'}
        subtitle="Cập nhật thông tin chi tiết vào danh mục kho mỹ phẩm"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Mã SKU */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Mã SKU</label>
            <input
              type="text"
              readOnly
              value={formData.sku}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 border border-slate-200 text-xs font-mono font-bold text-[#036666] uppercase cursor-not-allowed select-all"
            />
          </div>

          {/* Nhà cung cấp & Nhãn hiệu thuộc nhà cung cấp đó */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nhà cung cấp *</label>
              <CustomSelect
                value={formData.supplierId}
                onChange={(val) => {
                  const supplierBrands = brandsList.filter(b => Number(b.supplierId) === Number(val));
                  const nextBrand = supplierBrands[0]?.brandName || '';
                  const newSku = editingProduct ? formData.sku : generateSKU(formData.categoryId, nextBrand, products.length + 1);
                  setFormData({
                    ...formData,
                    supplierId: val,
                    brand: nextBrand,
                    sku: newSku
                  });
                }}
                options={suppliersList
                  .filter((s) => s.isActive !== false || Number(s.id) === Number(formData.supplierId))
                  .map((s) => ({
                    value: s.id,
                    label: s.isActive === false ? `${s.name} (Đã ngừng nhập)` : s.name
                  }))}
                placeholder="-- Chọn nhà cung cấp --"
                required={true}
                rounded="rounded-2xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nhãn hiệu (Thương hiệu) *</label>
              {(() => {
                const availableBrands = formData.supplierId
                  ? brandsList.filter(b => Number(b.supplierId) === Number(formData.supplierId))
                  : [];
                return (
                  <CustomSelect
                    value={formData.brand}
                    disabled={!formData.supplierId || availableBrands.length === 0}
                    onChange={(val) => {
                      const newSku = editingProduct ? formData.sku : generateSKU(formData.categoryId, val, products.length + 1);
                      setFormData({
                        ...formData,
                        brand: val,
                        sku: newSku
                      });
                    }}
                    options={availableBrands.map((b) => ({
                      value: b.brandName,
                      label: b.brandName,
                      sublabel: b.country || ''
                    }))}
                    placeholder={
                      !formData.supplierId
                        ? '-- Chọn nhà cung cấp trước --'
                        : availableBrands.length === 0
                        ? '-- NCC chưa có nhãn hiệu --'
                        : '-- Chọn nhãn hiệu --'
                    }
                    required={true}
                    rounded="rounded-2xl"
                  />
                );
              })()}
            </div>
          </div>

          {/* Phân loại ngành hàng & Danh mục sản phẩm */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phân loại ngành hàng *</label>
              <CustomSelect
                value={formData.parentCategoryId}
                onChange={(val) => {
                  const subCats = categories.filter(c => Number(c.parentId) === Number(val));
                  const nextCatId = subCats.length > 0 ? subCats[0].categoryId : val;
                  const newSku = editingProduct ? formData.sku : generateSKU(nextCatId, formData.brand, products.length + 1);
                  setFormData({
                    ...formData,
                    parentCategoryId: val,
                    categoryId: nextCatId,
                    sku: newSku
                  });
                }}
                options={categories
                  .filter((c) => !c.parentId)
                  .map((c) => ({
                    value: c.categoryId,
                    label: c.categoryName
                  }))}
                placeholder="-- Chọn ngành hàng --"
                required={true}
                rounded="rounded-2xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Danh mục sản phẩm *</label>
              {(() => {
                const subCats = formData.parentCategoryId
                  ? categories.filter(c => Number(c.parentId) === Number(formData.parentCategoryId))
                  : [];
                const parentObj = categories.find(c => Number(c.categoryId) === Number(formData.parentCategoryId));
                const categoryOptions = subCats.length > 0 ? subCats : (parentObj ? [parentObj] : []);

                return (
                  <CustomSelect
                    value={formData.categoryId}
                    disabled={!formData.parentCategoryId}
                    onChange={(val) => {
                      const newSku = editingProduct ? formData.sku : generateSKU(val, formData.brand, products.length + 1);
                      setFormData({
                        ...formData,
                        categoryId: val,
                        sku: newSku
                      });
                    }}
                    options={categoryOptions.map((c) => ({
                      value: c.categoryId,
                      label: c.categoryName
                    }))}
                    placeholder={!formData.parentCategoryId ? '-- Chọn ngành hàng trước --' : '-- Chọn danh mục sản phẩm --'}
                    required={true}
                    rounded="rounded-2xl"
                  />
                );
              })()}
            </div>
          </div>

          {/* Tên mỹ phẩm kèm thông báo trùng lặp (Chỉ thông báo cảnh báo, vẫn cho phép tạo) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">Tên mỹ phẩm *</label>
              {checkDuplicateName(formData.productName, editingProduct?.productId) && (
                <span className="text-[11px] font-bold text-amber-600 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Trùng tên sản phẩm đã có trong kho!
                </span>
              )}
            </div>
            <input
              type="text"
              required
              value={formData.productName}
              onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
              placeholder="Nhập tên sản phẩm mỹ phẩm"
              className={`w-full px-3.5 py-2.5 rounded-2xl bg-white border text-xs font-medium focus:ring-2 transition-all ${
                checkDuplicateName(formData.productName, editingProduct?.productId)
                  ? 'border-amber-400 ring-2 ring-amber-500/20 text-slate-900'
                  : 'border-slate-200 focus:ring-[#248277]/20 focus:border-[#248277]'
              }`}
            />
            {(() => {
              const dup = findDuplicateProduct(formData.productName, editingProduct?.productId);
              if (!dup) return null;
              return (
                <div className="mt-2 p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-medium flex items-start gap-2 animate-in fade-in">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Thông báo:</strong> Tên sản phẩm <strong>"{dup.productName}"</strong> đã có trong kho (Mã SKU hiện có: <code>{dup.sku}</code>). Nếu bạn tiếp tục lưu, hệ thống vẫn cho phép tạo với mã SKU mới <code>{formData.sku}</code>.
                  </span>
                </div>
              );
            })()}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Đơn vị tính</label>
              <input
                type="text"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                placeholder="Chai, Hộp, Thỏi, Tuýp..."
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Cảnh báo tồn tối thiểu (Min)</label>
              <input
                type="number"
                min="0"
                value={formData.minStock}
                onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
              />
            </div>
          </div>

          {/* Trạng thái & Tồn kho tự động */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Số lượng tồn kho</label>
              <input
                type="number"
                disabled
                readOnly
                value={editingProduct ? (formData.stockQuantity || 0) : 0}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-600 cursor-not-allowed select-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Trạng thái kinh doanh</label>
              <CustomSelect
                value={formData.status || 'ACTIVE'}
                onChange={(val) => setFormData({ ...formData, status: val })}
                options={[
                  { value: 'ACTIVE', label: 'Đang kinh doanh (Đang bán)' },
                  { value: 'INACTIVE', label: 'Ngừng bán / Ẩn sản phẩm (Lưu đối chiếu)' }
                ]}
                rounded="rounded-2xl"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white text-xs font-bold shadow-md shadow-[#248277]/20 transition-all disabled:opacity-50"
            >
              {saving ? 'Đang lưu...' : (editingProduct ? 'Cập Nhật' : 'Thêm Mới')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Modal */}
      <Modal
        isOpen={!!productToDelete}
        onClose={() => setProductToDelete(null)}
        title="Xác Nhận Xóa Sản Phẩm"
        subtitle="Hành động này sẽ gỡ bỏ mặt hàng khỏi danh mục kinh doanh"
        maxWidth="max-w-md"
      >
        {productToDelete && (
          <div className="space-y-4">
            <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
              <span>
                Bạn có chắc chắn muốn xóa sản phẩm <strong>{productToDelete.productName}</strong> (SKU: {productToDelete.sku})?
              </span>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setProductToDelete(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow transition-colors disabled:opacity-50"
              >
                {deleting ? 'Đang xóa...' : 'Xác Nhận Xóa'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
