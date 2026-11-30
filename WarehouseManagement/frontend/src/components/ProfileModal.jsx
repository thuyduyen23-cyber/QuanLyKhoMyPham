import React, { useState, useEffect } from 'react';
import {
  User,
  CreditCard,
  Phone,
  Mail,
  ShieldCheck,
  Building2,
  Briefcase,
  Key,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Save,
  X,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { warehouseService } from '../services/warehouseService';
import Modal from './Modal';

// Bộ đánh giá độ mạnh mật khẩu chuẩn doanh nghiệp
function PasswordStrengthBar({ password }) {
  if (!password) return null;
  const hasMinLen = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[@$!%*?&#._-]/.test(password);

  let score = 0;
  if (hasMinLen) score++;
  if (hasUpper && hasLower) score++;
  if (hasNumber) score++;
  if (hasSpecial) score++;

  const levels = [
    { text: 'Rất yếu', color: 'bg-rose-500', width: 'w-1/4', textColor: 'text-rose-600' },
    { text: 'Trung bình', color: 'bg-amber-500', width: 'w-2/4', textColor: 'text-amber-600' },
    { text: 'Khá mạnh', color: 'bg-blue-500', width: 'w-3/4', textColor: 'text-blue-600' },
    { text: 'Rất mạnh (Chuẩn Doanh Nghiệp)', color: 'bg-emerald-500', width: 'w-full', textColor: 'text-emerald-600' }
  ];
  const current = levels[Math.max(0, score - 1)] || levels[0];

  return (
    <div className="space-y-1.5 pt-2 animate-in fade-in">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-slate-500 font-medium">Bảo mật mật khẩu:</span>
        <span className={`font-bold ${current.textColor}`}>{current.text}</span>
      </div>
      <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
        <div className={`h-full ${current.color} ${current.width} transition-all duration-300 rounded-full`} />
      </div>
      <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[10px] text-slate-500 pt-1">
        <span className={hasMinLen ? 'text-emerald-600 font-semibold' : 'text-slate-400'}>
          {hasMinLen ? '✓' : '○'} Tối thiểu 8 ký tự
        </span>
        <span className={(hasUpper && hasLower) ? 'text-emerald-600 font-semibold' : 'text-slate-400'}>
          {(hasUpper && hasLower) ? '✓' : '○'} Chữ hoa & chữ thường
        </span>
        <span className={hasNumber ? 'text-emerald-600 font-semibold' : 'text-slate-400'}>
          {hasNumber ? '✓' : '○'} Chữ số (0-9)
        </span>
        <span className={hasSpecial ? 'text-emerald-600 font-semibold' : 'text-slate-400'}>
          {hasSpecial ? '✓' : '○'} Ký tự đặc biệt (@$!%*...)
        </span>
      </div>
    </div>
  );
}

export default function ProfileModal({ isOpen, onClose }) {
  const { user, updateUserContext } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    citizenId: '',
    email: '',
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (user && isOpen) {
      setFormData({
        fullName: user.fullName || '',
        phoneNumber: user.phoneNumber || '',
        citizenId: user.citizenId || '',
        email: user.email || '',
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setShowPasswordChange(false);
      setErrorMsg('');
      setSuccessMsg('');
    }
  }, [user, isOpen]);

  if (!isOpen || !user) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const isAdmin = user.role === 'ADMIN';

    // Ràng buộc 1: Họ và tên nhân sự
    const cleanName = formData.fullName.trim();
    if (!cleanName || cleanName.length < 3 || cleanName.length > 50) {
      setErrorMsg('Họ và tên phải từ 3 đến 50 ký tự');
      return;
    }
    if (!isAdmin && (!/^[a-zA-ZÀ-ỹ\s]+$/.test(cleanName) || cleanName.split(/\s+/).length < 2)) {
      setErrorMsg('Họ và tên phải gồm ít nhất 2 từ (Họ và Tên) và không chứa số hay ký tự đặc biệt');
      return;
    }

    const cleanCccd = formData.citizenId.trim();
    const cleanPhone = formData.phoneNumber.trim();
    const cleanEmail = formData.email.trim();

    if (!isAdmin) {
      // Ràng buộc 2: CCCD đúng 12 số, bắt đầu bằng 0
      if (!cleanCccd) {
        setErrorMsg('Vui lòng nhập số Căn cước công dân (CCCD)');
        return;
      }
      if (!/^0[0-9]{11}$/.test(cleanCccd)) {
        setErrorMsg('Số CCCD phải gồm đúng 12 chữ số và bắt đầu bằng số 0 (chuẩn CCCD Việt Nam)');
        return;
      }

      // Ràng buộc 3: SĐT đúng 10 số, bắt đầu bằng 0
      if (!cleanPhone) {
        setErrorMsg('Vui lòng nhập số điện thoại liên lạc');
        return;
      }
      if (!/^0[0-9]{9}$/.test(cleanPhone)) {
        setErrorMsg('Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng số 0 (Ví dụ: 0901234567)');
        return;
      }

      // Ràng buộc 4: Email chuẩn doanh nghiệp (bắt buộc có ký tự @ và đúng cấu trúc)
      if (!cleanEmail) {
        setErrorMsg('Vui lòng nhập địa chỉ email định danh nhân sự');
        return;
      }
      if (!cleanEmail.includes('@')) {
        setErrorMsg('Email phải chứa ký tự @ (Ví dụ: nhanvien@gmail.com hoặc nhanvien@cosmetic.vn)');
        return;
      }
      if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(cleanEmail)) {
        setErrorMsg('Email không đúng định dạng chuẩn (Ví dụ: nhanvien@gmail.com hoặc nhanvien@cosmetic.vn)');
        return;
      }
    }

    // Ràng buộc 5: Đổi mật khẩu bảo mật cao (nếu thao tác)
    if (showPasswordChange && (formData.oldPassword || formData.newPassword || formData.confirmPassword)) {
      if (!formData.oldPassword) {
        setErrorMsg('Vui lòng nhập mật khẩu hiện tại để xác thực');
        return;
      }
      const newPass = formData.newPassword || '';
      if (newPass.length < 8) {
        setErrorMsg('Mật khẩu mới phải từ 8 ký tự trở lên (chuẩn bảo mật doanh nghiệp)');
        return;
      }
      if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#._-])/.test(newPass)) {
        setErrorMsg('Mật khẩu mới phải bao gồm ít nhất 1 chữ hoa, 1 chữ thường, 1 chữ số và 1 ký tự đặc biệt (@$!%*?&#._-)');
        return;
      }
      if (formData.newPassword !== formData.confirmPassword) {
        setErrorMsg('Mật khẩu xác nhận không khớp với mật khẩu mới');
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        fullName: cleanName,
        phoneNumber: isAdmin ? '' : cleanPhone,
        citizenId: isAdmin ? '' : cleanCccd,
        email: isAdmin ? '' : cleanEmail,
        oldPassword: showPasswordChange ? formData.oldPassword : '',
        newPassword: showPasswordChange ? formData.newPassword : ''
      };

      const updated = await warehouseService.updateProfile(payload, user.username);
      updateUserContext(updated);
      setSuccessMsg('Hồ sơ cá nhân và thông tin định danh đã được cập nhật thành công!');
      setTimeout(() => {
        setSuccessMsg('');
      }, 3500);
    } catch (err) {
      setErrorMsg(err.message || 'Không thể cập nhật hồ sơ');
    } finally {
      setSaving(false);
    }
  };

  let roleBadgeColor = 'bg-teal-50 text-teal-800 border-teal-200';
  let roleTitle = 'Nhân viên kho (STAFF)';
  if (user.role === 'ADMIN') {
    roleBadgeColor = 'bg-forest-50 text-forest-900 border-forest-200';
    roleTitle = 'Quản trị viên (ADMIN)';
  } else if (user.role === 'MANAGER') {
    roleBadgeColor = 'bg-amber-50 text-amber-800 border-amber-200';
    roleTitle = 'Quản lý kho (MANAGER)';
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Hồ Sơ Cá Nhân & Định Danh Nhân Sự"
      subtitle="Thiết lập thông tin định danh pháp lý, số liên hệ nội bộ và quản trị an toàn mật khẩu"
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Khối tóm tắt tài khoản (Readonly) */}
        <div className="p-4 bg-forest-50/50 rounded-2xl border border-forest-100 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#248277] to-[#88D4AB] text-white font-black text-lg flex items-center justify-center shadow-md shadow-[#248277]/20">
              {user.fullName ? user.fullName.charAt(0) : 'U'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm">{user.fullName}</span>
                <span className="font-mono text-xs text-forest-800 bg-white px-2 py-0.5 rounded font-semibold border border-forest-200 shadow-xs">
                  @{user.username}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                {user.role !== 'ADMIN' && (
                  <>
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>{user.branchName || 'Kho Tổng Trực Thuộc'}</span>
                    <span>•</span>
                  </>
                )}
                <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                <span>{user.position || (user.role === 'ADMIN' ? 'Quản trị viên Hệ thống' : 'Chuyên viên')}</span>
              </div>
            </div>
          </div>

          <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-xl border ${roleBadgeColor}`}>
            <ShieldCheck className="w-3.5 h-3.5" />
            {user.role}
          </span>
        </div>

        <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 text-[#248277] shrink-0" />
          <span>
            {user.role === 'ADMIN' ? (
              <>Tài khoản Quản trị viên (<strong>ADMIN</strong>) quản lý hệ thống chung nên không cần số điện thoại, email hay chi nhánh trực thuộc. Bạn có thể cập nhật tên hiển thị hoặc mật khẩu.</>
            ) : (
              <>Bạn chỉ được phép cập nhật thông tin liên hệ cá nhân và mật khẩu. Quyền hạn vai trò, điểm kho và trạng thái khóa/mở tài khoản do <strong>Quản trị viên (ADMIN)</strong> điều chỉnh (không thể tự khóa hay xóa tài khoản của chính mình).</>
            )}
          </span>
        </div>

        {/* Khối Thông Tin Chỉnh Sửa Được */}
        <div className="space-y-3 pt-1">
          <h4 className="text-xs font-bold text-forest-950 uppercase tracking-wider flex items-center gap-1.5">
            <User className="w-4 h-4 text-forest-700" />
            <span>{user.role === 'ADMIN' ? 'Thông Tin Tài Khoản Quản Trị' : 'Thông Tin Cá Nhân & Liên Hệ Nội Bộ'}</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className={user.role === 'ADMIN' ? 'sm:col-span-2' : ''}>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {user.role === 'ADMIN' ? 'Tên hiển thị Quản trị viên' : 'Họ và tên nhân sự'} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Nhập họ và tên"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-forest-700/20 focus:border-forest-700 font-medium"
              />
              {user.role !== 'ADMIN' && (
                <p className="text-[10px] text-slate-400 mt-1">Gồm tối thiểu 2 từ, chỉ chữ cái và khoảng trắng</p>
              )}
            </div>

            {user.role !== 'ADMIN' && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Căn cước công dân (CCCD) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <CreditCard className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      maxLength={12}
                      required
                      placeholder="001095012345"
                      value={formData.citizenId}
                      onChange={(e) => setFormData({ ...formData, citizenId: e.target.value.replace(/\D/g, '') })}
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-semibold text-slate-800 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] mt-1">
                    <span className={formData.citizenId && !/^0[0-9]{11}$/.test(formData.citizenId) ? 'text-rose-500 font-semibold' : 'text-slate-400'}>
                      12 số, bắt đầu bằng 0
                    </span>
                    <span className="font-mono text-slate-400">
                      {formData.citizenId.length}/12
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Số điện thoại liên lạc <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      maxLength={10}
                      required
                      placeholder="0901234567"
                      value={formData.phoneNumber}
                      onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value.replace(/\D/g, '') })}
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-semibold text-slate-800 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] mt-1">
                    <span className={formData.phoneNumber && !/^0[0-9]{9}$/.test(formData.phoneNumber) ? 'text-rose-500 font-semibold' : 'text-slate-400'}>
                      10 số, bắt đầu bằng 0
                    </span>
                    <span className="font-mono text-slate-400">
                      {formData.phoneNumber.length}/10
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email định danh nhân sự <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      placeholder="nhanvien@cosmetic.vn"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                    />
                  </div>
                  {formData.email && !formData.email.includes('@') ? (
                    <span className="text-[10px] text-rose-500 font-semibold block mt-1">
                      ⚠️ Email phải chứa ký tự @ (Ví dụ: nhanvien@gmail.com)
                    </span>
                  ) : formData.email && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(formData.email) ? (
                    <span className="text-[10px] text-rose-500 font-semibold block mt-1">
                      ⚠️ Email không đúng định dạng chuẩn (VD: ten@gmail.com hoặc ten@congty.com)
                    </span>
                  ) : formData.email ? (
                    <span className="text-[10px] text-emerald-600 font-medium block mt-1">✓ Email hợp lệ</span>
                  ) : (
                    <p className="text-[10px] text-slate-400 mt-1">Định dạng email chuẩn (VD: ten@gmail.com)</p>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Mục đổi mật khẩu (Collapsible) */}
        <div className="pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowPasswordChange(!showPasswordChange)}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5 transition-colors"
            >
              <Key className="w-3.5 h-3.5" />
              <span>{showPasswordChange ? 'Đóng mục đổi mật khẩu' : 'Đổi mật khẩu tài khoản'}</span>
            </button>
            {showPasswordChange && (
              <span className="text-[10px] text-slate-400">Bỏ trống nếu giữ nguyên mật khẩu hiện tại</span>
            )}
          </div>

          {showPasswordChange && (
            <div className="mt-3 p-3.5 bg-indigo-50/50 rounded-2xl border border-indigo-100 space-y-3 animate-in fade-in duration-200">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Mật khẩu hiện tại <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showOldPass ? 'text' : 'password'}
                    value={formData.oldPassword}
                    onChange={(e) => setFormData({ ...formData, oldPassword: e.target.value })}
                    placeholder="Nhập mật khẩu đang sử dụng"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOldPass(!showOldPass)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showOldPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Mật khẩu mới <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPass ? 'text' : 'password'}
                      value={formData.newPassword}
                      onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                      placeholder="Tối thiểu 8 ký tự, đủ loại ký tự"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass(!showNewPass)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showNewPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Xác nhận mật khẩu mới <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    placeholder="Nhập lại chính xác mật khẩu mới"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              {/* Thanh đo độ an toàn mật khẩu */}
              {formData.newPassword && (
                <PasswordStrengthBar password={formData.newPassword} />
              )}
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
          >
            Đóng
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white text-xs font-bold rounded-xl shadow-md shadow-[#248277]/20 transition-all flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Đang lưu...' : 'Lưu Thay Đổi'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
