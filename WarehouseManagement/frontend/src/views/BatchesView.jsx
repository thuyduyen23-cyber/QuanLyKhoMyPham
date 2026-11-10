import React, { useState, useEffect } from 'react';
import {
  CalendarClock,
  Plus,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Search,
  ArrowRight
} from 'lucide-react';
import { warehouseService } from '../services/warehouseService';
import Modal from '../components/Modal';
import CustomSelect from '../components/CustomSelect';
import CustomDatePicker from '../components/CustomDatePicker';

export default function BatchesView({ onNavigateToExport, initialStatusFilter = 'ALL', onClearStatusFilter }) {
  const [batches, setBatches] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter || 'ALL'); // ALL, EXPIRING_SOON, EXPIRED, VALID
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    if (initialStatusFilter) {
      setStatusFilter(initialStatusFilter);
    }
  }, [initialStatusFilter]);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    productId: '',
    batchCode: '',
    manufactureDate: '',
    expiryDate: ''
  });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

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
      setBatches(batchRes.batches);
      setProducts(prodRes.products);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setFormData({
      productId: products[0]?.productId || '',
      batchCode: 'LOT-' + new Date().getFullYear() + '-' + Math.floor(100 + Math.random() * 900),
      manufactureDate: new Date().toISOString().split('T')[0],
      expiryDate: new Date(Date.now() + 730 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // +2 years
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    try {
      await warehouseService.createBatch(formData);
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Lỗi khi tạo lô hàng');
    } finally {
      setSaving(false);
    }
  };

  const filteredBatches = batches.filter((b) => {
    const matchStatus =
      statusFilter === 'ALL' ||
      b.expiryStatus === statusFilter ||
      (statusFilter === 'EXPIRING_SOON' && (b.expiryStatus === 'EXPIRING_SOON' || b.expiryStatus === 'EXPIRED'));
    const matchKeyword =
      !keyword ||
      (b.productName && b.productName.toLowerCase().includes(keyword.toLowerCase())) ||
      (b.batchCode && b.batchCode.toLowerCase().includes(keyword.toLowerCase())) ||
      (b.sku && b.sku.toLowerCase().includes(keyword.toLowerCase()));
    return matchStatus && matchKeyword;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <CalendarClock className="w-6 h-6 text-amber-600" />
            <span>Quản Trị Số Lô Sản Xuất & Niên Hạn Chuẩn FEFO</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Kiểm soát vòng đời hoạt chất, theo dõi ngày sản xuất và tối ưu thứ tự xuất kho theo niên hạn sử dụng
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-600/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Khởi Tạo Lô Hàng</span>
        </button>
      </div>

      {/* FEFO Concept Explanation Card */}
      <div className="bg-gradient-to-r from-amber-500/10 via-amber-50 to-orange-50 border border-amber-200/80 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-black text-base shrink-0 shadow-md shadow-amber-500/20">
            !
          </div>
          <div>
            <h2 className="text-xs font-bold text-amber-900 uppercase tracking-wide">
              Chuẩn Mực Kho Vận Dược Mỹ Phẩm: Chiến Lược FEFO (First Expired, First Out)
            </h2>
            <p className="text-xs text-amber-800/80 mt-0.5">
              Đảm bảo trọn vẹn chất lượng và độ ổn định của hoạt chất. Các lô hàng có niên hạn sử dụng gần nhất được tự động ưu tiên xếp đầu danh mục xuất kho.
            </p>
          </div>
        </div>

        {onNavigateToExport && (
          <button
            onClick={() => onNavigateToExport('exports')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shrink-0 shadow-sm transition-all"
          >
            <span>Lập phiếu xuất FEFO</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Alert Filter Banner */}
      {statusFilter === 'EXPIRING_SOON' && (
        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between gap-3 text-xs text-amber-900 shadow-xs animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Đang lọc theo cảnh báo: <strong>Chỉ hiển thị các lô hàng cận hạn / quá hạn cần ưu tiên xử lý FEFO ({filteredBatches.length} lô)</strong>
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
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              statusFilter === 'ALL'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Tất cả lô hàng
          </button>
          <button
            onClick={() => setStatusFilter('EXPIRING_SOON')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1 ${
              statusFilter === 'EXPIRING_SOON'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
            }`}
          >
            <AlertTriangle className="w-3 h-3" />
            <span>Cận date (&le; 60 ngày)</span>
          </button>
          <button
            onClick={() => setStatusFilter('EXPIRED')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1 ${
              statusFilter === 'EXPIRED'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
            }`}
          >
            <XCircle className="w-3 h-3" />
            <span>Đã hết hạn</span>
          </button>
          <button
            onClick={() => setStatusFilter('VALID')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1 ${
              statusFilter === 'VALID'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            <CheckCircle2 className="w-3 h-3" />
            <span>Còn hạn an toàn</span>
          </button>
        </div>
      </div>

      {/* Batches Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Số Lô (Lot Number)</th>
                <th className="py-3.5 px-3">Sản phẩm mỹ phẩm</th>
                <th className="py-3.5 px-3">Mã SKU</th>
                <th className="py-3.5 px-3 text-center">Ngày SX (MFG)</th>
                <th className="py-3.5 px-3 text-center">Hạn dùng (EXP)</th>
                <th className="py-3.5 px-3 text-center">Thời gian còn lại</th>
                <th className="py-3.5 px-4 text-center">Trạng thái HSD</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">
                    Đang tải danh sách lô hàng...
                  </td>
                </tr>
              ) : filteredBatches.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">
                    Không có lô hàng nào phù hợp với điều kiện tìm kiếm
                  </td>
                </tr>
              ) : (
                filteredBatches.map((b) => {
                  let badge = null;
                  if (b.expiryStatus === 'EXPIRED') {
                    badge = (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-lg">
                        <XCircle className="w-3.5 h-3.5 text-rose-600" />
                        Đã hết hạn
                      </span>
                    );
                  } else if (b.expiryStatus === 'EXPIRING_SOON') {
                    badge = (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg animate-pulse">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        Cận date ({b.daysUntilExpiry} ngày)
                      </span>
                    );
                  } else {
                    badge = (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        An toàn ({b.daysUntilExpiry} ngày)
                      </span>
                    );
                  }

                  return (
                    <tr key={b.batchId} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        <span className="bg-slate-100 px-2 py-1 rounded text-slate-800">
                          {b.batchCode}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-slate-900">
                        {b.productName}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-[11px] text-slate-500">
                        {b.sku}
                      </td>
                      <td className="py-3.5 px-3 text-center text-slate-600">
                        {b.manufactureDate || 'N/A'}
                      </td>
                      <td className="py-3.5 px-3 text-center font-bold text-slate-900">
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

      {/* Add Batch Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Thêm Lô Hàng Mỹ Phẩm Mới"
        subtitle="Quản lý ngày sản xuất và hạn sử dụng theo từng đợt nhập"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Chọn sản phẩm mỹ phẩm *</label>
            <CustomSelect
              value={formData.productId}
              onChange={(val) => setFormData({ ...formData, productId: val })}
              options={products.map((p) => ({
                value: p.productId,
                label: `[${p.sku}] - ${p.productName}`,
                sublabel: `${p.categoryName || 'Mỹ phẩm'} • Tồn: ${p.stockQuantity} ${p.unit || ''}`
              }))}
              placeholder="-- Chọn sản phẩm mỹ phẩm --"
              searchable={true}
              required={true}
              rounded="rounded-2xl"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Mã Số Lô (Lot/Batch Code) *</label>
            <input
              type="text"
              required
              value={formData.batchCode}
              onChange={(e) => setFormData({ ...formData, batchCode: e.target.value.toUpperCase() })}
              placeholder="VD: LOT-B5-2026B"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs font-mono uppercase focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Ngày Sản Xuất (MFG)</label>
              <CustomDatePicker
                value={formData.manufactureDate}
                onChange={(val) => setFormData({ ...formData, manufactureDate: val })}
                placeholder="Chọn ngày sản xuất..."
                rounded="rounded-2xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Hạn Sử Dụng (EXP) *</label>
              <CustomDatePicker
                value={formData.expiryDate}
                onChange={(val) => setFormData({ ...formData, expiryDate: val })}
                placeholder="Chọn hạn sử dụng..."
                required={true}
                rounded="rounded-2xl"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white text-xs font-bold shadow-md shadow-[#248277]/20 transition-all cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Đang lưu...' : 'Thêm Lô Hàng'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
