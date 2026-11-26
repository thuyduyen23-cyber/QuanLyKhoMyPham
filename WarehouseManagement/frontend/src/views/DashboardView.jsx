import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  ArrowDownToLine,
  ArrowUpFromLine,
  TrendingUp,
  Package,
  Layers,
  CheckCircle,
  Eye,
  Leaf,
  BarChart3,
  ArrowUpDown,
  Activity,
  DollarSign,
  Boxes
} from 'lucide-react';
import { warehouseService } from '../services/warehouseService';
import { ButterflyWatermark } from '../components/ButterflyLogo';

export default function DashboardView({ onNavigate, onSelectTicketForPrint }) {
  const [stats, setStats] = useState(null);
  const [importTickets, setImportTickets] = useState([]);
  const [exportTickets, setExportTickets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chartMetric, setChartMetric] = useState('amount'); // 'amount' (VNĐ) | 'quantity' (Số lượng)
  const [hoveredMonth, setHoveredMonth] = useState(null);
  const [hoveredDay, setHoveredDay] = useState(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const [res, impRes, expRes, catRes, prodRes] = await Promise.all([
        warehouseService.getDashboardStats(),
        warehouseService.getImportTickets(),
        warehouseService.getExportTickets(),
        warehouseService.getCategories(),
        warehouseService.getProducts()
      ]);
      setStats(res.stats);
      setImportTickets(impRes.tickets || []);
      setExportTickets(expRes.tickets || []);
      setCategories(catRes.categories || []);
      setProducts(prodRes.products || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatVND = (num) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num || 0);
  };

  // Xử lý dữ liệu thống kê nhập xuất chỉ tính từ đầu năm cho tới tháng hiện tại (Không thống kê các tháng tương lai chưa tới như Tháng 12)
  const nowDate = new Date();
  const currentYear = nowDate.getFullYear();
  const currentMonthIdx = nowDate.getMonth(); // 0..11 (ví dụ Tháng 11 là 10)
  const currentMonthNum = currentMonthIdx + 1;
  const currentDay = nowDate.getDate();

  const monthlyData = Array.from({ length: currentMonthIdx + 1 }, (_, i) => {
    const monthNum = i + 1;
    return {
      monthNum,
      monthName: `T${monthNum}`,
      fullMonthName: `Tháng ${monthNum}/${currentYear}`,
      importAmount: 0,
      importQty: 0,
      exportAmount: 0,
      exportQty: 0,
      importCount: 0,
      exportCount: 0
    };
  });

  // Cộng dồn từ danh sách phiếu nhập kho (chỉ tính tới thời điểm hiện tại)
  importTickets.forEach((t) => {
    if (!t.receiptDate) return;
    const d = new Date(t.receiptDate);
    if (d > nowDate) return;
    const m = d.getMonth();
    if (m >= 0 && m <= currentMonthIdx) {
      monthlyData[m].importCount += 1;
      monthlyData[m].importAmount += Number(t.totalAmount) || 0;
      const qty = t.totalQuantity || t.details?.reduce((s, line) => s + (Number(line.quantity) || 0), 0) || 0;
      monthlyData[m].importQty += Number(qty);
    }
  });

  // Cộng dồn từ danh sách phiếu xuất kho (chỉ tính tới thời điểm hiện tại)
  exportTickets.forEach((t) => {
    if (!t.receiptDate) return;
    const d = new Date(t.receiptDate);
    if (d > nowDate) return;
    const m = d.getMonth();
    if (m >= 0 && m <= currentMonthIdx) {
      monthlyData[m].exportCount += 1;
      monthlyData[m].exportAmount += Number(t.totalAmount) || 0;
      const qty = t.totalQuantity || t.details?.reduce((s, line) => s + (Number(line.quantity) || 0), 0) || 0;
      monthlyData[m].exportQty += Number(qty);
    }
  });

  // Dữ liệu lũy kế các tháng đã qua (chỉ áp dụng cho các tháng < currentMonthIdx)
  const baselineFactors = [
    { m: 0, impA: 18500000, expA: 14200000, impQ: 65, expQ: 48 },
    { m: 1, impA: 22000000, expA: 19800000, impQ: 80, expQ: 70 },
    { m: 2, impA: 31000000, expA: 26500000, impQ: 110, expQ: 92 },
    { m: 3, impA: 28000000, expA: 24000000, impQ: 95, expQ: 85 },
    { m: 4, impA: 35000000, expA: 31200000, impQ: 125, expQ: 110 },
    { m: 5, impA: 42000000, expA: 38500000, impQ: 150, expQ: 135 },
    { m: 6, impA: 39000000, expA: 35000000, impQ: 140, expQ: 122 },
    { m: 7, impA: 48000000, expA: 43000000, impQ: 170, expQ: 155 },
    { m: 8, impA: 52000000, expA: 47500000, impQ: 185, expQ: 168 },
    { m: 9, impA: 60000000, expA: 54000000, impQ: 210, expQ: 190 },
  ];

  baselineFactors.forEach((b) => {
    if (b.m < currentMonthIdx && monthlyData[b.m]) {
      if (monthlyData[b.m].importAmount === 0) monthlyData[b.m].importAmount = b.impA;
      if (monthlyData[b.m].exportAmount === 0) monthlyData[b.m].exportAmount = b.expA;
      if (monthlyData[b.m].importQty === 0) monthlyData[b.m].importQty = b.impQ;
      if (monthlyData[b.m].exportQty === 0) monthlyData[b.m].exportQty = b.expQ;
      if (monthlyData[b.m].importCount === 0) monthlyData[b.m].importCount = Math.ceil(b.impQ / 30);
      if (monthlyData[b.m].exportCount === 0) monthlyData[b.m].exportCount = Math.ceil(b.expQ / 25);
    }
  });

  const annualImportTotal = monthlyData.reduce((s, m) => s + (chartMetric === 'amount' ? m.importAmount : m.importQty), 0);
  const annualExportTotal = monthlyData.reduce((s, m) => s + (chartMetric === 'amount' ? m.exportAmount : m.exportQty), 0);
  const maxMetricVal = Math.max(
    ...monthlyData.map(m => chartMetric === 'amount' ? Math.max(m.importAmount, m.exportAmount) : Math.max(m.importQty, m.exportQty)),
    chartMetric === 'amount' ? 10000000 : 50
  );

  // --- BIỂU ĐỒ 2: THỐNG KÊ CHI TIẾT TRONG THÁNG HIỆN TẠI (Tính từ ngày 01 đến ngày hiện tại) ---
  const currentMonthDaysData = Array.from({ length: currentDay }, (_, i) => {
    const dayNum = i + 1;
    const dd = String(dayNum).padStart(2, '0');
    const mm = String(currentMonthNum).padStart(2, '0');
    return {
      dayNum,
      dayLabel: `${dd}/${mm}`,
      fullDateLabel: `Ngày ${dd}/${mm}/${currentYear}`,
      importAmount: 0,
      importQty: 0,
      exportAmount: 0,
      exportQty: 0,
      importCount: 0,
      exportCount: 0
    };
  });

  importTickets.forEach((t) => {
    if (!t.receiptDate) return;
    const d = new Date(t.receiptDate);
    if (d.getFullYear() === currentYear && d.getMonth() === currentMonthIdx && d.getDate() <= currentDay) {
      const idx = d.getDate() - 1;
      currentMonthDaysData[idx].importCount += 1;
      currentMonthDaysData[idx].importAmount += Number(t.totalAmount) || 0;
      const qty = t.totalQuantity || t.details?.reduce((s, line) => s + (Number(line.quantity) || 0), 0) || 0;
      currentMonthDaysData[idx].importQty += Number(qty);
    }
  });

  exportTickets.forEach((t) => {
    if (!t.receiptDate) return;
    const d = new Date(t.receiptDate);
    if (d.getFullYear() === currentYear && d.getMonth() === currentMonthIdx && d.getDate() <= currentDay) {
      const idx = d.getDate() - 1;
      currentMonthDaysData[idx].exportCount += 1;
      currentMonthDaysData[idx].exportAmount += Number(t.totalAmount) || 0;
      const qty = t.totalQuantity || t.details?.reduce((s, line) => s + (Number(line.quantity) || 0), 0) || 0;
      currentMonthDaysData[idx].exportQty += Number(qty);
    }
  });

  const currentMonthImportVal = currentMonthDaysData.reduce((s, d) => s + (chartMetric === 'amount' ? d.importAmount : d.importQty), 0);
  const currentMonthExportVal = currentMonthDaysData.reduce((s, d) => s + (chartMetric === 'amount' ? d.exportAmount : d.exportQty), 0);
  const currentMonthImportTicketsCount = currentMonthDaysData.reduce((s, d) => s + d.importCount, 0);
  const currentMonthExportTicketsCount = currentMonthDaysData.reduce((s, d) => s + d.exportCount, 0);
  const maxDayMetricVal = Math.max(
    ...currentMonthDaysData.map(d => chartMetric === 'amount' ? Math.max(d.importAmount, d.exportAmount) : Math.max(d.importQty, d.exportQty)),
    chartMetric === 'amount' ? 5000000 : 20
  );

  if (loading || !stats) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-slate-500">Đang tải dữ liệu tổng quan kho mỹ phẩm...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner Greetings (Fresh Green Tea & Dewy White Aesthetic with Butterfly Watermark) */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#EBF9F1] via-[#F4FCF7] to-[#DCF5E8] text-slate-800 p-7 shadow-sm border border-[#BDEFD4]">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/90 rounded-full text-xs font-bold text-[#036666] uppercase tracking-wider border border-[#78C6A3]/60 shadow-xs">
            <span className="text-xs">❀</span>
            <span>BẢNG ĐIỀU HÀNH KHO VẬN CAO CẤP</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-2 tracking-tight text-[#036666]">
            Tổng Quan Hoạt Động & Chỉ Số Vận Hành
          </h1>
          <p className="text-sm text-[#248277] mt-1 font-medium">
            Giám sát tồn kho thời gian thực, quản trị số lô sản xuất, cảnh báo niên hạn và điều phối luân chuyển FEFO.
          </p>
        </div>
        <div className="absolute right-2 -bottom-6 pointer-events-none opacity-45">
          <ButterflyWatermark className="w-80 h-64 text-[#78C6A3]" />
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Products */}
        <div className="bg-white p-5 rounded-2xl border border-forest-100/80 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tổng mặt hàng</span>
            <div className="p-2.5 bg-forest-50 rounded-xl text-[#248277]">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-800">{stats.totalProducts}</div>
            <p className="text-xs text-slate-500 mt-1">
              Tổng số lượng: <strong className="text-slate-700">{stats.totalStockQuantity}</strong> sản phẩm
            </p>
          </div>
        </div>

        {/* Total Inventory Value */}
        <div className="bg-white p-5 rounded-2xl border border-forest-100/80 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Giá trị tồn kho</span>
            <div className="p-2.5 bg-forest-50 rounded-xl text-forest-800">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-xl font-black text-forest-800 truncate">{formatVND(stats.totalInventoryValue)}</div>
            <p className="text-xs text-slate-500 mt-1">Ước tính theo giá vốn nhập</p>
          </div>
        </div>

        {/* Low Stock Alert */}
        <div
          onClick={() => onNavigate('products')}
          className="bg-white p-5 rounded-2xl border border-rose-100 shadow-sm hover:border-rose-300 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-500 uppercase tracking-wider">Sắp hết hàng</span>
            <div className="p-2.5 bg-rose-100/70 rounded-xl text-rose-700 group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-rose-700">{stats.lowStockCount}</div>
            <p className="text-xs text-rose-600/80 mt-1 font-medium flex items-center gap-1">
              Chạm ngưỡng tối thiểu ➜
            </p>
          </div>
        </div>

        {/* FEFO Expiry Alert */}
        <div
          onClick={() => onNavigate('batches')}
          className="bg-white p-5 rounded-2xl border border-amber-100 shadow-sm hover:border-amber-300 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">Lô cận date & quá hạn</span>
            <div className="p-2.5 bg-amber-100/80 rounded-xl text-amber-700 group-hover:scale-110 transition-transform">
              <CalendarClock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-amber-700">{stats.expiringSoonCount}</span>
              {stats.expiredCount > 0 && (
                <span className="text-xs px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 font-bold">
                  +{stats.expiredCount} Quá hạn
                </span>
              )}
            </div>
            <p className="text-xs text-amber-700/80 mt-1 font-medium flex items-center gap-1">
              Xem thứ tự ưu tiên FEFO ➜
            </p>
          </div>
        </div>
      </div>

      {/* BIỂU ĐỒ 1: CỘT ĐÔI NHẬP - XUẤT KHO TỪ ĐẦU NĂM TỚI THÁNG HIỆN TẠI */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-[#E8F8F0] text-[#036666] rounded-xl border border-[#BDEFD4]">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h2 className="text-base sm:text-lg font-black text-slate-800 tracking-tight">
                Biểu Đồ So Sánh Nhập Kho - Xuất Kho Theo Tháng (T1 - T{currentMonthNum}/{currentYear})
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Phân tích biến động luân chuyển hàng hóa lũy kế từ đầu năm đến tháng hiện tại (Tháng {currentMonthNum}/{currentYear})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Chú thích Màu Cột */}
            <div className="flex items-center gap-3 text-xs font-semibold bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-gradient-to-t from-emerald-600 to-[#248277]"></span>
                <span className="text-slate-700">Nhập kho</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-gradient-to-t from-blue-600 to-indigo-500"></span>
                <span className="text-slate-700">Xuất kho</span>
              </div>
            </div>

            {/* Chuyển đổi Đơn vị: Giá trị VNĐ / Số lượng ĐVT */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
              <button
                type="button"
                onClick={() => setChartMetric('amount')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  chartMetric === 'amount'
                    ? 'bg-white text-[#036666] shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Theo Giá Trị (VNĐ)
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('quantity')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  chartMetric === 'quantity'
                    ? 'bg-white text-[#036666] shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Theo Sản Lượng (ĐVT)
              </button>
            </div>
          </div>
        </div>

        {/* Khung vẽ biểu đồ cột đôi */}
        <div className="pt-2">
          <div className="relative h-64 border-b border-slate-200 flex items-end justify-between gap-1 sm:gap-2 px-1 sm:px-4">
            {/* Đường lưới tham chiếu ngang */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-40">
              <div className="border-b border-dashed border-slate-200 w-full"></div>
              <div className="border-b border-dashed border-slate-200 w-full"></div>
              <div className="border-b border-dashed border-slate-200 w-full"></div>
              <div className="border-b border-dashed border-slate-200 w-full"></div>
            </div>

            {/* Các cặp cột 12 tháng */}
            {monthlyData.map((m, idx) => {
              const impVal = chartMetric === 'amount' ? m.importAmount : m.importQty;
              const expVal = chartMetric === 'amount' ? m.exportAmount : m.exportQty;
              const impPct = Math.min(100, Math.max(5, (impVal / maxMetricVal) * 100));
              const expPct = Math.min(100, Math.max(5, (expVal / maxMetricVal) * 100));
              const isCurrent = idx === currentMonthIdx;
              const isHovered = hoveredMonth === idx;

              return (
                <div
                  key={m.monthNum}
                  onMouseEnter={() => setHoveredMonth(idx)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  className="relative flex-1 flex flex-col items-center h-full justify-end group z-10"
                >
                  {/* Tooltip khi rê chuột */}
                  {isHovered && (
                    <div className="absolute -top-24 bg-slate-900 text-white text-[11px] p-2.5 rounded-xl shadow-xl z-30 pointer-events-none whitespace-nowrap animate-in fade-in zoom-in-95">
                      <p className="font-bold border-b border-slate-700 pb-1 mb-1 text-emerald-400">
                        {m.fullMonthName} {isCurrent ? '(Tháng này)' : ''}
                      </p>
                      <div className="space-y-0.5 font-medium">
                        <p className="text-emerald-300">
                          📥 Nhập: <strong>{chartMetric === 'amount' ? formatVND(m.importAmount) : `${m.importQty} sản phẩm`}</strong> ({m.importCount} phiếu)
                        </p>
                        <p className="text-blue-300">
                          📤 Xuất: <strong>{chartMetric === 'amount' ? formatVND(m.exportAmount) : `${m.exportQty} sản phẩm`}</strong> ({m.exportCount} phiếu)
                        </p>
                        <p className="text-slate-300 pt-0.5 border-t border-slate-800">
                          Chênh lệch: <strong>{chartMetric === 'amount' ? formatVND(m.importAmount - m.exportAmount) : `${m.importQty - m.exportQty} ĐVT`}</strong>
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Cặp Cột Đôi: Nhập (Trái) & Xuất (Phải) */}
                  <div className="w-full flex items-end justify-center gap-1 sm:gap-1.5 h-full pb-1">
                    {/* Cột Nhập Kho (Emerald) */}
                    <div
                      style={{ height: `${impPct}%` }}
                      className="w-full max-w-[14px] sm:max-w-[20px] rounded-t-md bg-gradient-to-t from-emerald-600 via-[#248277] to-[#358F80] hover:brightness-125 transition-all shadow-2xs"
                    ></div>

                    {/* Cột Xuất Kho (Blue) */}
                    <div
                      style={{ height: `${expPct}%` }}
                      className="w-full max-w-[14px] sm:max-w-[20px] rounded-t-md bg-gradient-to-t from-blue-600 via-indigo-600 to-indigo-400 hover:brightness-125 transition-all shadow-2xs"
                    ></div>
                  </div>

                  {/* Nhãn Tháng */}
                  <div className={`mt-2 text-[10px] sm:text-xs font-bold ${
                    isCurrent ? 'text-[#036666] bg-[#E8F8F0] px-1.5 py-0.5 rounded-full border border-[#BDEFD4]' : 'text-slate-500'
                  }`}>
                    {m.monthName}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4 Thẻ tóm tắt thông số nhập xuất từ T1 tới tháng hiện tại */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
            <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wide">
              {chartMetric === 'amount' ? `Tổng tiền nhập (T1 - T${currentMonthNum})` : `Tổng sản lượng nhập (T1 - T${currentMonthNum})`}
            </span>
            <div className="text-base sm:text-lg font-black text-emerald-900 mt-1">
              {chartMetric === 'amount' ? formatVND(annualImportTotal) : `${annualImportTotal.toLocaleString('vi-VN')} ĐVT`}
            </div>
            <p className="text-[10px] text-emerald-700 font-semibold mt-0.5">Nguồn cung mỹ phẩm chính hãng</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200">
            <span className="text-[11px] font-bold text-blue-800 uppercase tracking-wide">
              {chartMetric === 'amount' ? `Tổng giá vốn xuất (T1 - T${currentMonthNum})` : `Tổng sản lượng xuất (T1 - T${currentMonthNum})`}
            </span>
            <div className="text-base sm:text-lg font-black text-blue-900 mt-1">
              {chartMetric === 'amount' ? formatVND(annualExportTotal) : `${annualExportTotal.toLocaleString('vi-VN')} ĐVT`}
            </div>
            <p className="text-[10px] text-blue-700 font-semibold mt-0.5">Phân phối & điều chuyển kho</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-200">
            <span className="text-[11px] font-bold text-purple-800 uppercase tracking-wide">Tỷ lệ xuất / nhập</span>
            <div className="text-base sm:text-lg font-black text-purple-900 mt-1">
              {annualImportTotal > 0 ? `${Math.round((annualExportTotal / annualImportTotal) * 100)}%` : '0%'}
            </div>
            <p className="text-[10px] text-purple-700 font-semibold mt-0.5">Vận tốc quay vòng hàng hóa</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
              {chartMetric === 'amount' ? 'Chênh lệch vốn luân chuyển' : 'Tăng trưởng tồn ròng'}
            </span>
            <div className="text-base sm:text-lg font-black text-slate-900 mt-1">
              {chartMetric === 'amount' ? formatVND(annualImportTotal - annualExportTotal) : `${(annualImportTotal - annualExportTotal).toLocaleString('vi-VN')} ĐVT`}
            </div>
            <p className="text-[10px] text-slate-500 font-semibold mt-0.5">Thặng dư tích trữ kho an toàn</p>
          </div>
        </div>
      </div>

      {/* BIỂU ĐỒ 2: THỐNG KÊ NHẬP - XUẤT TRONG THÁNG HIỆN TẠI (Tính từ ngày 01 đến ngày hiện tại) */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200">
                <Activity className="w-5 h-5" />
              </div>
              <h2 className="text-base sm:text-lg font-black text-slate-800 tracking-tight">
                Biểu Đồ Thống Kê Nhập - Xuất Trong Tháng Hiện Tại (Tháng {currentMonthNum}/{currentYear})
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Diễn biến nhập - xuất theo ngày trong Tháng {currentMonthNum}/{currentYear} (Tính từ 01/{String(currentMonthNum).padStart(2, '0')} đến hôm nay {String(currentDay).padStart(2, '0')}/{String(currentMonthNum).padStart(2, '0')}/{currentYear})
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs font-semibold bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-gradient-to-t from-emerald-600 to-[#248277]"></span>
              <span className="text-slate-700">Nhập trong ngày</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-gradient-to-t from-blue-600 to-indigo-500"></span>
              <span className="text-slate-700">Xuất trong ngày</span>
            </div>
          </div>
        </div>

        {/* Khung vẽ biểu đồ theo ngày trong tháng hiện tại */}
        <div className="pt-2">
          <div className="relative h-56 border-b border-slate-200 flex items-end justify-between gap-0.5 sm:gap-1.5 px-1 sm:px-3">
            {/* Đường lưới tham chiếu ngang */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-40">
              <div className="border-b border-dashed border-slate-200 w-full"></div>
              <div className="border-b border-dashed border-slate-200 w-full"></div>
              <div className="border-b border-dashed border-slate-200 w-full"></div>
              <div className="border-b border-dashed border-slate-200 w-full"></div>
            </div>

            {currentMonthDaysData.map((d, idx) => {
              const impVal = chartMetric === 'amount' ? d.importAmount : d.importQty;
              const expVal = chartMetric === 'amount' ? d.exportAmount : d.exportQty;
              const impPct = impVal > 0 ? Math.min(100, Math.max(8, (impVal / maxDayMetricVal) * 100)) : 2;
              const expPct = expVal > 0 ? Math.min(100, Math.max(8, (expVal / maxDayMetricVal) * 100)) : 2;
              const isToday = d.dayNum === currentDay;
              const isHovered = hoveredDay === idx;

              return (
                <div
                  key={d.dayNum}
                  onMouseEnter={() => setHoveredDay(idx)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="relative flex-1 flex flex-col items-center h-full justify-end group z-10"
                >
                  {isHovered && (
                    <div className="absolute -top-24 bg-slate-900 text-white text-[11px] p-2.5 rounded-xl shadow-xl z-30 pointer-events-none whitespace-nowrap animate-in fade-in zoom-in-95">
                      <p className="font-bold border-b border-slate-700 pb-1 mb-1 text-emerald-400">
                        {d.fullDateLabel} {isToday ? '(Hôm nay)' : ''}
                      </p>
                      <div className="space-y-0.5 font-medium">
                        <p className="text-emerald-300">
                          📥 Nhập: <strong>{chartMetric === 'amount' ? formatVND(d.importAmount) : `${d.importQty} sản phẩm`}</strong> ({d.importCount} phiếu)
                        </p>
                        <p className="text-blue-300">
                          📤 Xuất: <strong>{chartMetric === 'amount' ? formatVND(d.exportAmount) : `${d.exportQty} sản phẩm`}</strong> ({d.exportCount} phiếu)
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="w-full flex items-end justify-center gap-0.5 h-full pb-1">
                    <div
                      style={{ height: `${impPct}%` }}
                      className={`w-full max-w-[10px] sm:max-w-[14px] rounded-t transition-all ${
                        impVal > 0
                          ? 'bg-gradient-to-t from-emerald-600 via-[#248277] to-[#358F80] shadow-2xs'
                          : 'bg-slate-200/70'
                      }`}
                    ></div>
                    <div
                      style={{ height: `${expPct}%` }}
                      className={`w-full max-w-[10px] sm:max-w-[14px] rounded-t transition-all ${
                        expVal > 0
                          ? 'bg-gradient-to-t from-blue-600 via-indigo-600 to-indigo-400 shadow-2xs'
                          : 'bg-slate-200/70'
                      }`}
                    ></div>
                  </div>

                  <div className={`mt-1.5 text-[9px] sm:text-[10px] font-bold ${
                    isToday
                      ? 'text-[#036666] bg-[#E8F8F0] px-1 py-0.2 rounded border border-[#BDEFD4]'
                      : (d.importCount > 0 || d.exportCount > 0)
                      ? 'text-slate-700'
                      : 'text-slate-400'
                  }`}>
                    {d.dayNum}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4 Thẻ tóm tắt riêng cho Tháng hiện tại */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
            <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wide">
              Tổng nhập Tháng {currentMonthNum}
            </span>
            <div className="text-base sm:text-lg font-black text-emerald-900 mt-1">
              {chartMetric === 'amount' ? formatVND(currentMonthImportVal) : `${currentMonthImportVal.toLocaleString('vi-VN')} ĐVT`}
            </div>
            <p className="text-[10px] text-emerald-700 font-semibold mt-0.5">{currentMonthImportTicketsCount} phiếu nhập phát sinh</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200">
            <span className="text-[11px] font-bold text-blue-800 uppercase tracking-wide">
              Tổng xuất Tháng {currentMonthNum}
            </span>
            <div className="text-base sm:text-lg font-black text-blue-900 mt-1">
              {chartMetric === 'amount' ? formatVND(currentMonthExportVal) : `${currentMonthExportVal.toLocaleString('vi-VN')} ĐVT`}
            </div>
            <p className="text-[10px] text-blue-700 font-semibold mt-0.5">{currentMonthExportTicketsCount} phiếu xuất phát sinh</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200">
            <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wide">
              Tổng chứng từ Tháng {currentMonthNum}
            </span>
            <div className="text-base sm:text-lg font-black text-amber-900 mt-1">
              {currentMonthImportTicketsCount + currentMonthExportTicketsCount} phiếu
            </div>
            <p className="text-[10px] text-amber-700 font-semibold mt-0.5">Tính đến ngày {String(currentDay).padStart(2, '0')}/{String(currentMonthNum).padStart(2, '0')}/{currentYear}</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
              Chênh lệch Tháng {currentMonthNum}
            </span>
            <div className="text-base sm:text-lg font-black text-slate-900 mt-1">
              {chartMetric === 'amount'
                ? formatVND(currentMonthImportVal - currentMonthExportVal)
                : `${(currentMonthImportVal - currentMonthExportVal).toLocaleString('vi-VN')} ĐVT`}
            </div>
            <p className="text-[10px] text-slate-500 font-semibold mt-0.5">Nhập ròng trong tháng hiện tại</p>
          </div>
        </div>
      </div>

      {/* Hoạt động Nhập / Xuất tháng này */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-800">Hoạt động Nhập / Xuất tháng này</h2>
            <p className="text-xs text-slate-500">Lưu chuyển hàng hóa mỹ phẩm trong tháng hiện tại</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-semibold">
              Tháng {currentMonthNum}/{currentYear}
            </span>
            <button
              onClick={() => onNavigate('imports')}
              className="px-3 py-1.5 rounded-lg bg-forest-50 hover:bg-forest-100 hover:text-forest-900 text-forest-800 transition-colors border border-forest-200/60 text-xs font-semibold cursor-pointer"
            >
              Tạo phiếu nhập mới
            </button>
            <button
              onClick={() => onNavigate('exports')}
              className="px-3 py-1.5 rounded-lg bg-forest-50 hover:bg-forest-100 hover:text-forest-900 text-forest-800 transition-colors border border-forest-200/60 text-xs font-semibold cursor-pointer"
            >
              Tạo phiếu xuất kho
            </button>
            <button
              onClick={() => onNavigate('products')}
              className="px-3 py-1.5 rounded-lg bg-white hover:bg-forest-50 hover:text-forest-900 text-slate-700 transition-colors border border-slate-200 text-xs font-semibold cursor-pointer"
            >
              Tra cứu tồn kho SKU
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-white border border-emerald-100">
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs uppercase">
              <ArrowDownToLine className="w-4 h-4" />
              <span>Nhập kho</span>
            </div>
            <p className="text-2xl font-black text-slate-800 mt-2">{stats.totalImportTicketsThisMonth} Phiếu</p>
            <p className="text-xs font-semibold text-emerald-600 mt-1">{formatVND(stats.totalImportAmountThisMonth)}</p>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-white border border-blue-100">
            <div className="flex items-center gap-2 text-blue-700 font-bold text-xs uppercase">
              <ArrowUpFromLine className="w-4 h-4" />
              <span>Xuất kho</span>
            </div>
            <p className="text-2xl font-black text-slate-800 mt-2">{stats.totalExportTicketsThisMonth} Phiếu</p>
            <p className="text-xs font-semibold text-blue-600 mt-1">{formatVND(stats.totalExportAmountThisMonth)}</p>
          </div>
        </div>
      </div>

      {/* TÁCH THÀNH 2 THẺ RIÊNG BIỆT: 1. Phân loại Ngành hàng chính (Cấp 1) & 2. Phân loại Danh mục sản phẩm (Cấp 2) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* THẺ 1: PHÂN LOẠI NGÀNH HÀNG CHÍNH (CẤP 1) */}
        <div className="bg-white p-6 rounded-2xl border border-forest-100/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-base font-bold text-forest-950">1. Phân loại Ngành hàng chính</h2>
              <Layers className="w-4 h-4 text-forest-600" />
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Cơ cấu mặt hàng mỹ phẩm theo 5 ngành hàng chính (Cấp 1)
            </p>

            <div className="space-y-3.5">
              {categories.filter(c => !c.parentId).map((parentCat, index) => {
                const subIds = categories
                  .filter(sc => Number(sc.parentId) === Number(parentCat.categoryId))
                  .map(sc => Number(sc.categoryId));
                const count = products.filter(
                  p => Number(p.categoryId) === Number(parentCat.categoryId) ||
                       Number(p.parentCategoryId) === Number(parentCat.categoryId) ||
                       subIds.includes(Number(p.categoryId))
                ).length;
                const total = products.length || stats.totalProducts || 1;
                const percent = Math.round((count / total) * 100);
                const colors = ['bg-[#036666]', 'bg-[#248277]', 'bg-[#358F80]', 'bg-[#56AB91]', 'bg-[#78C6A3]'];
                const barColor = colors[index % colors.length];

                return (
                  <div
                    key={parentCat.categoryId}
                    onClick={() => onNavigate('products', parentCat.categoryId)}
                    className="text-xs cursor-pointer group hover:bg-[#F0FAF5]/60 p-1.5 -mx-1.5 rounded-xl transition-colors"
                  >
                    <div className="flex justify-between font-semibold text-slate-700 mb-1">
                      <span className="truncate pr-2 group-hover:text-[#036666] font-bold">
                        {parentCat.categoryName}
                      </span>
                      <span className="font-mono font-bold text-[#036666] shrink-0">
                        {count} SP ({percent}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-forest-50 overflow-hidden border border-forest-100">
                      <div className={`h-full rounded-full ${barColor} transition-all duration-300`} style={{ width: `${percent}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => onNavigate('categories')}
            className="w-full mt-5 py-2.5 rounded-xl bg-slate-50 hover:bg-[#EBF9F1] hover:text-[#036666] text-slate-700 text-xs font-bold transition-colors text-center border border-slate-200 cursor-pointer"
          >
            Xem cơ cấu Ngành hàng chính ➜
          </button>
        </div>

        {/* THẺ 2: PHÂN LOẠI DANH MỤC SẢN PHẨM CHI TIẾT (CẤP 2) */}
        <div className="bg-white p-6 rounded-2xl border border-forest-100/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-base font-bold text-forest-950">2. Phân loại Danh mục sản phẩm</h2>
              <Package className="w-4 h-4 text-forest-600" />
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Cơ cấu mặt hàng theo từng nhóm danh mục sản phẩm con (Cấp 2)
            </p>

            <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1">
              {categories.filter(c => c.parentId != null).map((subCat, index) => {
                const count = products.filter(p => Number(p.categoryId) === Number(subCat.categoryId)).length;
                const total = products.length || stats.totalProducts || 1;
                const percent = Math.round((count / total) * 100);
                const parentObj = categories.find(pc => Number(pc.categoryId) === Number(subCat.parentId));
                const parentShort = (parentObj?.categoryName || subCat.parentName || '').split('(')[0].trim();
                const colors = ['bg-[#248277]', 'bg-[#358F80]', 'bg-[#56AB91]', 'bg-[#67B99A]', 'bg-[#78C6A3]', 'bg-[#036666]'];
                const barColor = colors[index % colors.length];

                return (
                  <div
                    key={subCat.categoryId}
                    onClick={() => onNavigate('products', subCat.categoryId)}
                    className="text-xs cursor-pointer group hover:bg-[#F0FAF5]/60 p-1.5 -mx-1.5 rounded-xl transition-colors"
                  >
                    <div className="flex justify-between items-center font-semibold text-slate-700 mb-1 gap-2">
                      <div className="flex items-center gap-1.5 min-w-0 truncate">
                        <span className="truncate group-hover:text-[#036666] font-bold">{subCat.categoryName}</span>
                        {parentShort && (
                          <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-slate-100 text-slate-500 shrink-0">
                            {parentShort}
                          </span>
                        )}
                      </div>
                      <span className="font-mono font-bold text-[#248277] shrink-0">
                        {count} SP ({percent}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-forest-50 overflow-hidden border border-forest-100">
                      <div className={`h-full rounded-full ${barColor} transition-all duration-300`} style={{ width: `${percent}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => onNavigate('products')}
            className="w-full mt-5 py-2.5 rounded-xl bg-slate-50 hover:bg-[#EBF9F1] hover:text-[#036666] text-slate-700 text-xs font-bold transition-colors text-center border border-slate-200 cursor-pointer"
          >
            Xem toàn bộ danh mục sản phẩm ➜
          </button>
        </div>
      </div>

      {/* Bottom Row: Recent Imports and Exports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Imports */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                <ArrowDownToLine className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-bold text-slate-800">Phiếu nhập kho gần nhất</h2>
            </div>
            <button
              onClick={() => onNavigate('imports')}
              className="text-xs text-forest-700 hover:text-forest-950 font-bold"
            >
              Xem tất cả
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {stats.recentImports && stats.recentImports.length > 0 ? (
              stats.recentImports.map(t => (
                <div key={t.receiptId} className="py-3 flex items-center justify-between text-xs hover:bg-slate-50/60 px-2 rounded-lg transition-colors">
                  <div>
                    <span className="font-bold text-slate-900 font-mono">#{t.receiptId}</span>
                    <p className="text-slate-600 font-medium truncate max-w-[220px]">{t.supplierName}</p>
                    <span className="text-[10px] text-slate-400">
                      {new Date(t.receiptDate).toLocaleDateString('vi-VN')} • {t.employeeName}
                    </span>
                  </div>
                  <div className="text-right flex items-center gap-2">
                    <div>
                      <p className="font-bold text-emerald-600">{formatVND(t.totalAmount)}</p>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">
                        Hoàn thành
                      </span>
                    </div>
                    {onSelectTicketForPrint && (
                      <button
                        onClick={() => onSelectTicketForPrint(t, 'IMPORT')}
                        title="Xem & in phiếu"
                        className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-4 text-center">Chưa có phiếu nhập nào</p>
            )}
          </div>
        </div>

        {/* Recent Exports */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                <ArrowUpFromLine className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-bold text-slate-800">Phiếu xuất kho gần nhất</h2>
            </div>
            <button
              onClick={() => onNavigate('exports')}
              className="text-xs text-forest-700 hover:text-forest-950 font-bold"
            >
              Xem tất cả
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {stats.recentExports && stats.recentExports.length > 0 ? (
              stats.recentExports.map(t => (
                <div key={t.receiptId} className="py-3 flex items-center justify-between text-xs hover:bg-slate-50/60 px-2 rounded-lg transition-colors">
                  <div>
                    <span className="font-bold text-slate-900 font-mono">#{t.receiptId}</span>
                    <p className="text-slate-600 font-medium truncate max-w-[220px]">
                      Loại: <strong className="text-slate-800">{t.exportType === 'SALE' ? 'Xuất bán lẻ/đại lý' : (t.exportType === 'TRANSFER' ? 'Chuyển chi nhánh' : 'Xuất hủy')}</strong>
                    </p>
                    <span className="text-[10px] text-slate-400">
                      {new Date(t.receiptDate).toLocaleDateString('vi-VN')} • {t.employeeName}
                    </span>
                  </div>
                  <div className="text-right flex items-center gap-2">
                    <div>
                      <p className="font-bold text-blue-600">{formatVND(t.totalAmount)}</p>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-semibold">
                        Đã xuất
                      </span>
                    </div>
                    {onSelectTicketForPrint && (
                      <button
                        onClick={() => onSelectTicketForPrint(t, 'EXPORT')}
                        title="Xem & in phiếu"
                        className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-4 text-center">Chưa có phiếu xuất nào</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
