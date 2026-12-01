import React, { useState, useEffect } from 'react';
import {
  CalendarClock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Search,
  ArrowRight,
  ArrowDownToLine,
  Boxes,
  ShieldCheck,
  Package,
  Layers,
  Clock,
  EyeOff
} from 'lucide-react';
import { warehouseService } from '../services/warehouseService';

export default function BatchesView({ onNavigateToExport, initialStatusFilter = 'ALL', onClearStatusFilter }) {
  const [batches, setBatches] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter || 'ALL'); // ALL, EXPIRING_SOON, EXPIRED, VALID
  const [keyword, setKeyword] = useState('');

  // Lọc theo thời gian & Sắp xếp thứ tự (Tiêu chí 8)
  const [timeFilter, setTimeFilter] = useState('ALL'); // ALL, EXPIRED, WITHIN_30, WITHIN_90, VALID_LONG
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortOrder, setSortOrder] = useState('FEFO'); // FEFO, EXPIRY_DESC, MFG_DESC, QTY_DESC, QTY_ASC

  useEffect(() => {
    if (initialStatusFilter) {
      setStatusFilter(initialStatusFilter);
    }
  }, [initialStatusFilter]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [batchRes, prodRes] = await Promise.all([
        warehouseService.getBatches(),
        warehouseService.getProducts()
      ]);
      setBatches(batchRes.batches || []);
      setProducts(prodRes.products || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Cập nhật lại thời gian ở kiểm soát lô để trạng thái luôn chuẩn xác thời gian thực (Tiêu chí 5)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const allEnrichedBatches = batches.map(b => {
    if (!b.expiryDate) {
      return { ...b, daysUntilExpiry: 9999, expiryStatus: 'VALID' };
    }
    const exp = new Date(b.expiryDate);
    exp.setHours(0, 0, 0, 0);
    const diffDays = Math.round((exp - today) / (1000 * 60 * 60 * 24));
    let status = 'VALID';
    if (diffDays < 0) status = 'EXPIRED';
    else if (diffDays <= 90) status = 'EXPIRING_SOON';
    return {
      ...b,
      daysUntilExpiry: diffDays,
      expiryStatus: status
    };
  });

  // Lô còn hàng (> 0) hiển thị mặc định; lô đã xuất hết (0 ĐVT) tự động ẩn sang tab "Lô đã ẩn" (không xóa mất dữ liệu lô)
  const enrichedBatches = allEnrichedBatches.filter(b => (Number(b.quantity) || 0) > 0);
  const hiddenBatches = allEnrichedBatches.filter(b => (Number(b.quantity) || 0) <= 0);

  const sourceListForTab = statusFilter === 'HIDDEN' ? hiddenBatches : enrichedBatches;

  const filteredBatches = sourceListForTab.filter((b) => {
    const matchStatus =
      statusFilter === 'ALL' ||
      statusFilter === 'HIDDEN' ||
      b.expiryStatus === statusFilter ||
      (statusFilter === 'EXPIRING_SOON' && (b.expiryStatus === 'EXPIRING_SOON' || b.expiryStatus === 'EXPIRED'));

    const matchKeyword =
      !keyword ||
      (b.productName && b.productName.toLowerCase().includes(keyword.toLowerCase())) ||
      (b.batchCode && b.batchCode.toLowerCase().includes(keyword.toLowerCase())) ||
      (b.sku && b.sku.toLowerCase().includes(keyword.toLowerCase()));

    // Lọc theo khoảng ngày từ... đến...
    let matchDateRange = true;
    if (startDate && b.expiryDate) {
      matchDateRange = matchDateRange && (b.expiryDate >= startDate);
    }
    if (endDate && b.expiryDate) {
      matchDateRange = matchDateRange && (b.expiryDate <= endDate);
    }

    // Lọc nhanh theo mốc thời gian
    let matchTime = true;
    if (timeFilter === 'EXPIRED') matchTime = b.daysUntilExpiry < 0;
    else if (timeFilter === 'WITHIN_30') matchTime = b.daysUntilExpiry >= 0 && b.daysUntilExpiry <= 30;
    else if (timeFilter === 'WITHIN_90') matchTime = b.daysUntilExpiry >= 0 && b.daysUntilExpiry <= 90;
    else if (timeFilter === 'VALID_LONG') matchTime = b.daysUntilExpiry > 90;

    return matchStatus && matchKeyword && matchDateRange && matchTime;
  });

  // Sắp xếp danh sách lô hàng theo thứ tự (Tiêu chí 8)
  const sortedBatches = [...filteredBatches].sort((a, b) => {
    if (sortOrder === 'FEFO') {
      // HSD tăng dần (Hạn gần nhất lên đầu để ưu tiên xuất)
      return new Date(a.expiryDate || '2099-12-31') - new Date(b.expiryDate || '2099-12-31');
    }
    if (sortOrder === 'EXPIRY_DESC') {
      return new Date(b.expiryDate || '1970-01-01') - new Date(a.expiryDate || '1970-01-01');
    }
    if (sortOrder === 'MFG_DESC') {
      return new Date(b.manufactureDate || '1970-01-01') - new Date(a.manufactureDate || '1970-01-01');
    }
    if (sortOrder === 'QTY_DESC') {
      return (b.quantity || 0) - (a.quantity || 0);
    }
    if (sortOrder === 'QTY_ASC') {
      return (a.quantity || 0) - (b.quantity || 0);
    }
    return 0;
  });

  // Thống kê số lượng sản phẩm theo lô & cận date
  const totalBatchesCount = enrichedBatches.length;
  const totalBatchProducts = enrichedBatches.reduce((sum, b) => sum + (b.quantity || 0), 0);

  const expiringBatches = enrichedBatches.filter(b => b.expiryStatus === 'EXPIRING_SOON');
  const expiringProductsCount = expiringBatches.reduce((sum, b) => sum + (b.quantity || 0), 0);

  const expiredBatches = enrichedBatches.filter(b => b.expiryStatus === 'EXPIRED');
  const expiredProductsCount = expiredBatches.reduce((sum, b) => sum + (b.quantity || 0), 0);

  const validBatches = enrichedBatches.filter(b => b.expiryStatus === 'VALID');
  const validProductsCount = validBatches.reduce((sum, b) => sum + (b.quantity || 0), 0);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2F5EA] pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#036666] tracking-tight flex items-center gap-2">
            <CalendarClock className="w-6 h-6 text-amber-600" />
            <span>Kiểm Soát Lô Hàng & Hạn Dùng</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Theo dõi hạn sử dụng và số lượng tồn theo từng lô sản xuất
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {onNavigateToExport && (
            <button
              onClick={() => onNavigateToExport('imports')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#248277] to-[#358F80] text-white text-xs font-bold shadow-md shadow-[#248277]/20 hover:opacity-95 transition-all cursor-pointer"
            >
              <ArrowDownToLine className="w-3.5 h-3.5" />
              <span>Nhập hàng (Thêm lô mới)</span>
            </button>
          )}

          {onNavigateToExport && (
            <button
              onClick={() => onNavigateToExport('exports')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-md shadow-amber-600/20 transition-all cursor-pointer"
            >
              <span>Xuất kho FEFO</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Thống kê tồn kho theo Lô & Cận date */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-[#E2F5EA] shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Tổng Lô Hàng</span>
            <Boxes className="w-4 h-4 text-[#248277]" />
          </div>
          <p className="text-2xl font-black text-slate-900">{totalBatchesCount}</p>
          <p className="text-[11px] text-[#248277] font-semibold mt-1">
            Tổng tồn: <strong>{totalBatchProducts}</strong> sản phẩm
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E2F5EA] shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Cận Date (&le; 60 ngày)</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-600">{expiringBatches.length}</p>
          <p className="text-[11px] text-amber-700 font-semibold mt-1">
            Còn tồn: <strong>{expiringProductsCount}</strong> sản phẩm
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E2F5EA] shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Đã Hết Hạn</span>
            <XCircle className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-black text-rose-600">{expiredBatches.length}</p>
          <p className="text-[11px] text-rose-700 font-semibold mt-1">
            Tồn hủy: <strong>{expiredProductsCount}</strong> sản phẩm
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E2F5EA] shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Còn Hạn An Toàn</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-emerald-700">{validBatches.length}</p>
          <p className="text-[11px] text-emerald-700 font-semibold mt-1">
            Tồn tốt: <strong>{validProductsCount}</strong> sản phẩm
          </p>
        </div>
      </div>

      {/* Alert Filter Banner */}
      {statusFilter === 'EXPIRING_SOON' && (
        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between gap-3 text-xs text-amber-900 shadow-xs animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Đang lọc: <strong>Lô cận date và quá hạn ({filteredBatches.length})</strong>
            </span>
          </div>
          <button
            onClick={() => {
              setStatusFilter('ALL');
              if (onClearStatusFilter) onClearStatusFilter();
            }}
            className="px-3 py-1 bg-white hover:bg-amber-100 text-amber-800 font-bold rounded-xl border border-amber-200 transition-colors shadow-2xs cursor-pointer shrink-0"
          >
            ✕ Hiển thị tất cả
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo số lô, SKU, tên sản phẩm..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
          />
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              statusFilter === 'ALL'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Tất cả ({enrichedBatches.length})
          </button>
          <button
            onClick={() => setStatusFilter('EXPIRING_SOON')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer ${
              statusFilter === 'EXPIRING_SOON'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
            }`}
          >
            <AlertTriangle className="w-3 h-3" />
            <span>Cận date ({expiringBatches.length})</span>
          </button>
          <button
            onClick={() => setStatusFilter('EXPIRED')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer ${
              statusFilter === 'EXPIRED'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
            }`}
          >
            <XCircle className="w-3 h-3" />
            <span>Hết hạn ({expiredBatches.length})</span>
          </button>
          <button
            onClick={() => setStatusFilter('VALID')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer ${
              statusFilter === 'VALID'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            <CheckCircle2 className="w-3 h-3" />
            <span>Còn hạn ({validBatches.length})</span>
          </button>
          <button
            onClick={() => setStatusFilter('HIDDEN')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer ${
              statusFilter === 'HIDDEN'
                ? 'bg-slate-700 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
            }`}
            title="Tra cứu các lô đã xuất hết hàng (tồn = 0) được tự động ẩn để bảo toàn lịch sử lô"
          >
            <EyeOff className="w-3 h-3" />
            <span>Lô đã ẩn / Hết tồn ({hiddenBatches.length})</span>
          </button>
        </div>
      </div>

      {statusFilter === 'HIDDEN' && (
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 text-xs text-slate-700 shadow-xs animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <EyeOff className="w-4 h-4 text-slate-500 shrink-0" />
            <span>
              Đang xem <strong>Lô đã ẩn ({filteredBatches.length})</strong> — Các lô đã xuất hết tồn kho (<strong>0 ĐVT</strong>) được tự động ẩn khỏi danh sách đang bán nhưng vẫn lưu giữ nguyên vẹn để tra cứu & đối chiếu chứng từ.
            </span>
          </div>
          <button
            onClick={() => setStatusFilter('ALL')}
            className="px-3 py-1 bg-white hover:bg-slate-100 text-slate-700 font-bold rounded-xl border border-slate-200 transition-colors cursor-pointer shrink-0"
          >
            Quay lại lô đang tồn
          </button>
        </div>
      )}

      {/* Bộ lọc theo thời gian & Sắp xếp thứ tự (Yêu cầu 8) */}
      <div className="bg-[#F0FAF5] p-3.5 rounded-2xl border border-[#BDEFD4] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-[#036666] flex items-center gap-1">
            <CalendarClock className="w-3.5 h-3.5" />
            Lọc theo HSD:
          </span>
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#248277]/20"
          >
            <option value="ALL">Tất cả thời gian</option>
            <option value="EXPIRED">Đã hết hạn (&lt; 0 ngày)</option>
            <option value="WITHIN_30">Cận hạn trong 30 ngày</option>
            <option value="WITHIN_90">Cận hạn trong 90 ngày (FEFO)</option>
            <option value="VALID_LONG">Còn hạn dài (&gt; 90 ngày)</option>
          </select>

          <span className="text-slate-400 font-medium ml-2">Từ:</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-700"
          />
          <span className="text-slate-400 font-medium">Đến:</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-700"
          />
          {(startDate || endDate || timeFilter !== 'ALL') && (
            <button
              onClick={() => { setStartDate(''); setEndDate(''); setTimeFilter('ALL'); }}
              className="text-xs text-rose-600 font-semibold hover:underline cursor-pointer ml-1"
            >
              ✕ Xóa lọc ngày
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="font-bold text-[#036666]">Sắp xếp:</span>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#036666] focus:outline-none focus:ring-2 focus:ring-[#248277]/20"
          >
            <option value="FEFO">⚡ HSD gần nhất trước (FEFO)</option>
            <option value="EXPIRY_DESC">⏳ HSD xa nhất trước</option>
            <option value="MFG_DESC">📅 Ngày SX mới nhất</option>
            <option value="QTY_DESC">📦 Tồn kho nhiều nhất</option>
            <option value="QTY_ASC">📦 Tồn kho ít nhất</option>
          </select>
        </div>
      </div>

      {/* Batches Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7FCF9] text-[#036666] font-bold uppercase tracking-wider border-b border-[#E2F5EA] text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Số Lô (Lot Number)</th>
                <th className="py-3.5 px-3">Sản phẩm mỹ phẩm</th>
                <th className="py-3.5 px-3">Mã SKU</th>
                <th className="py-3.5 px-3 text-center">Số Lượng Còn Theo Lô</th>
                <th className="py-3.5 px-3 text-center">Ngày SX (MFG)</th>
                <th className="py-3.5 px-3 text-center">Hạn dùng (EXP)</th>
                <th className="py-3.5 px-3 text-center">Thời gian còn lại</th>
                <th className="py-3.5 px-4 text-center">Trạng thái HSD & Bán Hàng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2F5EA]">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-10 text-center text-slate-400">
                    Đang tải danh sách lô hàng...
                  </td>
                </tr>
              ) : sortedBatches.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-10 text-center text-slate-400">
                    Không có lô hàng nào phù hợp với điều kiện tìm kiếm.
                  </td>
                </tr>
              ) : (
                sortedBatches.map((b) => {
                    const prod = products.find(p => p.productId === b.productId);
                    const unit = prod?.unit || 'Chai';

                    let badge = null;
                    if ((Number(b.quantity) || 0) <= 0) {
                      badge = (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg">
                          <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                          <span>Đã ẩn (Hết tồn)</span>
                        </span>
                      );
                    } else if (b.expiryStatus === 'EXPIRED') {
                      badge = (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-lg">
                          <XCircle className="w-3.5 h-3.5 text-rose-600" />
                          <span>Hết hạn</span>
                        </span>
                      );
                    } else if (b.expiryStatus === 'EXPIRING_SOON') {
                      badge = (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                          <span>Cận date ({b.daysUntilExpiry} ngày)</span>
                        </span>
                      );
                    } else {
                      badge = (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Còn hạn ({b.daysUntilExpiry} ngày)</span>
                        </span>
                      );
                    }

                    return (
                      <tr key={b.batchId} className="hover:bg-[#F0FAF5]/60 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                          <span className="bg-[#E8F8F0] text-[#036666] border border-[#BDEFD4] px-2 py-1 rounded-md">
                            {b.batchCode}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 font-semibold text-slate-900">
                          {b.productName}
                        </td>
                        <td className="py-3.5 px-3 font-mono text-[11px] text-slate-500">
                          {b.sku}
                        </td>
                        {/* Cột số lượng còn lại theo lô */}
                        <td className="py-3.5 px-3 text-center">
                          <span className="font-black text-xs px-2.5 py-1 rounded-full bg-[#F0FAF5] text-[#036666] border border-[#BDEFD4] shadow-2xs">
                            {b.quantity} {unit}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-center text-slate-600 font-mono">
                          {b.manufactureDate || 'N/A'}
                        </td>
                        <td className="py-3.5 px-3 text-center font-bold text-slate-900 font-mono">
                          {b.expiryDate}
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          {b.daysUntilExpiry !== null ? (
                            b.daysUntilExpiry < 0 ? (
                              <span className="text-rose-600 font-bold">
                                Quá hạn {Math.abs(b.daysUntilExpiry)} ngày
                              </span>
                            ) : (
                              <span className="text-slate-700 font-medium">
                                Còn {b.daysUntilExpiry} ngày
                              </span>
                            )
                          ) : (
                            'N/A'
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {badge}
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
  );
}
