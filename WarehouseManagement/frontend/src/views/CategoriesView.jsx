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
    const cat = categories.find(c => Number(c.categoryId) === Number(id));
    if (cat && !cat.parentId) {
      alert('Ngành hàng lớn (Cấp 1) không được phép xóa, chỉ được phép chỉnh sửa!');
      return;
    }
    const count = getProductCount(id);
    if (count > 0) {
      alert(`Danh mục '${name}' đang có ${count} sản phẩm trong kho! Chỉ được phép xóa các danh mục trống (0 sản phẩm).`);
      return;
    }
    if (window.confirm(`Bạn có chắc muốn xóa danh mục '${name}' (hiện chưa có sản phẩm nào)?`)) {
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

          {/* BẬC 2: DANH SÁCH CÁC THẺ DANH MỤC SẢN PHẨM CON THUỘC NGÀNH HÀNG ĐANG CHỌN */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-sm font-black text-[#036666]">
                  <Tag className="w-4 h-4 text-[#248277]" />
                  <span>Các danh mục sản phẩm thuộc "{selectedCategory.categoryName}" ({activeSubCategories.length} danh mục)</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Chọn một danh mục con bên dưới để lọc danh sách sản phẩm tương ứng
                </p>
              </div>
              <button
                type="button"
                onClick={() => openCreateModal(selectedCategory.categoryId)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white rounded-xl text-xs font-bold transition-all shadow-sm w-fit cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm danh mục sản phẩm</span>
              </button>
            </div>

            {activeSubCategories.length === 0 ? (
              <div className="p-6 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-500">
                Ngành hàng này chưa có danh mục sản phẩm con nào. Hãy bấm <strong>"Thêm danh mục sản phẩm"</strong> để tạo phân nhóm.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {/* Thẻ xem Tất cả sản phẩm trong ngành hàng */}
                <div
                  onClick={() => setSelectedSubCategoryId('ALL')}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    selectedSubCategoryId === 'ALL'
                      ? 'bg-gradient-to-br from-[#EBF9F1] to-[#DCF5E8] border-[#248277] ring-2 ring-[#248277]/20 shadow-sm'
                      : 'bg-slate-50/70 hover:bg-[#F0FAF5] border-slate-200/80 hover:border-[#78C6A3]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#036666] bg-white px-2.5 py-0.5 rounded-full border border-[#BDEFD4]">
                        <Layers className="w-3.5 h-3.5 text-[#248277]" />
                        <span>Tất cả danh mục con</span>
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#248277] text-white">
                        {getProductCount(selectedCategory.categoryId)} sản phẩm
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      Toàn bộ {selectedCategory.categoryName}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Hiển thị tất cả sản phẩm thuộc {activeSubCategories.length} danh mục con trong ngành hàng này.
                    </p>
                  </div>
                </div>

                {/* Các thẻ danh mục sản phẩm con (Cấp 2) */}
                {activeSubCategories.map((sc) => {
                  const count = products.filter(p => Number(p.categoryId) === Number(sc.categoryId)).length;
                  const isSelected = String(selectedSubCategoryId) === String(sc.categoryId);
                  return (
                    <div
                      key={sc.categoryId}
                      onClick={() => setSelectedSubCategoryId(isSelected ? 'ALL' : String(sc.categoryId))}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group ${
                        isSelected
                          ? 'bg-gradient-to-br from-[#EBF9F1] to-[#DCF5E8] border-[#248277] ring-2 ring-[#248277]/20 shadow-sm'
                          : 'bg-white hover:bg-[#F0FAF5]/60 border-slate-200/90 hover:border-[#78C6A3] shadow-2xs'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-1.5">
                            <div className="w-7 h-7 rounded-lg bg-[#E8F8F0] text-[#036666] flex items-center justify-center">
                              <Folder className="w-4 h-4 text-[#248277]" />
                            </div>
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                              ID: #{sc.categoryId}
                            </span>
                          </div>
                          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                            isSelected
                              ? 'bg-[#248277] text-white border-[#248277]'
                              : 'bg-forest-50 text-forest-900 border-forest-200'
                          }`}>
                            {count} sản phẩm
                          </span>
                        </div>

                        <h4 className="font-bold text-slate-900 text-sm group-hover:text-[#036666] transition-colors">
                          {sc.categoryName}
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                          {sc.description || `Danh mục thuộc ${selectedCategory.categoryName}`}
                        </p>
                      </div>

                      <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#248277]">
                          {isSelected ? '✓ Đang lọc danh mục này' : 'Bấm để lọc sản phẩm →'}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => openEditModal(sc, e)}
                            className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title="Sửa danh mục con"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {count === 0 ? (
                            <button
                              type="button"
                              onClick={(e) => handleDelete(sc.categoryId, sc.categoryName, e)}
                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title="Xóa danh mục con (0 sản phẩm)"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <span
                              onClick={(e) => e.stopPropagation()}
                              title={`Danh mục đang có ${count} sản phẩm, không thể xóa`}
                              className="text-[10px] font-semibold text-slate-400 px-1.5 py-0.5 rounded bg-slate-100 select-none"
                            >
                              Đã có SP
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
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
                            {isInactive ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                                Ngừng bán
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                Đang kinh doanh
                              </span>
                            )}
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
                  Ngành hàng chính (Cấp 1)
                </div>
                <div className="text-lg font-black text-slate-800">
                  {categories.filter(c => !c.parentId).length} ngành hàng{' '}
                  <span className="text-xs font-semibold text-[#248277]">
                    ({categories.filter(c => c.parentId != null).length} danh mục con)
                  </span>
                </div>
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

          {/* BẬC 1: CHỈ HIỂN THỊ CÁC NGÀNH HÀNG CHÍNH (CẤP 1) - BẤM VÀO MỚI HIỆN CÁC DANH MỤC CON BÊN TRONG */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {loading ? (
              <div className="col-span-full py-12 text-center text-slate-400">
                Đang tải danh mục mỹ phẩm...
              </div>
            ) : (
              categories.filter(c => !c.parentId).map((c) => {
                const count = getProductCount(c.categoryId);
                const subCats = categories.filter(sc => Number(sc.parentId) === Number(c.categoryId));
                return (
                  <div
                    key={c.categoryId}
                    onClick={() => {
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
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                            {subCats.length} danh mục con
                          </span>
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-forest-50 text-forest-900 border border-forest-200">
                            {count} sản phẩm
                          </span>
                        </div>
                      </div>

                      <h3 className="font-bold text-slate-900 text-sm group-hover:text-forest-700 transition-colors flex items-center justify-between">
                        <span>{c.categoryName}</span>
                        <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-forest-600 group-hover:translate-x-1 transition-all" />
                      </h3>

                      <div className="mt-1.5 mb-1.5">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                          Ngành hàng chính (Cấp 1)
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {c.description || 'Chưa có mô tả chi tiết cho ngành hàng này.'}
                      </p>

                      {subCats.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap gap-1.5">
                          {subCats.map((sc) => (
                            <span
                              key={sc.categoryId}
                              className="text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-[#F0FAF5] text-[#036666] border border-[#BDEFD4]"
                            >
                              {sc.categoryName}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-4 mt-4 border-t border-forest-100/60 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-forest-700 group-hover:underline flex items-center gap-1">
                        <span>Bấm để mở {subCats.length} danh mục con</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => openEditModal(c, e)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#036666] bg-[#E8F8F0] hover:bg-[#D1F2E1] rounded-lg transition-colors cursor-pointer"
                          title="Chỉnh sửa ngành hàng chính (Ngành hàng cấp 1 chỉ cho phép chỉnh sửa, không xóa)"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Chỉnh sửa</span>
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

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Tên danh mục phân loại <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.categoryName}
              onChange={(e) => setFormData({ ...formData, categoryName: e.target.value })}
              placeholder="Nhập tên danh mục phân loại"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277] font-medium"
            />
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
                    {cat.categoryName}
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
