import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Building2,
  Globe2,
  Plus,
  Edit2,
  Trash2,
  Search,
  Layers,
  Package,
  AlertCircle,
  CheckCircle2,
  Tag,
  ShieldCheck,
  Building
} from 'lucide-react';
import { warehouseService } from '../services/warehouseService';
import Modal from '../components/Modal';
import CustomSelect from '../components/CustomSelect';

export default function BrandsView() {
  const [brands, setBrands] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSupplierId, setFilterSupplierId] = useState('ALL');
  const [filterCountry, setFilterCountry] = useState('ALL');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [formData, setFormData] = useState({
    brandCode: '',
    brandName: '',
    supplierId: '',
    country: 'Pháp',
    description: ''
  });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successToast, setSuccessToast] = useState('');

  // Delete Confirm Modal
  const [brandToDelete, setBrandToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [brandRes, supRes] = await Promise.all([
        warehouseService.getBrands(),
        warehouseService.getSuppliers()
      ]);
      setBrands(brandRes.brands || []);
      setSuppliers(supRes.suppliers || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(''), 3500);
  };

  const openCreateModal = () => {
    setEditingBrand(null);
    const defaultSupId = suppliers.length > 0 ? String(suppliers[0].id) : '';
    const nextCode = `TH-0${brands.length + 1}`;
    setFormData({
      brandCode: nextCode,
      brandName: '',
      supplierId: defaultSupId,
      country: 'Pháp',
      description: ''
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const openEditModal = (b) => {
    setEditingBrand(b);
    setFormData({
      brandCode: b.brandCode || '',
      brandName: b.brandName || '',
      supplierId: b.supplierId ? String(b.supplierId) : '',
      country: b.country || 'Quốc tế',
      description: b.description || ''
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.brandName.trim()) {
      setErrorMsg('Vui lòng nhập tên thương hiệu mỹ phẩm');
      return;
    }
    if (!formData.supplierId) {
      setErrorMsg('Vui lòng chọn Công ty / Nhà cung cấp phân phối (Công ty A)');
      return;
    }

    setSaving(true);
    setErrorMsg('');
    try {
      const selectedSup = suppliers.find((s) => String(s.id) === String(formData.supplierId));
      const payload = {
        ...formData,
        brandName: formData.brandName.trim(),
        supplierId: Number(formData.supplierId),
        supplierName: selectedSup ? selectedSup.name : 'Công ty phân phối',
        country: formData.country.trim(),
        description: formData.description.trim()
      };

      if (editingBrand) {
        await warehouseService.updateBrand(editingBrand.brandId, payload);
        showToast(`Đã cập nhật thương hiệu "${payload.brandName}" thành công!`);
      } else {
        await warehouseService.createBrand(payload);
        showToast(`Đã thêm thương hiệu "${payload.brandName}" mới thành công!`);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Lỗi khi lưu thương hiệu');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!brandToDelete) return;
    setDeleting(true);
    try {
      await warehouseService.deleteBrand(brandToDelete.brandId);
      showToast(`Đã xóa thương hiệu "${brandToDelete.brandName}" thành công!`);
      setBrandToDelete(null);
      loadData();
    } catch (err) {
      alert(err.message || 'Lỗi khi xóa thương hiệu');
    } finally {
      setDeleting(false);
    }
  };

  // Distinct countries for filter
  const distinctCountries = Array.from(new Set(brands.map((b) => b.country).filter(Boolean)));

  // Filtered list
  const filteredBrands = brands.filter((b) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = b.brandName && b.brandName.toLowerCase().includes(q);
      const matchCode = b.brandCode && b.brandCode.toLowerCase().includes(q);
      const matchSup = b.supplierName && b.supplierName.toLowerCase().includes(q);
      const matchCountry = b.country && b.country.toLowerCase().includes(q);
      if (!matchName && !matchCode && !matchSup && !matchCountry) return false;
    }

    if (filterSupplierId !== 'ALL') {
      if (Number(b.supplierId) !== Number(filterSupplierId)) return false;
    }

    if (filterCountry !== 'ALL') {
      if (b.country !== filterCountry) return false;
    }

    return true;
  });

  const uniqueSupplierCount = new Set(brands.map((b) => b.supplierId).filter(Boolean)).size;
  const totalProductsCount = brands.reduce((sum, b) => sum + (b.productCount || 0), 0);

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 px-4 py-3 bg-[#036666] text-white text-xs font-bold rounded-2xl shadow-xl shadow-[#036666]/30 border border-[#248277] animate-in fade-in slide-in-from-top duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-forest-950 tracking-tight flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[#248277]" />
            <span>Quản Lý Thương Hiệu Mỹ Phẩm</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Mối liên kết giữa Công ty phân phối (Công ty A) & Thương hiệu mỹ phẩm (Thương hiệu B), quản lý xuất xứ và danh mục SP
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white rounded-xl text-xs font-bold shadow-md shadow-[#248277]/20 transition-all cursor-pointer active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm Thương Hiệu Mới</span>
        </button>
      </div>

      {/* Top 4 Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-2xl border border-forest-100/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-forest-50 text-[#036666] flex items-center justify-center font-bold">
            <Sparkles className="w-5 h-5 text-[#248277]" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Thương hiệu
            </div>
            <div className="text-base sm:text-lg font-black text-slate-800">
              {brands.length} nhãn hàng
            </div>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Building className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Công ty phân phối (A)
            </div>
            <div className="text-base sm:text-lg font-black text-blue-700">
              {uniqueSupplierCount} doanh nghiệp
            </div>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Globe2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Xuất xứ quốc gia
            </div>
            <div className="text-base sm:text-lg font-black text-purple-700">
              {distinctCountries.length} quốc gia
            </div>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Mặt hàng trong kho
            </div>
            <div className="text-base sm:text-lg font-black text-emerald-700">
              {totalProductsCount} sản phẩm
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search box */}
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên thương hiệu, mã thương hiệu (TH-...), hoặc công ty..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277] font-medium"
            />
          </div>

          {/* Filter by Company / Supplier (Công ty A) */}
          <div className="min-w-[220px]">
            <CustomSelect
              value={filterSupplierId}
              onChange={setFilterSupplierId}
              options={[
                { value: 'ALL', label: '🏢 Tất cả công ty phân phối' },
                ...suppliers.map((s) => ({ value: String(s.id), label: s.name }))
              ]}
              rounded="rounded-xl"
              searchable={suppliers.length > 4}
            />
          </div>

          {/* Filter by Country */}
          <div className="min-w-[160px]">
            <CustomSelect
              value={filterCountry}
              onChange={setFilterCountry}
              options={[
                { value: 'ALL', label: '🌍 Tất cả quốc gia' },
                ...distinctCountries.map((c) => ({ value: c, label: `🌐 ${c}` }))
              ]}
              rounded="rounded-xl"
            />
          </div>
        </div>
      </div>

      {/* Brands Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400 font-medium">
            Đang tải dữ liệu thương hiệu...
          </div>
        ) : filteredBrands.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Sparkles className="w-6 h-6" />
            </div>
            <p className="text-xs text-slate-500 font-semibold">
              Không tìm thấy thương hiệu mỹ phẩm nào phù hợp với bộ lọc
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase text-[11px]">
                  <th className="py-3 px-4">Mã TH</th>
                  <th className="py-3 px-4">Thương Hiệu (B)</th>
                  <th className="py-3 px-4">Công Ty Phân Phối (A)</th>
                  <th className="py-3 px-4">Quốc Gia</th>
                  <th className="py-3 px-4">Mặt Hàng</th>
                  <th className="py-3 px-4">Mô Tả Định Vị</th>
                  <th className="py-3 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBrands.map((b) => (
                  <tr key={b.brandId} className="hover:bg-[#F4FCF7] transition-colors group">
                    <td className="py-3.5 px-4 font-mono font-bold text-[#036666]">
                      <span className="bg-[#E8F8F0] px-2 py-0.5 rounded-lg border border-[#BDEFD4]">
                        {b.brandCode}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-emerald-50 text-[#036666] flex items-center justify-center shrink-0 font-black border border-emerald-100">
                          {b.brandName ? b.brandName.charAt(0) : 'B'}
                        </div>
                        <div>
                          <div className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                            <span>{b.brandName}</span>
                            <Sparkles className="w-3 h-3 text-amber-500" />
                          </div>
                          <div className="text-[10px] text-slate-400">ID #{b.brandId}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="line-clamp-1">{b.supplierName || 'Chưa liên kết'}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                        <Globe2 className="w-3 h-3 text-purple-500" />
                        {b.country || 'Quốc tế'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                        <Package className="w-3 h-3 text-slate-500" />
                        {b.productCount || 0} SP
                      </span>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs text-slate-500 text-[11px] truncate">
                      {b.description || 'Chưa có mô tả'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(b)}
                          className="p-1.5 text-slate-500 hover:text-[#036666] hover:bg-[#E8F8F0] rounded-lg transition-colors cursor-pointer"
                          title="Chỉnh sửa thông tin"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setBrandToDelete(b)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Xóa thương hiệu"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Thêm / Chỉnh Sửa Thương Hiệu */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingBrand ? 'Cập Nhật Thương Hiệu Mỹ Phẩm' : 'Thêm Thương Hiệu Mới'}
        subtitle="Liên kết Nhà cung cấp / Công ty phân phối (Công ty A) với Thương hiệu mỹ phẩm (Thương hiệu B)"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Chọn Công ty phân phối (Công ty A) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Công Ty / Nhà Phân Phối (Công ty A) <span className="text-rose-500">*</span>
            </label>
            <CustomSelect
              value={formData.supplierId}
              onChange={(val) => setFormData({ ...formData, supplierId: val })}
              options={suppliers.map((s) => ({
                value: String(s.id),
                label: `🏢 ${s.name} (${s.supplierCode || 'NCC'})`
              }))}
              placeholder="-- Chọn công ty phân phối --"
              required={true}
              rounded="rounded-xl"
              searchable={suppliers.length > 3}
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Ví dụ: Công ty TNHH L'Oréal Việt Nam, AmorePacific, Shiseido...
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Mã Thương hiệu */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mã Thương Hiệu</label>
              <input
                type="text"
                readOnly
                disabled
                value={formData.brandCode}
                placeholder="VD: TH-LRP"
                className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-mono font-bold uppercase text-slate-600 cursor-not-allowed"
              />
            </div>

            {/* Tên thương hiệu (Thương hiệu B) */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tên Thương Hiệu (Thương hiệu B) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.brandName}
                onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
                placeholder="VD: La Roche-Posay, Innisfree, MAC..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277] font-semibold text-slate-800"
              />
            </div>
          </div>

          {/* Xuất xứ Quốc gia */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Quốc gia xuất xứ <span className="text-rose-500">*</span>
            </label>
            <CustomSelect
              value={formData.country}
              onChange={(val) => setFormData({ ...formData, country: val })}
              options={[
                { value: 'Pháp', label: '🇫🇷 Pháp (France)' },
                { value: 'Hàn Quốc', label: '🇰🇷 Hàn Quốc (Korea)' },
                { value: 'Nhật Bản', label: '🇯🇵 Nhật Bản (Japan)' },
                { value: 'Mỹ', label: '🇺🇸 Mỹ (USA)' },
                { value: 'Việt Nam', label: '🇻🇳 Việt Nam' },
                { value: 'Đức', label: '🇩🇪 Đức (Germany)' },
                { value: 'Anh', label: '🇬🇧 Vương quốc Anh (UK)' },
                { value: 'Canada', label: '🇨🇦 Canada' },
                { value: 'Úc', label: '🇦🇺 Úc (Australia)' }
              ]}
              rounded="rounded-xl"
            />
          </div>

          {/* Mô tả giới thiệu */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Mô tả & Định vị thương hiệu
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="VD: Chuyên các dòng dược mỹ phẩm làm dịu da, phục hồi hàng rào bảo vệ cho da nhạy cảm..."
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
            />
          </div>

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] rounded-xl shadow-md shadow-[#248277]/20 transition-all cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Đang lưu...' : editingBrand ? 'Cập Nhật' : 'Lưu Thương Hiệu'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Xác Nhận Xóa */}
      <Modal
        isOpen={!!brandToDelete}
        onClose={() => setBrandToDelete(null)}
        title="Xác Nhận Xóa Thương Hiệu"
        subtitle="Hành động này sẽ gỡ bỏ thương hiệu khỏi danh mục quản lý"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Bạn có chắc chắn muốn xóa thương hiệu{' '}
            <strong className="text-rose-600 font-bold">"{brandToDelete?.brandName}"</strong> (Mã:{' '}
            <span className="font-mono font-bold">{brandToDelete?.brandCode}</span>)?
          </p>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setBrandToDelete(null)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={handleDelete}
              className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-md shadow-rose-600/20 transition-all cursor-pointer disabled:opacity-50"
            >
              {deleting ? 'Đang xóa...' : 'Xóa Thương Hiệu'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
