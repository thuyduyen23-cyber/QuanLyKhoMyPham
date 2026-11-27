import React, { useState, useEffect } from 'react';
import { Building2, Phone, Mail, MapPin, CheckCircle2, XCircle, Edit2, Plus } from 'lucide-react';
import { warehouseService } from '../services/warehouseService';
import Modal from '../components/Modal';

export default function BranchesView() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit / Add Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState(null);
  const [formData, setFormData] = useState({
    branchName: '',
    address: '',
    phoneNumber: '',
    email: '',
    isActive: true
  });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [filterStatus, setFilterStatus] = useState('ACTIVE'); // ACTIVE (ẩn kho ngừng hoạt động), ALL (hiện tất cả), INACTIVE (chỉ kho đã ẩn)

  const handleToggleBranchStatus = async (branch) => {
    const nextActive = !branch.isActive;
    try {
      await warehouseService.updateBranch(branch.branchId, {
        ...branch,
        isActive: nextActive
      });
      await loadBranches();
    } catch (err) {
      alert(err.message || 'Không thể cập nhật trạng thái điểm kho');
    }
  };

  const filteredBranches = branches.filter((b) => {
    const active = b.isActive !== false;
    if (filterStatus === 'ACTIVE') return active;
    if (filterStatus === 'INACTIVE') return !active;
    return true;
  });
  const activeBranchCount = branches.filter(b => b.isActive !== false).length;
  const inactiveBranchCount = branches.filter(b => b.isActive === false).length;

  useEffect(() => {
    loadBranches();
  }, []);

  const loadBranches = async () => {
    setLoading(true);
    try {
      const res = await warehouseService.getBranches();
      setBranches(res.branches);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (b) => {
    setEditingBranch(b);
    setFormData({
      branchName: b.branchName,
      address: b.address || '',
      phoneNumber: b.phoneNumber || '',
      email: b.email || '',
      isActive: b.isActive ?? true
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingBranch(null);
    setFormData({
      branchName: '',
      address: '',
      phoneNumber: '',
      email: '',
      isActive: true
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const validatePhone = (phone) => {
    const clean = (phone || '').trim();
    if (!clean) return 'Vui lòng nhập số điện thoại kho';
    if (!clean.startsWith('0')) return 'Số điện thoại phải bắt đầu bằng số 0 (Ví dụ: 02438889999 hoặc 0901234567)';
    if (!/^[0-9]{10,11}$/.test(clean)) {
      return `Số điện thoại phải gồm 10 hoặc 11 chữ số (Hiện tại: ${clean.length} số)`;
    }
    return '';
  };

  const validateEmail = (email) => {
    const clean = (email || '').trim();
    if (!clean) return 'Vui lòng nhập địa chỉ email kho';
    if (!clean.includes('@')) {
      return 'Email phải chứa ký tự @ (Ví dụ: kho.hanoi@cosmetics.vn hoặc kho@gmail.com)';
    }
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(clean)) {
      return 'Email không đúng định dạng chuẩn (Ví dụ: kho.hanoi@cosmetics.vn hoặc kho@gmail.com)';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.branchName.trim()) {
      setErrorMsg('Vui lòng nhập tên điểm kho');
      return;
    }

    const phoneError = validatePhone(formData.phoneNumber);
    if (phoneError) {
      setErrorMsg(phoneError);
      return;
    }

    const emailError = validateEmail(formData.email);
    if (emailError) {
      setErrorMsg(emailError);
      return;
    }

    const cleanName = formData.branchName.trim();
    const cleanAddr = formData.address.trim();
    const cleanPhone = formData.phoneNumber.trim();
    const cleanEmail = formData.email.trim().toLowerCase();

    if (!cleanAddr) {
      setErrorMsg('Vui lòng nhập địa chỉ kho');
      return;
    }

    const excludeId = editingBranch ? Number(editingBranch.branchId) : null;
    if (branches.some(b => Number(b.branchId) !== excludeId && (b.branchName || '').trim().toLowerCase() === cleanName.toLowerCase())) {
      setErrorMsg(`Tên điểm kho "${cleanName}" đã tồn tại trên hệ thống!`);
      return;
    }
    if (branches.some(b => Number(b.branchId) !== excludeId && (b.phoneNumber || '').trim() === cleanPhone)) {
      setErrorMsg(`Số điện thoại "${cleanPhone}" đã được sử dụng bởi điểm kho khác!`);
      return;
    }
    if (branches.some(b => Number(b.branchId) !== excludeId && (b.email || '').trim().toLowerCase() === cleanEmail)) {
      setErrorMsg(`Email "${cleanEmail}" đã được sử dụng bởi điểm kho khác!`);
      return;
    }
    if (branches.some(b => Number(b.branchId) !== excludeId && (b.address || '').trim().toLowerCase() === cleanAddr.toLowerCase())) {
      setErrorMsg(`Địa chỉ "${cleanAddr}" đã bị trùng với một điểm kho khác trên hệ thống!`);
      return;
    }

    setSaving(true);
    setErrorMsg('');
    try {
      const cleanPayload = {
        ...formData,
        branchName: formData.branchName.trim(),
        address: formData.address.trim(),
        phoneNumber: formData.phoneNumber.trim(),
        email: formData.email.trim().toLowerCase()
      };
      if (editingBranch) {
        await warehouseService.updateBranch(editingBranch.branchId, cleanPayload);
      } else {
        await warehouseService.createBranch(cleanPayload);
      }
      setIsModalOpen(false);
      loadBranches();
    } catch (err) {
      setErrorMsg(err.message || 'Lỗi khi lưu thông tin kho');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-forest-950 tracking-tight flex items-center gap-2">
            <Building2 className="w-6 h-6 text-forest-700" />
            <span>Mạng Lưới Điểm Kho & Chi Nhánh Toàn Chuỗi</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Cấu hình hệ thống trung tâm phân phối (Hub) và kho vệ tinh vùng, điều hòa dự trữ và cung ứng thị trường
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center bg-white border border-slate-200 rounded-xl p-1 text-xs font-bold shadow-2xs">
            <button
              type="button"
              onClick={() => setFilterStatus('ACTIVE')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                filterStatus === 'ACTIVE'
                  ? 'bg-[#248277] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Đang hoạt động ({activeBranchCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterStatus('ALL')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                filterStatus === 'ALL'
                  ? 'bg-[#248277] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Tất cả ({branches.length})
            </button>
            {inactiveBranchCount > 0 && (
              <button
                type="button"
                onClick={() => setFilterStatus('INACTIVE')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  filterStatus === 'INACTIVE'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Kho đã ẩn / Ngừng ({inactiveBranchCount})
              </button>
            )}
          </div>

          <button
            onClick={openCreateModal}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white rounded-xl text-xs font-bold shadow-md shadow-[#248277]/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thiết Lập Điểm Kho Mới</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-full py-12 text-center text-slate-400">
            Đang tải dữ liệu chi nhánh...
          </div>
        ) : filteredBranches.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400 bg-white rounded-2xl border border-slate-200/80 text-xs">
            Không có điểm kho nào trong danh sách lọc hiện tại.
          </div>
        ) : (
          filteredBranches.map((b) => (
            <div
              key={b.branchId}
              className={`bg-white rounded-2xl border p-5 shadow-sm transition-all flex flex-col justify-between group ${
                b.isActive !== false
                  ? 'border-forest-100/80 hover:border-forest-300 hover:shadow-md'
                  : 'border-slate-200 bg-slate-50/70 opacity-85'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-forest-100 to-forest-50 text-forest-800 border border-forest-200/60 flex items-center justify-center font-bold text-sm">
                    🏢
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        b.isActive !== false
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {b.isActive !== false ? (
                        <>
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Đang hoạt động
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3 h-3 text-amber-600" />
                          Đã ngừng / Ẩn kho
                        </>
                      )}
                    </span>
                    <button
                      onClick={() => openEditModal(b)}
                      title="Chỉnh sửa tên và thông tin kho này"
                      className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="font-bold text-slate-900 text-sm leading-snug">{b.branchName}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-[#036666] font-mono font-bold bg-[#E8F8F0] px-2 py-0.5 rounded border border-[#BDEFD4]">
                    ID Kho: #{b.branchId}
                  </span>
                </div>

                <div className="space-y-2 text-xs text-slate-600 mt-4">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>{b.address || 'Chưa cập nhật'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{b.phoneNumber || '02438889999'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="text-slate-700">{b.email || 'warehouse@cosmetics.vn'}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <button
                  onClick={() => openEditModal(b)}
                  className="text-xs font-semibold text-forest-700 hover:text-forest-950 flex items-center gap-1 cursor-pointer"
                >
                  <Edit2 className="w-3 h-3" />
                  <span>Đổi tên &amp; thông tin</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleBranchStatus(b)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                    b.isActive !== false
                      ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  {b.isActive !== false ? 'Ngừng hoạt động / Ẩn' : 'Kích hoạt lại kho'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Edit / Add Branch */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingBranch ? 'Đổi Tên Kho & Cập Nhật Thông Tin' : 'Thêm Điểm Kho Mới'}
        subtitle="Cập nhật tên gọi, địa chỉ và thông tin liên hệ của kho mỹ phẩm"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Tên Kho / Chi Nhánh *</label>
            <input
              type="text"
              required
              value={formData.branchName}
              onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
              placeholder="Nhập tên kho hoặc chi nhánh"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277] font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Địa chỉ kho *</label>
            <input
              type="text"
              required
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Nhập địa chỉ kho"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value.replace(/\D/g, '').slice(0, 11) })}
                  placeholder="Nhập số điện thoại liên hệ"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277] font-mono font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email điểm kho <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Nhập email điểm kho"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
                />
              </div>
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
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white text-xs font-bold shadow-md shadow-[#248277]/20 transition-all"
            >
              {saving ? 'Đang lưu...' : (editingBranch ? 'Lưu Thay Đổi' : 'Thêm Kho Mới')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
