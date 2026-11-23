import React, { useState, useEffect } from 'react';
import {
  Layers,
  Plus,
  Edit2,
  Trash2,
  Folder,
  ArrowLeft,
  ArrowRight,
  Search,
  Package,
  AlertTriangle,
  ExternalLink,
  Tag,
  CheckCircle2,
  Boxes
} from 'lucide-react';
import { warehouseService } from '../services/warehouseService';
import Modal from '../components/Modal';
import { ButterflyWatermark } from '../components/ButterflyLogo';

export default function CategoriesView({ onNavigateToProducts }) {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Selected category to drill down and show its products
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState('ALL');
  const [productSearch, setProductSearch] = useState('');

  // Modal State (Create & Edit Category)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({ categoryCode: '', categoryName: '', description: '', parentId: '' });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [catRes, prodRes] = await Promise.all([
        warehouseService.getCategories(),
        warehouseService.getProducts()
      ]);
      setCategories(catRes.categories || []);
      setProducts(prodRes.products || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = (presetParentId = '') => {
    setEditingCategory(null);
    const nextCode = `DM-0${categories.length + 1}`;
    setFormData({
      categoryCode: nextCode,
      categoryName: '',
      description: '',
      parentId: presetParentId ? String(presetParentId) : ''
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const openEditModal = (c, e) => {
    if (e) e.stopPropagation();
    setEditingCategory(c);
    setFormData({
      categoryCode: c.categoryCode || '',
      categoryName: c.categoryName,
      description: c.description || '',
      parentId: c.parentId ? String(c.parentId) : ''
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    try {
      let code = formData.categoryCode ? formData.categoryCode.trim().toUpperCase() : '';
      if (code) {
        if (!code.startsWith('DM-')) {
          code = 'DM-' + code;
        }
      } else {
        const clean = formData.categoryName.trim().toUpperCase().replace(/[^A-Za-z0-9]/g, '').slice(0, 6);
        code = 'DM-' + (clean || 'CAT');
      }

      const payload = {
        categoryCode: code,
        categoryName: formData.categoryName.trim(),
        description: formData.description ? formData.description.trim() : '',
        parentId: formData.parentId ? Number(formData.parentId) : null
      };

      if (editingCategory) {
        await warehouseService.updateCategory(editingCategory.categoryId, payload);
        if (selectedCategory?.categoryId === editingCategory.categoryId) {
          setSelectedCategory({ ...selectedCategory, ...payload });
        }
      } else {
        await warehouseService.createCategory(payload);
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Lỗi khi lưu danh mục');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name, e) => {
    if (e) e.stopPropagation();
    if (window.confirm(`Bạn có chắc muốn xóa danh mục '${name}'?`)) {
      try {
        await warehouseService.deleteCategory(id);
        if (selectedCategory?.categoryId === id) {
          setSelectedCategory(null);
        }
        await loadData();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const formatVND = (num) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num || 0);
  };

  // Subcategories của ngành hàng đang chọn
  const activeSubCategories = selectedCategory
    ? categories.filter(c => Number(c.parentId) === Number(selectedCategory.categoryId))
    : [];

  // Helper count products in each category (bao gồm cả các danh mục con nếu là ngành hàng cha)
  const getProductCount = (catId) => {
    const subIds = categories.filter(c => Number(c.parentId) === Number(catId)).map(c => Number(c.categoryId));
    return products.filter((p) => Number(p.categoryId) === Number(catId) || Number(p.parentCategoryId) === Number(catId) || subIds.includes(Number(p.categoryId))).length;
  };

  // Products belonging to the selected category (hỗ trợ lọc theo danh mục con trung gian)
  const categoryProducts = selectedCategory
    ? products.filter((p) => {
        const matchesParent =
          Number(p.categoryId) === Number(selectedCategory.categoryId) ||
          Number(p.parentCategoryId) === Number(selectedCategory.categoryId) ||
          activeSubCategories.some(sc => Number(sc.categoryId) === Number(p.categoryId));
        if (!matchesParent) return false;
        if (selectedSubCategoryId === 'ALL') return true;
        return Number(p.categoryId) === Number(selectedSubCategoryId);
      })
    : [];

  const filteredCategoryProducts = categoryProducts.filter((p) => {
    if (!productSearch.trim()) return true;
    const kw = productSearch.toLowerCase();
    return (
      (p.productName && p.productName.toLowerCase().includes(kw)) ||
      (p.sku && p.sku.toLowerCase().includes(kw)) ||
      (p.brand && p.brand.toLowerCase().includes(kw))
    );
  });

  const catTotalStock = categoryProducts.reduce((sum, p) => sum + (p.stockQuantity || 0), 0);
  const catTotalValue = categoryProducts.reduce(
    (sum, p) => sum + (p.stockQuantity || 0) * (p.importPrice || 0),
    0
  );
  const catLowStock = categoryProducts.filter(
    (p) => p.status === 'ACTIVE' && p.stockQuantity <= (p.minStock || 10)
  ).length;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* VIEW 1: KHI ĐANG BẤM VÀO MỘT DANH MỤC CỤ THỂ -> HIỆN SẢN PHẨM RIÊNG */}
      {selectedCategory ? (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Top Navigation & Breadcrumbs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <button
              onClick={() => {
                setSelectedCategory(null);
                setProductSearch('');
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all shadow-sm group w-fit"
            >
              <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:-translate-x-1 transition-transform" />
              <span>Quay lại tất cả danh mục</span>
            </button>

            {onNavigateToProducts && (
              <button
                onClick={() => onNavigateToProducts(selectedCategory.categoryId)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white text-xs font-bold transition-all shadow-md shadow-[#248277]/20 w-fit"
              >
                <Folder className="w-4 h-4" />
                <span>Xem trên bảng kho sản phẩm đầy đủ</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Hero Banner (Fresh Green Tea & Dewy White Style with Butterfly Watermark) */}
          <div className="bg-gradient-to-r from-[#EBF9F1] via-[#F4FCF7] to-[#DCF5E8] text-slate-800 p-6 sm:p-7 rounded-3xl border border-[#BDEFD4] shadow-sm relative overflow-hidden">
            <div className="relative z-10 space-y-2 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/90 border border-[#78C6A3]/60 rounded-full text-[11px] font-bold text-[#036666] shadow-xs">
                <Folder className="w-3.5 h-3.5 text-[#248277]" />
                <span>PHÂN LOẠI NGÀNH HÀNG #{selectedCategory.categoryId}</span>
                {selectedCategory.categoryCode && (
                  <span className="font-mono text-[#036666] bg-[#E8F8F0] px-1.5 py-0.2 rounded border border-[#BDEFD4]">
                    MÃ: {selectedCategory.categoryCode}
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#036666] tracking-tight flex items-center gap-3">
                <span>{selectedCategory.categoryName}</span>
                <button
                  onClick={(e) => openEditModal(selectedCategory, e)}
                  className="p-1.5 rounded-lg bg-white/80 hover:bg-white text-[#248277] hover:text-[#036666] transition-colors border border-[#BDEFD4]"
                  title="Chỉnh sửa danh mục"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </h1>
              <p className="text-xs sm:text-sm text-[#248277] font-medium leading-relaxed">
                {selectedCategory.description || 'Chưa có mô tả chi tiết cho danh mục mỹ phẩm này.'}
              </p>
            </div>

            <div className="absolute right-2 -bottom-6 pointer-events-none opacity-30">
              <ButterflyWatermark className="w-80 h-64 text-[#78C6A3]" />
            </div>
          </div>

          {/* Quick Metrics of this category */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white p-3.5 rounded-2xl border border-forest-100/80 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center font-bold">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                  Mặt hàng
                </div>
                <div className="text-base sm:text-lg font-black text-slate-800">
                  {categoryProducts.length} sản phẩm
                </div>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <Boxes className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                  Tổng tồn kho
                </div>
                <div className="text-base sm:text-lg font-black text-emerald-700">
                  {catTotalStock.toLocaleString('vi-VN')} ĐVT
                </div>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                💰
              </div>
              <div>
                <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                  Giá trị lưu kho
                </div>
                <div className="text-xs sm:text-sm font-black text-slate-800">
                  {formatVND(catTotalValue)}
                </div>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-medium text-amber-500 uppercase tracking-wider">
                  Sắp hết hàng
                </div>
                <div className="text-base sm:text-lg font-black text-amber-700">
                  {catLowStock} sản phẩm
                </div>
              </div>
            </div>
          </div>

          {/* Subcategories (Phân chia nhỏ các sản phẩm: Sữa rửa mặt, Serum, Kem dưỡng...) */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Tag className="w-4 h-4 text-[#248277]" />
                <span>Phân chia danh mục sản phẩm chi tiết ({activeSubCategories.length} nhóm con):</span>
              </div>
              <button
                type="button"
                onClick={() => openCreateModal(selectedCategory.categoryId)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#E8F8F0] hover:bg-[#BDEFD4] text-[#036666] border border-[#BDEFD4] rounded-xl text-xs font-bold transition-all shadow-2xs w-fit cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#248277]" />
                <span>Thêm danh mục sản phẩm</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSelectedSubCategoryId('ALL')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  selectedSubCategoryId === 'ALL'
                    ? 'bg-gradient-to-r from-[#248277] to-[#358F80] text-white shadow-xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <span>Tất cả nhóm mặt hàng</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  selectedSubCategoryId === 'ALL' ? 'bg-white/20 text-white' : 'bg-[#E8F8F0] text-[#036666]'
                }`}>
                  {getProductCount(selectedCategory.categoryId)}
                </span>
              </button>

              {activeSubCategories.map((sc) => {
                const count = products.filter(p => Number(p.categoryId) === Number(sc.categoryId)).length;
                const isSelected = String(selectedSubCategoryId) === String(sc.categoryId);
                return (
                  <button
                    key={sc.categoryId}
                    type="button"
                    onClick={() => setSelectedSubCategoryId(String(sc.categoryId))}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#248277] to-[#358F80] text-white shadow-xs'
                        : 'bg-white text-slate-700 hover:bg-[#F0FAF5] hover:text-[#036666] border border-slate-200'
                    }`}
                  >
                    <span>{sc.categoryName}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-[#E8F8F0] text-[#036666]'
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search Box inside Category */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={`Tìm kiếm mỹ phẩm trong danh mục ${selectedCategory.categoryName}...`}
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 font-medium"
              />
            </div>
            <div className="text-xs font-semibold text-slate-500 shrink-0">
              Hiển thị: <strong className="text-slate-800">{filteredCategoryProducts.length}</strong> sản phẩm
            </div>
          </div>

          {/* Products Table for this specific category */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-3.5 px-4">Mã SKU</th>
                    <th className="py-3.5 px-3">Tên Mỹ Phẩm</th>
                    <th className="py-3.5 px-3">Danh Mục Nhỏ</th>
                    <th className="py-3.5 px-3">Thương Hiệu</th>
                    <th className="py-3.5 px-3">Đơn Vị</th>
                    <th className="py-3.5 px-3 text-right">Giá Vốn Nhập</th>
                    <th className="py-3.5 px-3 text-center">Tồn Kho</th>
                    <th className="py-3.5 px-3 text-center">Trạng Thái</th>
                    <th className="py-3.5 px-4 text-center">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCategoryProducts.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="py-12 text-center text-slate-400">
                        <Package className="w-10 h-10 text-slate-300 mx-auto mb-2 opacity-50" />
                        <p className="font-semibold text-slate-600">
                          {productSearch
                            ? `Không tìm thấy sản phẩm nào khớp với từ khóa "${productSearch}"`
                            : 'Chưa có sản phẩm nào thuộc danh mục này'}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredCategoryProducts.map((p) => {
                      const isInactive = p.status === 'INACTIVE' || p.status === 'DISCONTINUED';
                      const isLowStock = !isInactive && p.stockQuantity <= (p.minStock || 10);
                      const subCatObj = categories.find(sc => Number(sc.categoryId) === Number(p.categoryId));
                      const subCatLabel = subCatObj ? subCatObj.categoryName : (p.categoryName || 'Chưa phân nhóm');
                      return (
                        <tr key={p.productId} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-bold text-slate-700">
                            {p.sku}
                          </td>
                          <td className="py-3.5 px-3 font-bold text-slate-900">
                            {p.productName}
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E8F8F0] text-[#036666] border border-[#BDEFD4]">
                              {subCatLabel}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 font-semibold text-[#036666]">
                            {p.brand || 'Khác'}
                          </td>
                          <td className="py-3.5 px-3 text-slate-600">
                            {p.unit || 'Chai'}
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono font-bold text-[#036666]">
                            {formatVND(p.importPrice)}
                          </td>
                          <td className="py-3.5 px-3 text-center">
                            <span
                              className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded-full text-[11px] ${
                                isInactive
                                  ? 'bg-slate-100 text-slate-500 border border-slate-200'
                                  : isLowStock
                                  ? 'bg-rose-100 text-rose-700 border border-rose-200'
                                  : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                              }`}
                            >
                              {p.stockQuantity} {p.unit}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-center">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Đang kinh doanh
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            {onNavigateToProducts && (
                              <button
                                onClick={() => onNavigateToProducts(selectedCategory.categoryId)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 font-semibold text-[11px] transition-colors"
                                title="Xem trong bảng kho sản phẩm"
                              >
                                <span>Xem kho</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* VIEW 2: DANH SÁCH TẤT CẢ CÁC DANH MỤC (BẤM VÀO ĐỂ XEM SẢN PHẨM RIÊNG) */
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Top Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-forest-950 tracking-tight flex items-center gap-2">
                <Layers className="w-6 h-6 text-forest-700" />
                <span>Cơ Cấu Ngành Hàng & Phân Loại Mỹ Phẩm</span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Nhấp vào từng danh mục bên dưới để xem danh sách sản phẩm và quản trị tồn kho riêng biệt
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => openCreateModal('')}
                className="flex items-center justify-center gap-2 px-3.5 py-2.5 bg-white hover:bg-slate-50 text-[#036666] border border-[#BDEFD4] rounded-xl text-xs font-bold shadow-xs transition-all shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#248277]" />
                <span>Thêm Ngành Hàng Chính</span>
              </button>
              <button
                type="button"
                onClick={() => openCreateModal(categories.find(c => !c.parentId)?.categoryId || '')}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white rounded-xl text-xs font-bold shadow-md shadow-[#248277]/20 transition-all shrink-0 active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm Danh Mục Sản Phẩm</span>
              </button>
            </div>
          </div>

          {/* Quick Stats Top */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-white p-3.5 rounded-2xl border border-forest-100/80 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center font-bold">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                  Tổng ngành hàng
                </div>
                <div className="text-lg font-black text-slate-800">{categories.length} phân loại</div>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-forest-100/50 text-forest-800 flex items-center justify-center font-bold">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                  Tổng mặt hàng lưu kho
                </div>
                <div className="text-lg font-black text-slate-800">{products.length} sản phẩm</div>
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 bg-white p-3.5 rounded-2xl border border-forest-100/80 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                <Boxes className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                  Tổng lượng hàng tồn
                </div>
                <div className="text-lg font-black text-emerald-700">
                  {products
                    .reduce((sum, p) => sum + (p.stockQuantity || 0), 0)
                    .toLocaleString('vi-VN')}{' '}
                  ĐVT
                </div>
              </div>
            </div>
          </div>

          {/* Categories Grid (Mỗi thẻ có thể click để xem sản phẩm riêng) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {loading ? (
              <div className="col-span-full py-12 text-center text-slate-400">
                Đang tải danh mục mỹ phẩm...
              </div>
            ) : (
              categories.map((c) => {
                const count = getProductCount(c.categoryId);
                return (
                  <div
                    key={c.categoryId}
                    onClick={() => {
                      if (c.parentId) {
                        const parentCat = categories.find(pc => Number(pc.categoryId) === Number(c.parentId));
                        if (parentCat) {
                          setSelectedCategory(parentCat);
                          setSelectedSubCategoryId(String(c.categoryId));
                          return;
                        }
                      }
                      setSelectedCategory(c);
                      setSelectedSubCategoryId('ALL');
                    }}
                    className="bg-white rounded-2xl border border-forest-100/80 p-5 shadow-sm hover:shadow-xl hover:border-forest-400 hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between group cursor-pointer relative"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-forest-100 to-forest-50 text-forest-800 border border-forest-200/60 flex items-center justify-center font-bold text-sm shadow-sm group-hover:scale-110 transition-transform">
                          <Folder className="w-5 h-5 text-forest-700" />
                        </div>
                        <div className="flex items-center gap-1.5">
                          {c.categoryCode && (
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                              {c.categoryCode}
                            </span>
                          )}
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-forest-50 text-forest-900 border border-forest-200">
                            {count} sản phẩm
                          </span>
                        </div>
                      </div>

                      <h3 className="font-bold text-slate-900 text-sm group-hover:text-forest-700 transition-colors flex items-center justify-between">
                        <span>{c.categoryName}</span>
                        <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-forest-600 group-hover:translate-x-1 transition-all" />
                      </h3>

                      {/* Phân cấp ngành hàng cha / con (Requirement 12) */}
                      <div className="mt-1.5 mb-1">
                        {c.parentName ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200">
                            <span>↳ Ngành hàng:</span>
                            <strong className="text-purple-900">{c.parentName}</strong>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                            Ngành hàng chính (Cấp 1)
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {c.description || 'Chưa có mô tả chi tiết cho danh mục này.'}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-forest-100/60 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-forest-700 group-hover:underline flex items-center gap-1">
                        <span>Bấm để xem sản phẩm</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => openEditModal(c, e)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Chỉnh sửa danh mục"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(c.categoryId, c.categoryName, e)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Xóa danh mục"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Modal Thêm / Chỉnh Sửa Danh Mục */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? 'Chỉnh Sửa Phân Loại Ngành Hàng' : 'Thiết Lập Phân Loại Ngành Hàng'}
        subtitle="Quy hoạch danh mục theo công năng chăm sóc da chuyên sâu, trang điểm, hương liệu..."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mã Danh Mục</label>
              <input
                type="text"
                readOnly
                disabled
                value={formData.categoryCode}
                placeholder="VD: DM-01"
                className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-mono font-bold uppercase text-slate-600 cursor-not-allowed"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tên danh mục phân loại <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.categoryName}
                onChange={(e) => setFormData({ ...formData, categoryName: e.target.value })}
                placeholder="VD: Son môi dưỡng ẩm, Serum phục hồi..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277] font-medium"
              />
            </div>
          </div>

          {/* Ngành hàng cha (Parent Category) cho danh mục trung gian (Requirement 12) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Thuộc Ngành Hàng Cha (Cấp trên)
            </label>
            <select
              value={formData.parentId}
              onChange={(e) => setFormData({ ...formData, parentId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
            >
              <option value="">-- Là ngành hàng chính (Cấp 1 - Cấp cao nhất) --</option>
              {categories
                .filter((cat) => !cat.parentId && cat.categoryId !== editingCategory?.categoryId)
                .map((cat) => (
                  <option key={cat.categoryId} value={cat.categoryId}>
                    {cat.categoryCode ? `[${cat.categoryCode}] ` : ''}{cat.categoryName}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Mô tả chi tiết nhóm sản phẩm
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Ghi chú về các dòng mỹ phẩm thuộc nhóm này..."
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277] font-medium"
            />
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
              {saving ? 'Đang lưu...' : editingCategory ? 'Cập Nhật' : 'Tạo Phân Loại'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
