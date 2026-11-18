import React, { useState, useEffect } from 'react';
import {
  Truck,
  Plus,
  Search,
  Phone,
  Mail,
  MapPin,
  Building2,
  Trash2,
  Edit2,
  ArrowUpDown,
  AlertTriangle,
  Package,
  FileSpreadsheet
} from 'lucide-react';
import { warehouseService } from '../services/warehouseService';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import CustomSelect from '../components/CustomSelect';

export default function SuppliersView() {
  const { user } = useAuth();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [sortBy, setSortBy] = useState('name_asc'); // name_asc, name_desc, id_desc, id_asc

  // Modal State (Add & Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [formData, setFormData] = useState({ supplierCode: '', name: '', phone: '', email: '', address: '' });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Delete Modal State
  const [supplierToDelete, setSupplierToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Check role: Only ADMIN and MANAGER can add/edit/delete
  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await warehouseService.getSuppliers();
      setSuppliers(res.suppliers || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingSupplier(null);
    setFormData({ supplierCode: '', name: '', phone: '', email: '', address: '' });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const openEditModal = (s) => {
    setEditingSupplier(s);
    setFormData({
      supplierCode: s.supplierCode || '',
      name: s.name || '',
      phone: s.phone || '',
      email: s.email || '',
      address: s.address || ''
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const validatePhone = (phone) => {
    const clean = (phone || '').trim();
    if (!clean) return 'Vui lòng nhập số điện thoại liên hệ của nhà cung cấp';
    if (!clean.startsWith('0')) return 'Số điện thoại phải bắt đầu bằng số 0 (Ví dụ: 02838299888 hoặc 0901234567)';
    if (!/^[0-9]{10,11}$/.test(clean)) {
      return `Số điện thoại phải gồm 10 hoặc 11 chữ số (Hiện tại: ${clean.length} số)`;
    }
    return '';
  };

  const validateEmail = (email) => {
    const clean = (email || '').trim();
    if (!clean) return 'Vui lòng nhập địa chỉ email của nhà cung cấp';
    if (!clean.includes('@')) {
      return 'Email phải chứa ký tự @ (Ví dụ: ncc@gmail.com hoặc contact@loreal.vn)';
    }
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(clean)) {
      return 'Email không đúng định dạng chuẩn (Ví dụ: ncc@gmail.com hoặc contact@loreal.vn)';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setErrorMsg('Vui lòng nhập tên công ty / nhà phân phối');
      return;
    }

    const phoneError = validatePhone(formData.phone);
    if (phoneError) {
      setErrorMsg(phoneError);
      return;
    }

    const emailError = validateEmail(formData.email);
    if (emailError) {
      setErrorMsg(emailError);
      return;
    }

    setSaving(true);
    setErrorMsg('');
    try {
      const cleanPayload = {
        supplierCode: formData.supplierCode ? formData.supplierCode.trim().toUpperCase() : null,
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim().toLowerCase(),
        address: formData.address.trim()
      };
      if (editingSupplier) {
        await warehouseService.updateSupplier(editingSupplier.id, cleanPayload);
      } else {
        await warehouseService.createSupplier(cleanPayload);
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Lỗi khi lưu nhà cung cấp');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!supplierToDelete) return;
    setDeleting(true);
    try {
      await warehouseService.deleteSupplier(supplierToDelete.id);
      setSupplierToDelete(null);
      await loadData();
    } catch (err) {
      alert(err.message || 'Không thể xóa nhà cung cấp');
    } finally {
      setDeleting(false);
    }
  };

  // Filter & Sort
  const filtered = suppliers
    .filter(s => {
      const kw = keyword.toLowerCase().trim();
      return (
        !kw ||
        s.supplierCode?.toLowerCase().includes(kw) ||
        s.name?.toLowerCase().includes(kw) ||
        (s.phone && s.phone.includes(kw)) ||
        (s.email && s.email.toLowerCase().includes(kw)) ||
        (s.address && s.address.toLowerCase().includes(kw))
      );
    })
    .sort((a, b) => {
      if (sortBy === 'name_asc') return (a.name || '').localeCompare(b.name || '', 'vi');
      if (sortBy === 'name_desc') return (b.name || '').localeCompare(a.name || '', 'vi');
      if (sortBy === 'id_desc') return (b.id || 0) - (a.id || 0);
      if (sortBy === 'id_asc') return (a.id || 0) - (b.id || 0);
      return 0;
    });

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-forest-950 tracking-tight flex items-center gap-2">
            <Truck className="w-6 h-6 text-forest-700" />
            <span>Mạng Lưới Đối Tác & Nhà Cung Ứng Quốc Tế</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Liên kết và quản trị các thương hiệu mỹ phẩm chính ngạch hàng đầu toàn cầu (L'Oréal, Shiseido, AmorePacific, Estée Lauder...)
          </p>
        </div>

        {canManage && (
          <button
            onClick={openCreateModal}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white rounded-xl text-xs font-bold shadow-md shadow-[#248277]/20 transition-all shrink-0 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Thiết Lập Đối Tác Mới</span>
          </button>
        )}
      </div>

      {/* Search & Sort Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo tên nhà cung cấp, số điện thoại, email, địa chỉ..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
          />
        </div>

        {/* Sort by Supplier */}
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-slate-400 shrink-0" />
          <CustomSelect
            value={sortBy}
            onChange={(val) => setSortBy(val)}
            options={[
              { value: 'name_asc', label: 'Tên A → Z' },
              { value: 'name_desc', label: 'Tên Z → A' },
              { value: 'id_desc', label: 'Mới nhất' },
              { value: 'id_asc', label: 'Cũ nhất' }
            ]}
            className="w-40"
            rounded="rounded-xl"
          />

          <span className="text-xs text-slate-500 whitespace-nowrap pl-2 border-l border-slate-200">
            {filtered.length} đối tác
          </span>
        </div>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <div className="col-span-full py-12 text-center text-slate-400">
            Đang tải danh sách nhà cung cấp...
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400">
            Không tìm thấy nhà cung cấp nào phù hợp với từ khóa
          </div>
        ) : (
          filtered.map((s) => (
            <div
              key={s.id}
              className="bg-white p-5 rounded-2xl border border-forest-100/80 shadow-sm hover:border-forest-300 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-forest-100 to-forest-50 text-forest-800 border border-forest-200/60 flex items-center justify-center font-bold text-sm shrink-0 shadow-sm">
                      <Building2 className="w-5 h-5 text-forest-700" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm leading-snug">{s.name}</h3>
                      <div className="flex items-center gap-1.5 mt-1">
                        {s.supplierCode && (
                          <span className="text-[10px] text-emerald-800 font-mono font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            MNCC: {s.supplierCode}
                          </span>
                        )}
                        <span className="text-[10px] text-slate-400 font-mono bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                          ID: #{s.id}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions for MANAGER & ADMIN */}
                  {canManage && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => openEditModal(s)}
                        title="Chỉnh sửa thông tin NCC"
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setSupplierToDelete(s)}
                        title="Xóa nhà cung cấp"
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-2 text-xs text-slate-600 mt-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="font-medium text-slate-700">{s.phone || 'Chưa cập nhật số điện thoại'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span className="text-slate-600">{s.email || 'Chưa cập nhật email'}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                    <span className="text-slate-500 leading-tight">{s.address || 'Chưa cập nhật địa chỉ'}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100/70 flex items-center justify-between text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-medium">
                  Đối tác chính thức
                </span>
                <span>Hợp tác cung ứng mỹ phẩm</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Add / Edit Supplier */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSupplier ? 'Chỉnh Sửa Nhà Cung Cấp' : 'Thêm Đối Tác Cung Ứng Mỹ Phẩm'}
        subtitle="Thông tin pháp lý, đầu mối liên lạc và địa chỉ kho cung cấp"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mã NCC (MNCC)
              </label>
              <input
                type="text"
                value={formData.supplierCode}
                onChange={(e) => setFormData({ ...formData, supplierCode: e.target.value.toUpperCase() })}
                placeholder="VD: NCC-LOREAL"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono font-bold uppercase focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tên công ty / Nhà phân phối <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="VD: Tập đoàn Mỹ phẩm Shiseido Việt Nam"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Số điện thoại liên hệ <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  maxLength={11}
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 11) })}
                  placeholder="02838299888 hoặc 0901234567"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277] font-mono font-bold"
                />
              </div>
              <div className="flex items-center justify-between text-[10px] mt-1">
                {formData.phone && (!formData.phone.startsWith('0') || formData.phone.length < 10) ? (
                  <span className="text-rose-500 font-semibold">
                    {!formData.phone.startsWith('0') ? 'Phải bắt đầu bằng số 0' : 'Gồm 10 hoặc 11 chữ số'}
                  </span>
                ) : formData.phone ? (
                  <span className="text-emerald-600 font-medium">✓ Số điện thoại hợp lệ</span>
                ) : (
                  <span className="text-slate-400">10-11 số, bắt đầu số 0</span>
                )}
                <span className="font-mono text-slate-400">
                  {formData.phone.length}/10-11
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email / Gmail doanh nghiệp <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="supply@shiseido.vn hoặc ncc@gmail.com"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
                />
              </div>
              <div className="text-[10px] mt-1">
                {formData.email && !formData.email.includes('@') ? (
                  <span className="text-rose-500 font-semibold block">
                    ⚠️ Email phải chứa ký tự @ (Ví dụ: ncc@gmail.com)
                  </span>
                ) : formData.email && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(formData.email) ? (
                  <span className="text-rose-500 font-semibold block">
                    ⚠️ Định dạng email chưa hợp lệ (Ví dụ: contact@ncc.vn)
                  </span>
                ) : formData.email ? (
                  <span className="text-emerald-600 font-medium block">✓ Email hợp lệ</span>
                ) : (
                  <span className="text-slate-400 block">Ví dụ: ncc@gmail.com</span>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Địa chỉ văn phòng / Kho giao hàng
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Tòa nhà Vincom Center, Quận 1, TP.HCM"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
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
              {saving ? 'Đang lưu...' : (editingSupplier ? 'Cập Nhật' : 'Thêm Nhà Cung Cấp')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Confirm Delete Supplier */}
      <Modal
        isOpen={!!supplierToDelete}
        onClose={() => setSupplierToDelete(null)}
        title="Xóa Nhà Cung Cấp"
        subtitle="Xác nhận gỡ bỏ đối tác cung ứng khỏi hệ thống"
        maxWidth="max-w-md"
      >
        {supplierToDelete && (
          <div className="space-y-4">
            <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
              <span>
                Bạn có chắc muốn xóa nhà cung cấp <strong>{supplierToDelete.name}</strong>?
                Lưu ý: Không thể xóa đối tác đã từng phát sinh phiếu nhập kho.
              </span>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setSupplierToDelete(null)}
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
