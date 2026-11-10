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
import CustomDatePicker from '../components/CustomDatePicker';
import { ButterflyLogo } from '../components/ButterflyLogo';

export default function ProductsView({ initialCategoryId = '', initialFilterStock = 'all', onClearCategory, onClearFilterStock }) {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [keyword, setKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategoryId ? String(initialCategoryId) : '');
  const [filterStock, setFilterStock] = useState(initialFilterStock || 'all'); // all, low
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
    categoryId: '',
    unit: 'Chai',
    importPrice: '',
    sellingPrice: '',
    minStock: 15,
    maxStock: 250,
    stockQuantity: 0,
    manufactureDate: '',
    expiryDate: '',
    status: 'ACTIVE'
  });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Delete Confirm Modal State
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Check RBAC: Only ADMIN and MANAGER can Add, Edit, Delete
  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  useEffect(() => {
    loadCategories();
    loadProducts();
  }, []);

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

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      sku: 'SKU-' + Math.floor(1000 + Math.random() * 9000),
      productName: '',
      categoryId: categories[0]?.categoryId || 1,
      unit: 'Chai',
      importPrice: '',
      sellingPrice: '',
      minStock: 15,
      maxStock: 250,
      stockQuantity: 0,
      manufactureDate: '',
      expiryDate: '',
      status: 'ACTIVE'
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingProduct(p);
    setFormData({
      sku: p.sku,
      productName: p.productName,
      categoryId: p.categoryId,
      unit: p.unit || 'Chai',
      importPrice: p.importPrice,
      sellingPrice: p.sellingPrice,
      minStock: p.minStock,
      maxStock: p.maxStock,
      stockQuantity: p.stockQuantity,
      manufactureDate: p.manufactureDate || '',
      expiryDate: p.expiryDate || '',
      status: p.status
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    try {
      const payload = {
        ...formData,
        stockQuantity: editingProduct ? (Number(formData.stockQuantity) || 0) : 0
      };
      if (editingProduct) {
        await warehouseService.updateProduct(editingProduct.productId, payload);
      } else {
        await warehouseService.createProduct(payload);
      }
      setIsModalOpen(false);
      await loadProducts();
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
      // 1. Keyword search (Tên mỹ phẩm, Mã SKU, Ngành hàng hoặc từ khóa trạng thái: "ngừng bán", "tạm ngưng", "đang bán")
      const kw = keyword.toLowerCase().trim();
      let matchKeyword = true;
      if (kw) {
        const isDiscontinuedQuery = [
          'ngừng bán', 'ngung ban', 'ngừng kinh doanh', 'ngung kinh doanh',
          'tạm ngưng', 'tam ngung', 'ngung', 'ngừng', 'inactive', 'discontinued'
        ].some(term => kw.includes(term));

        const isActiveQuery = [
          'đang bán', 'dang ban', 'active', 'đang kinh doanh', 'dang kinh doanh'
        ].some(term => kw.includes(term));

        const matchStatusTerm =
          (isDiscontinuedQuery && (p.status === 'INACTIVE' || p.status === 'DISCONTINUED')) ||
          (isActiveQuery && p.status === 'ACTIVE');

        matchKeyword =
          p.productName?.toLowerCase().includes(kw) ||
          p.sku?.toLowerCase().includes(kw) ||
          p.categoryName?.toLowerCase().includes(kw) ||
          matchStatusTerm;
      }

      // 2. Category filter
      const matchCategory =
        !selectedCategory || String(p.categoryId) === String(selectedCategory);

      // 3. Stock filter: Chỉ tính hàng sắp hết cho các sản phẩm đang kinh doanh (ACTIVE). Sản phẩm ngừng bán thì hết hàng không cảnh báo.
      const matchStock =
        filterStock === 'all' ||
        (filterStock === 'low' && p.status === 'ACTIVE' && p.stockQuantity <= (p.minStock || 10));

      // 4. Status filter (Tất cả, Đang bán, Ngừng bán)
      const matchStatus =
        filterStatus === 'all' ||
        (filterStatus === 'ACTIVE' && p.status === 'ACTIVE') ||
        (filterStatus === 'INACTIVE' && (p.status === 'INACTIVE' || p.status === 'DISCONTINUED'));

      // 5. Price range filter
      let matchPrice = true;
      const price = Number(p.sellingPrice) || 0;
      if (priceRange === 'under200') {
        matchPrice = price < 200000;
      } else if (priceRange === '200to500') {
        matchPrice = price >= 200000 && price <= 500000;
      } else if (priceRange === '500to1000') {
        matchPrice = price > 500000 && price <= 1000000;
      } else if (priceRange === 'above1000') {
        matchPrice = price > 1000000;
      }

      return matchKeyword && matchCategory && matchStock && matchStatus && matchPrice;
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
            <span>Bộ Sưu Tập Sản Phẩm & Định Danh Hàng Hóa</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Quản trị quy chuẩn mã định danh SKU, phân loại dòng hàng, định giá niêm yết và kiểm soát ngưỡng tồn an toàn
          </p>
        </div>

        {canManage ? (
          <button
            onClick={openCreateModal}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white rounded-xl text-xs font-bold shadow-md shadow-[#248277]/20 transition-all active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Sản Phẩm Mới</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-forest-50 text-forest-800 rounded-xl text-xs font-medium border border-forest-200">
            <Eye className="w-4 h-4 text-forest-700" />
            <span>Chế độ Tra cứu & Điều phối Bán hàng</span>
          </div>
        )}
      </div>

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
        <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-between gap-3 text-xs text-rose-800 shadow-xs animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>
              Đang lọc theo cảnh báo: <strong>Chỉ hiển thị các sản phẩm dưới ngưỡng an toàn ({lowStockCount} sản phẩm sắp hết hàng)</strong>
            </span>
          </div>
          <button
            onClick={() => {
              setFilterStock('all');
              if (onClearFilterStock) onClearFilterStock();
            }}
            className="px-3 py-1 bg-white hover:bg-rose-100 text-rose-700 font-bold rounded-xl border border-rose-200 transition-colors shadow-2xs cursor-pointer shrink-0"
          >
            ✕ Hiển thị tất cả
          </button>
        </div>
      )}

      {/* Alert Filter Banner: Đang lọc sản phẩm Ngừng bán */}
      {filterStatus === 'INACTIVE' && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-900 rounded-2xl flex items-center justify-between gap-3 text-xs shadow-xs animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>
              Đang lọc danh mục: <strong>Sản phẩm đã ngừng bán / Tạm ngưng kinh doanh ({filteredProducts.length} mặt hàng)</strong>
            </span>
          </div>
          <button
            onClick={() => setFilterStatus('all')}
            className="px-3 py-1 bg-white hover:bg-rose-100 text-rose-700 font-bold rounded-xl border border-rose-200 transition-colors shadow-2xs cursor-pointer shrink-0"
          >
            ✕ Hiển thị tất cả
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

          {categories.map((c) => {
            const count = products.filter(p => Number(p.categoryId) === Number(c.categoryId)).length;
            const isSelected = String(selectedCategory) === String(c.categoryId);
            return (
              <button
                key={c.categoryId}
                onClick={() => {
                  const nextVal = isSelected ? '' : String(c.categoryId);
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

          {/* 1. Lọc theo Trạng thái kinh doanh */}
          <CustomSelect
            value={filterStatus}
            onChange={(val) => setFilterStatus(val)}
            options={[
              { value: 'all', label: `🔘 Tất cả trạng thái (${products.length})` },
              { value: 'ACTIVE', label: `🟢 Đang bán (${countActive})` },
              { value: 'INACTIVE', label: `🔴 Ngừng bán / Tạm ngưng (${countInactive})` }
            ]}
            className="w-56"
            rounded="rounded-2xl"
          />

          {/* Nút lọc nhanh sản phẩm Ngừng bán */}
          <button
            onClick={() => setFilterStatus(filterStatus === 'INACTIVE' ? 'all' : 'INACTIVE')}
            className={`px-3 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
              filterStatus === 'INACTIVE'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
            }`}
            title="Lọc nhanh danh sách các mặt hàng đã ngừng bán"
          >
            <XCircle className="w-3.5 h-3.5" />
            <span>Xem SP Ngừng bán ({countInactive})</span>
          </button>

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
              { value: 'all', label: '📦 Tất cả mức tồn kho' },
              { value: 'low', label: '⚠️ Sắp hết hàng (Tồn ≤ Min)' }
            ]}
            className="w-52"
            rounded="rounded-2xl"
          />

          {(keyword || selectedCategory || filterStock !== 'all' || filterStatus !== 'all' || priceRange !== 'all') && (
            <button
              onClick={() => {
                setKeyword('');
                setSelectedCategory('');
                setFilterStock('all');
                setFilterStatus('all');
                setPriceRange('all');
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
                <th className="py-3.5 px-3">Danh mục</th>
                <th className="py-3.5 px-3 text-center">ĐVT</th>
                <th className="py-3.5 px-3 text-right">Giá nhập</th>
                <th className="py-3.5 px-3 text-right">Giá bán</th>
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
                    Không tìm thấy sản phẩm nào phù hợp với bộ lọc giá / tên
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const isInactive = p.status === 'INACTIVE' || p.status === 'DISCONTINUED';
                  const isLow = !isInactive && p.stockQuantity <= (p.minStock || 10);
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
                              {p.expiryDate && (
                                <span className="text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-medium">
                                  HSD: {p.expiryDate}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-3 font-medium text-slate-600">
                        {p.categoryName || 'Mỹ phẩm'}
                      </td>

                      {/* Unit */}
                      <td className="py-3.5 px-3 text-center text-slate-600 font-medium">
                        {p.unit || 'Chai'}
                      </td>

                      {/* Import Price */}
                      <td className="py-3.5 px-3 text-right font-medium text-slate-600">
                        {formatVND(p.importPrice)}
                      </td>

                      {/* Selling Price */}
                      <td className="py-3.5 px-3 text-right font-black text-slate-900 text-sm">
                        {formatVND(p.sellingPrice)}
                      </td>

                      {/* Stock Quantity */}
                      <td className="py-3.5 px-3 text-center">
                        <div className="inline-flex flex-col items-center">
                          <span
                            className={`font-black text-xs px-2.5 py-0.5 rounded-full ${
                              isInactive
                                ? 'bg-slate-100 text-slate-500 border border-slate-200'
                                : isLow
                                ? 'bg-rose-100 text-rose-700 border border-rose-200 animate-pulse'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {p.stockQuantity} {p.unit || 'cái'}
                          </span>
                          {isLow && (
                            <span className="text-[10px] text-rose-500 font-bold mt-0.5">
                              Tối thiểu: {p.minStock}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-3 text-center">
                        {p.status === 'ACTIVE' ? (
                          <button
                            type="button"
                            onClick={() => canManage && handleToggleStatus(p)}
                            title={canManage ? "Bấm để chuyển sang Ngừng bán" : undefined}
                            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 transition-all ${
                              canManage ? 'hover:bg-emerald-100 hover:border-emerald-300 cursor-pointer shadow-2xs' : ''
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                            <span>Đang bán</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => canManage && handleToggleStatus(p)}
                            title={canManage ? "Bấm để mở bán lại" : undefined}
                            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200 transition-all ${
                              canManage ? 'hover:bg-rose-100 hover:border-rose-300 cursor-pointer shadow-2xs' : ''
                            }`}
                          >
                            <XCircle className="w-3.5 h-3.5 text-rose-500" />
                            <span>Ngừng bán</span>
                          </button>
                        )}
                      </td>

                      {/* Actions for MANAGER & ADMIN */}
                      {canManage && (
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => openEditModal(p)}
                              title="Chỉnh sửa sản phẩm"
                              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setProductToDelete(p)}
                              title="Xóa / Ngừng kinh doanh"
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mã SKU *</label>
              <input
                type="text"
                required
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                placeholder="VD: SKU-LAROCHE-B5"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono uppercase focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Danh mục phân loại *</label>
              <CustomSelect
                value={formData.categoryId}
                onChange={(val) => setFormData({ ...formData, categoryId: val })}
                options={categories.map((c) => ({ value: c.categoryId, label: c.categoryName }))}
                placeholder="-- Chọn danh mục mỹ phẩm --"
                required={true}
                rounded="rounded-2xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Tên mỹ phẩm *</label>
            <input
              type="text"
              required
              value={formData.productName}
              onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
              placeholder="VD: Serum Phục Hồi Da La Roche-Posay Hyalu B5 30ml"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277] font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
              <label className="block text-xs font-bold text-slate-700 mb-1">Giá nhập (VNĐ) *</label>
              <input
                type="number"
                required
                min="0"
                value={formData.importPrice}
                onChange={(e) => setFormData({ ...formData, importPrice: e.target.value })}
                placeholder="VD: 680000"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Giá bán lẻ (VNĐ) *</label>
              <input
                type="number"
                required
                min="0"
                value={formData.sellingPrice}
                onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                placeholder="VD: 890000"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277] font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                <span>Số lượng tồn kho</span>
                {!editingProduct && (
                  <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Khởi tạo: 0
                  </span>
                )}
              </label>
              <input
                type="number"
                disabled
                readOnly
                value={editingProduct ? (formData.stockQuantity || 0) : 0}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-600 cursor-not-allowed select-none"
              />
              <p className="text-[10px] text-slate-400 mt-1 italic">
                {!editingProduct
                  ? "🔒 Tồn kho ban đầu cố định = 0. Số lượng chỉ tăng khi lập Phiếu Nhập Kho kèm Lô & Hạn sử dụng (FEFO)."
                  : "🔒 Số lượng tồn kho được quản lý tự động qua Phiếu Nhập / Phiếu Xuất kho."}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Trạng thái kinh doanh *</label>
              <CustomSelect
                value={formData.status}
                onChange={(val) => setFormData({ ...formData, status: val })}
                options={[
                  { value: 'ACTIVE', label: '🟢 Đang bán (Kinh doanh bình thường)' },
                  { value: 'INACTIVE', label: '🔴 Ngừng bán (Tạm ngưng kinh doanh)' }
                ]}
                placeholder="-- Trạng thái --"
                required={true}
                rounded="rounded-2xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Ngày sản xuất (NSX tiêu chuẩn)</label>
              <CustomDatePicker
                value={formData.manufactureDate || ''}
                onChange={(val) => setFormData({ ...formData, manufactureDate: val })}
                placeholder="Chọn ngày sản xuất..."
                rounded="rounded-2xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Hạn sử dụng (HSD tiêu chuẩn)</label>
              <CustomDatePicker
                value={formData.expiryDate || ''}
                onChange={(val) => setFormData({ ...formData, expiryDate: val })}
                placeholder="Chọn hạn sử dụng..."
                rounded="rounded-2xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tồn tối thiểu (Min)</label>
              <input
                type="number"
                min="0"
                value={formData.minStock}
                onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tồn tối đa (Max)</label>
              <input
                type="number"
                min="0"
                value={formData.maxStock}
                onChange={(e) => setFormData({ ...formData, maxStock: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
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
