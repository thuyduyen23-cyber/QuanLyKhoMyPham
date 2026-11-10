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
  Leaf
} from 'lucide-react';
import { warehouseService } from '../services/warehouseService';
import { ButterflyWatermark } from '../components/ButterflyLogo';

export default function DashboardView({ onNavigate, onSelectTicketForPrint }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const res = await warehouseService.getDashboardStats();
      setStats(res.stats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatVND = (num) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num || 0);
  };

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

      {/* Middle Row: Monthly Operations & Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Activity Summary */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-800">Hoạt động Nhập / Xuất tháng này</h2>
              <p className="text-xs text-slate-500">Lưu chuyển hàng hóa mỹ phẩm trong tháng hiện tại</p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-semibold">
              Tháng 11/2026
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 my-4">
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

          {/* Quick Shortcuts */}
          <div className="pt-3 border-t border-forest-100 flex flex-wrap gap-2 text-xs font-medium">
            <button
              onClick={() => onNavigate('imports')}
              className="px-3 py-1.5 rounded-lg bg-forest-50 hover:bg-forest-100 hover:text-forest-900 text-forest-800 transition-colors border border-forest-200/60 font-semibold"
            >
              + Tạo phiếu nhập mới
            </button>
            <button
              onClick={() => onNavigate('exports')}
              className="px-3 py-1.5 rounded-lg bg-forest-50 hover:bg-forest-100 hover:text-forest-900 text-forest-800 transition-colors border border-forest-200/60 font-semibold"
            >
              + Tạo phiếu xuất kho
            </button>
            <button
              onClick={() => onNavigate('products')}
              className="px-3 py-1.5 rounded-lg bg-white hover:bg-forest-50 hover:text-forest-900 text-slate-700 transition-colors border border-slate-200 font-semibold"
            >
              Tra cứu tồn kho SKU
            </button>
          </div>
        </div>

        {/* Categories Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-forest-100/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-forest-950">Phân loại danh mục</h2>
              <Layers className="w-4 h-4 text-forest-600" />
            </div>
            <p className="text-xs text-slate-500 mb-4">Cơ cấu mặt hàng mỹ phẩm theo nhóm sản phẩm</p>

            <div className="space-y-3">
              {stats.categoryDistribution && Object.entries(stats.categoryDistribution).map(([name, count], index) => {
                const total = stats.totalProducts || 1;
                const percent = Math.round((count / total) * 100);
                const colors = ['bg-[#036666]', 'bg-[#248277]', 'bg-[#358F80]', 'bg-[#56AB91]', 'bg-[#78C6A3]', 'bg-[#88D4AB]'];
                const barColor = colors[index % colors.length];

                return (
                  <div key={name} className="text-xs">
                    <div className="flex justify-between font-semibold text-slate-700 mb-1">
                      <span className="truncate pr-2">{name}</span>
                      <span>{count} ({percent}%)</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-forest-50 overflow-hidden border border-forest-100">
                      <div className={`h-full rounded-full ${barColor}`} style={{ width: `${percent}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => onNavigate('categories')}
            className="w-full mt-4 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors text-center border border-slate-200"
          >
            Quản lý tất cả danh mục ➜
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
