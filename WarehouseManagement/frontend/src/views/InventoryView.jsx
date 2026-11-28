import React, { useState, useEffect } from 'react';
import {
  Boxes,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Layers,
  Calendar,
  ArrowDownToLine,
  ArrowUpFromLine,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Package,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { warehouseService } from '../services/warehouseService';
import CustomSelect from '../components/CustomSelect';

export default function InventoryView({ onNavigate }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [keyword, setKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [stockStatusFilter, setStockStatusFilter] = useState('all'); // all, in_stock, low_stock, out_of_stock, inactive

  // Accordion open product batch rows: Set of productIds
  const [expandedProductIds, setExpandedProductIds] = useState(new Set());

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes, batchRes] = await Promise.all([
        warehouseService.getProducts(),
        warehouseService.getCategories(),
        warehouseService.getBatches()
      ]);
      setProducts(prodRes.products || []);
      setCategories(catRes.categories || []);
      setBatches(batchRes.batches || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (productId) => {
    setExpandedProductIds(prev => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });
  };

  const expandAll = () => {
    setExpandedProductIds(new Set(products.map(p => p.productId)));
  };

  const collapseAll = () => {
    setExpandedProductIds(new Set());
  };

  // Helper tính toán trạng thái tồn kho
  const getStockStatus = (p) => {
    if (p.status === 'INACTIVE') {
      return { key: 'inactive', label: 'Ngừng bán', color: 'bg-slate-100 text-slate-600 border-slate-200' };
    }
    const qty = p.stockQuantity != null ? p.stockQuantity : 0;
    if (qty === 0) {
      return { key: 'out_of_stock', label: 'Hết hàng', color: 'bg-rose-100 text-rose-700 border-rose-200' };
    }
    const min = p.minStock != null ? p.minStock : 10;
    if (qty <= min) {
      return { key: 'low_stock', label: 'Sắp hết hàng', color: 'bg-amber-100 text-amber-800 border-amber-200' };
    }
    return { key: 'in_stock', label: 'Còn hàng', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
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

  // Lọc sản phẩm
  const filteredProducts = products.filter(p => {
    const statusInfo = getStockStatus(p);

    if (stockStatusFilter !== 'all' && statusInfo.key !== stockStatusFilter) {
      return false;
    }
    if (selectedCategory && !isProductInCategory(p, selectedCategory)) {
      return false;
    }
    if (keyword.trim()) {
      const q = keyword.toLowerCase().trim();
      const matchName = p.productName?.toLowerCase().includes(q);
      const matchSku = p.sku?.toLowerCase().includes(q);
      return matchName || matchSku;
    }
    return true;
  });

  // Thống kê tổng hợp
  const totalProducts = products.length;
  const totalStockQty = products.reduce((acc, p) => acc + (p.stockQuantity || 0), 0);
  const outOfStockCount = products.filter(p => p.status === 'ACTIVE' && (p.stockQuantity || 0) === 0).length;
  const lowStockCount = products.filter(p => p.status === 'ACTIVE' && (p.stockQuantity || 0) > 0 && (p.stockQuantity || 0) <= (p.minStock || 10)).length;
  const expiringBatchesCount = batches.filter(b => b.daysUntilExpiry <= 60 && b.daysUntilExpiry >= 0 && (b.quantity || 0) > 0).length;
  const expiredBatchesCount = batches.filter(b => b.daysUntilExpiry < 0 && (b.quantity || 0) > 0).length;

  const formatVND = (num) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num || 0);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2F5EA] pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#248277] to-[#358F80] flex items-center justify-center text-white shadow-md shadow-[#248277]/25">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#036666] tracking-tight">
                Tồn Kho Sản Phẩm
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Theo dõi tồn kho thực tế và hạn sử dụng theo từng lô sản xuất
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => onNavigate && onNavigate('imports')}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#248277] to-[#358F80] text-white font-bold text-xs shadow-md shadow-[#248277]/20 hover:opacity-95 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowDownToLine className="w-3.5 h-3.5" />
            <span>Lập phiếu nhập kho</span>
          </button>
          <button
            onClick={() => onNavigate && onNavigate('exports')}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#248277] text-[#036666] font-bold text-xs hover:bg-[#F0FAF5] transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <ArrowUpFromLine className="w-3.5 h-3.5 text-[#248277]" />
            <span>Lập phiếu xuất kho</span>
          </button>
          <button
            onClick={() => onNavigate && onNavigate('batches')}
            className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-bold text-xs hover:bg-amber-100 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <CalendarClock className="w-3.5 h-3.5 text-amber-600" />
            <span>Kiểm soát FEFO ({expiringBatchesCount + expiredBatchesCount})</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-[#E2F5EA] shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Tổng mặt hàng</span>
            <Package className="w-4 h-4 text-[#248277]" />
          </div>
          <p className="text-2xl font-black text-slate-900">{totalProducts}</p>
          <p className="text-[11px] text-[#248277] font-medium mt-1">Trong danh mục kho</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E2F5EA] shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Tổng số lượng tồn</span>
            <Boxes className="w-4 h-4 text-[#358F80]" />
          </div>
          <p className="text-2xl font-black text-[#036666]">{totalStockQty.toLocaleString()}</p>
          <p className="text-[11px] text-slate-500 font-medium mt-1">Chai / Hộp / Thỏi thực tế</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E2F5EA] shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Hết hàng</span>
            <AlertCircle className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-black text-rose-600">{outOfStockCount}</p>
          <p className="text-[11px] text-rose-500 font-medium mt-1">Mặt hàng cần nhập thêm</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E2F5EA] shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Sắp hết / Cận date</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-600">{lowStockCount + expiringBatchesCount}</p>
          <p className="text-[11px] text-amber-600 font-medium mt-1">{expiringBatchesCount} lô cận date (&le; 60 ngày)</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-[#E2F5EA] shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm theo tên mỹ phẩm, mã SKU..."
            className="w-full pl-9 pr-4 py-2 bg-[#F8FCF9] border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277] transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {/* Category Filter */}
          <div className="w-48">
            <CustomSelect
              value={selectedCategory}
              onChange={setSelectedCategory}
              options={[
                { value: '', label: 'Tất cả ngành hàng' },
                ...categories.map(c => ({ value: String(c.categoryId), label: c.categoryName }))
              ]}
              placeholder="Ngành hàng..."
              rounded="rounded-xl"
            />
          </div>

          {/* Stock Status Filter */}
          <div className="w-44">
            <CustomSelect
              value={stockStatusFilter}
              onChange={setStockStatusFilter}
              options={[
                { value: 'all', label: 'Tất cả trạng thái' },
                { value: 'in_stock', label: 'Còn hàng' },
                { value: 'low_stock', label: 'Sắp hết hàng' },
                { value: 'out_of_stock', label: 'Hết hàng' },
                { value: 'inactive', label: 'Ngừng bán' }
              ]}
              placeholder="Tình trạng tồn..."
              rounded="rounded-xl"
            />
          </div>

          <div className="flex items-center gap-1.5 ml-auto">
            <button
              onClick={expandAll}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-600 hover:bg-[#F0FAF5] hover:text-[#036666] transition-colors cursor-pointer"
            >
              Mở rộng tất cả lô
            </button>
            <button
              onClick={collapseAll}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-600 hover:bg-[#F0FAF5] hover:text-[#036666] transition-colors cursor-pointer"
            >
              Thu gọn
            </button>
          </div>
        </div>
      </div>

      {/* Main Inventory Table */}
      <div className="bg-white rounded-2xl border border-[#E2F5EA] shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-slate-400 text-xs font-medium">
            Đang tải dữ liệu tồn kho sản phẩm & các lô hàng...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-xs">
            Không tìm thấy sản phẩm nào khớp với bộ lọc.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F7FCF9] border-b border-[#E2F5EA] text-[#036666] uppercase text-[10px] font-bold tracking-wider">
                  <th className="py-3 px-4 w-12 text-center">Lô</th>
                  <th className="py-3 px-4">Sản Phẩm Mỹ Phẩm</th>
                  <th className="py-3 px-3">Ngành Hàng</th>
                  <th className="py-3 px-3 text-center">ĐVT</th>
                  <th className="py-3 px-3 text-center">Tồn Kho Hiện Tại</th>
                  <th className="py-3 px-3 text-center">Tồn Tối Thiểu (Min)</th>
                  <th className="py-3 px-3 text-center">Tình Trạng Hàng</th>
                  <th className="py-3 px-4 text-center">Chi Tiết Lô & HSD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2F5EA]">
                {filteredProducts.map((p) => {
                  const statusInfo = getStockStatus(p);
                  const isExpanded = expandedProductIds.has(p.productId);
                  const productBatches = batches.filter(b => Number(b.productId) === Number(p.productId) && (Number(b.quantity) || 0) > 0);
                  const hasBatches = productBatches.length > 0;
                  const totalBatchQty = productBatches.reduce((acc, b) => acc + (b.quantity || 0), 0);

                  return (
                    <React.Fragment key={p.productId}>
                      <tr className={`hover:bg-[#F0FAF5]/60 transition-colors ${isExpanded ? 'bg-[#F2FCF6]/80' : ''}`}>
                        {/* Expand toggle */}
                        <td className="py-3.5 px-4 text-center">
                          {hasBatches ? (
                            <button
                              onClick={() => toggleExpand(p.productId)}
                              className="p-1 rounded-lg hover:bg-slate-200/60 text-slate-500 transition-colors cursor-pointer"
                              title={isExpanded ? "Thu gọn lô hàng" : "Xem các lô hàng"}
                            >
                              {isExpanded ? <ChevronUp className="w-4 h-4 text-[#248277]" /> : <ChevronDown className="w-4 h-4" />}
                            </button>
                          ) : (
                            <span className="text-slate-300">-</span>
                          )}
                        </td>

                        {/* Product Info */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#E8F8F0] to-[#C6F1DA] flex items-center justify-center text-[#036666] font-bold text-sm shrink-0 border border-[#BDEFD4]">
                              💄
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 leading-snug">{p.productName}</p>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="font-mono text-[10px] text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded font-semibold">
                                  {p.sku}
                                </span>
                                {p.brand && (
                                  <span className="text-[10px] text-slate-400">
                                    • {p.brand}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-3.5 px-3 font-medium text-slate-600">
                          {p.parentCategoryName && p.parentCategoryName !== p.categoryName ? (
                            <div className="flex flex-col">
                              <span className="text-[10px] text-slate-400 font-semibold">{p.parentCategoryName}</span>
                              <span className="font-bold text-slate-700">{p.categoryName}</span>
                            </div>
                          ) : (
                            <span className="font-bold text-slate-700">{p.categoryName || 'Mỹ phẩm'}</span>
                          )}
                        </td>

                        {/* Unit */}
                        <td className="py-3.5 px-3 text-center text-slate-600 font-semibold">
                          {p.unit || 'Chai'}
                        </td>

                        {/* Stock Quantity */}
                        <td className="py-3.5 px-3 text-center">
                          <div className="inline-flex flex-col items-center">
                            <span className={`text-sm font-black px-2.5 py-0.5 rounded-full ${
                              p.status === 'INACTIVE'
                                ? 'bg-slate-100 text-slate-500 border border-slate-200'
                                : p.stockQuantity === 0
                                ? 'bg-rose-100 text-rose-700 border border-rose-200 font-bold'
                                : p.stockQuantity <= (p.minStock || 10)
                                ? 'bg-amber-100 text-amber-800 border border-amber-200 font-bold animate-pulse'
                                : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            }`}>
                              {p.stockQuantity} {p.unit || 'Chai'}
                            </span>
                            {hasBatches && (
                              <span className="text-[10px] text-slate-400 mt-0.5">
                                Khớp theo {productBatches.length} lô: {totalBatchQty}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Min */}
                        <td className="py-3.5 px-3 text-center font-medium text-slate-500 text-[11px]">
                          <span className="text-amber-700 font-bold">Min: {p.minStock || 10}</span>
                        </td>

                        {/* Stock Status Badge */}
                        <td className="py-3.5 px-3 text-center">
                          <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border ${statusInfo.color}`}>
                            {statusInfo.key === 'in_stock' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                            {statusInfo.key === 'low_stock' && <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                            {statusInfo.key === 'out_of_stock' && <XCircle className="w-3.5 h-3.5 text-rose-600" />}
                            {statusInfo.key === 'inactive' && <span className="w-2 h-2 rounded-full bg-slate-400 mr-0.5"></span>}
                            <span>{statusInfo.label}</span>
                          </span>
                        </td>

                        {/* Batch Summary & Toggle Action */}
                        <td className="py-3.5 px-4 text-center">
                          {hasBatches ? (
                            <button
                              type="button"
                              onClick={() => toggleExpand(p.productId)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                                isExpanded
                                  ? 'bg-[#248277] text-white shadow-xs'
                                  : 'bg-[#F0FAF5] text-[#036666] border border-[#BDEFD4] hover:bg-[#E2F5EA]'
                              }`}
                            >
                              <span>{productBatches.length} Lô hàng</span>
                              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">Chưa nhập lô hàng</span>
                          )}
                        </td>
                      </tr>

                      {/* EXPANDED ACCORDION: BẢNG CÁC LÔ HÀNG THUỘC SẢN PHẨM NÀY */}
                      {isExpanded && (
                        <tr className="bg-gradient-to-b from-[#F2FCF6] to-white">
                          <td colSpan={8} className="p-4 pl-12 pr-6 border-b border-[#BDEFD4]">
                            <div className="bg-white rounded-xl border border-[#BDEFD4] p-4 shadow-sm space-y-3">
                              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                                <div className="flex items-center gap-2">
                                  <CalendarClock className="w-4 h-4 text-[#248277]" />
                                  <span className="font-extrabold text-xs text-[#036666]">
                                    Chi tiết các lô hàng của: {p.productName} (Mã SKU: {p.sku})
                                  </span>
                                </div>
                                <span className="text-[11px] text-slate-500 font-medium">
                                  Xuất kho ưu tiên theo hạn sử dụng (FEFO)
                                </span>
                              </div>

                              <div className="overflow-x-auto">
                                <table className="w-full text-xs">
                                  <thead>
                                    <tr className="bg-slate-50 text-slate-600 font-bold text-[10px] uppercase border-b border-slate-200">
                                      <th className="py-2 px-3">Mã Số Lô</th>
                                      <th className="py-2 px-3 text-center">Ngày Sản Xuất (MFG)</th>
                                      <th className="py-2 px-3 text-center">Hạn Sử Dụng (EXP)</th>
                                      <th className="py-2 px-3 text-center">Số Lượng Tồn Theo Lô</th>
                                      <th className="py-2 px-3 text-center">Thời Gian Còn Hạn</th>
                                      <th className="py-2 px-3 text-center">Trạng Thái Hạn</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {productBatches
                                      .sort((a, b) => new Date(a.expiryDate || '2099-12-31') - new Date(b.expiryDate || '2099-12-31'))
                                      .map((b) => {
                                        const isExpired = b.daysUntilExpiry < 0;
                                        const isExpiringSoon = b.daysUntilExpiry >= 0 && b.daysUntilExpiry <= 60;

                                        return (
                                          <tr key={b.batchId} className="hover:bg-slate-50/70">
                                            <td className="py-2.5 px-3 font-mono font-bold text-slate-800">
                                              {b.batchCode}
                                            </td>
                                            <td className="py-2.5 px-3 text-center text-slate-600 font-mono">
                                              {b.manufactureDate || 'N/A'}
                                            </td>
                                            <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-800">
                                              {b.expiryDate || 'N/A'}
                                            </td>
                                            <td className="py-2.5 px-3 text-center">
                                              <span className="font-extrabold text-xs px-2 py-0.5 rounded-md bg-[#F0FAF5] text-[#036666] border border-[#BDEFD4]">
                                                {b.quantity} {p.unit || 'Chai'}
                                              </span>
                                            </td>
                                            <td className="py-2.5 px-3 text-center">
                                              {isExpired ? (
                                                <span className="text-rose-600 font-bold text-[11px]">
                                                  Quá hạn {Math.abs(b.daysUntilExpiry)} ngày
                                                </span>
                                              ) : isExpiringSoon ? (
                                                <span className="text-amber-600 font-bold text-[11px]">
                                                  Còn {b.daysUntilExpiry} ngày
                                                </span>
                                              ) : (
                                                <span className="text-emerald-700 font-medium text-[11px]">
                                                  Còn {b.daysUntilExpiry} ngày
                                                </span>
                                              )}
                                            </td>
                                            <td className="py-2.5 px-3 text-center">
                                              {isExpired ? (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
                                                  <XCircle className="w-3 h-3 text-rose-600" />
                                                  <span>Hết hạn (Cấm bán)</span>
                                                </span>
                                              ) : isExpiringSoon ? (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                                                  <AlertTriangle className="w-3 h-3 text-amber-600" />
                                                  <span>Cận date</span>
                                                </span>
                                              ) : (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                                  <span>Còn hạn tốt</span>
                                                </span>
                                              )}
                                            </td>
                                          </tr>
                                        );
                                      })}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
