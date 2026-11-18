import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  ShieldCheck,
  UserCheck,
  Building2,
  CreditCard,
  Phone,
  Mail,
  Search,
  Trash2,
  Key,
  Eye,
  EyeOff,
  CheckCircle2,
  Copy,
  Check,
  Briefcase,
  Shield,
  RefreshCw,
  AlertTriangle,
  UserX,
  Edit2,
  Server,
  Lock
} from 'lucide-react';
import { warehouseService } from '../services/warehouseService';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import CustomSelect from '../components/CustomSelect';
import { ButterflyWatermark } from '../components/ButterflyLogo';

// Helper: loại bỏ dấu tiếng Việt để tạo username tự động
function removeVietnameseTones(str) {
  if (!str) return '';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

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

// Danh mục chức vụ chuẩn hóa cho kho vận mỹ phẩm (phân cấp theo vị trí & quyền hạn)
const POSITION_GROUPS = [
  {
    group: '📋 Chuyên viên & Nhân viên kho (STAFF)',
    items: [
      'Nhân viên kiểm kho & xuất nhập',
      'Nhân viên kiểm kho',
      'Chuyên viên Nghiệp vụ Xuất Nhập Kho',
      'Chuyên viên Điều phối & Kiểm kê Kho',
      'Thủ kho mỹ phẩm',
      'Nhân viên kiểm soát HSD & Date (FEFO)',
      'Nhân viên đóng gói & dán tem phụ',
      'Kế toán kho & đối soát tồn'
    ]
  },
  {
    group: '🛡️ Cấp Quản lý & Trưởng kho (MANAGER)',
    items: [
      'Trưởng Quản lý Vận hành Kho',
      'Quản lý Vận hành Chi Nhánh',
      'Quản lý Vận hành Chi Nhánh TP.HCM',
      'Trưởng kho Mỹ Phẩm',
      'Phó trưởng kho vận',
      'Giám sát kho chi nhánh'
    ]
  },
  {
    group: '👑 Cấp Quản trị điều hành (ADMIN)',
    items: [
      'Quản trị kho cấp cao'
    ]
  }
];

const ALL_PRESET_POSITIONS = POSITION_GROUPS.flatMap(g => g.items);

// Component chọn vị trí công tác: Hỗ trợ chọn nhanh chức vụ chuẩn hoặc gõ tùy chỉnh
function PositionSelect({ value, onChange, isCustom, setIsCustom, className = '' }) {
  const isValueInPresets = ALL_PRESET_POSITIONS.includes(value);
  const showCustomInput = isCustom || (!isValueInPresets && Boolean(value));
  const selectValue = showCustomInput ? '__CUSTOM__' : value;

  const positionOptions = [
    ...POSITION_GROUPS.flatMap((g) =>
      g.items.map((item) => ({
        value: item,
        label: item,
        group: g.group,
      }))
    ),
    {
      value: '__CUSTOM__',
      label: '✏️ Tùy chỉnh khác (Tự nhập chức vụ)...',
      group: 'Khác',
    },
  ];

  return (
    <div className="space-y-2">
      <CustomSelect
        value={selectValue}
        onChange={(val) => {
          if (val === '__CUSTOM__') {
            setIsCustom(true);
            onChange('');
          } else {
            setIsCustom(false);
            onChange(val);
          }
        }}
        options={positionOptions}
        placeholder="-- Chọn chức vụ công tác có sẵn --"
        rounded="rounded-2xl"
        className={className}
        buttonClassName="py-2.5 px-3.5 bg-white border-[#BDEFD4] text-[#036666] font-medium"
        searchable={true}
      />

      {showCustomInput && (
        <div className="animate-in fade-in duration-200">
          <input
            type="text"
            autoFocus
            required
            placeholder="Nhập tên chức vụ công tác cụ thể..."
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-white border border-[#248277] rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-[#248277]/20 font-medium text-slate-800 shadow-xs"
          />
          <span className="text-[10px] text-[#248277] mt-1 block font-medium">
            💡 Bạn đang sử dụng chức vụ tùy chỉnh riêng biệt
          </span>
        </div>
      )}
    </div>
  );
}

export default function UsersView() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [branchFilter, setBranchFilter] = useState('ALL');

  // Modal cấp tài khoản mới (Thêm user)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isCustomPosition, setIsCustomPosition] = useState(false);
  const [formData, setFormData] = useState({
    staffCode: '',
    fullName: '',
    citizenId: '',
    phoneNumber: '',
    email: '',
    username: '',
    password: '',
    position: 'Nhân viên kiểm kho & xuất nhập',
    branchId: '',
    role: 'STAFF'
  });

  // Modal chỉnh sửa thông tin user (Sửa user - Tiêu chí Admin)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [isEditCustomPosition, setIsEditCustomPosition] = useState(false);
  const [editFormData, setEditFormData] = useState({
    staffCode: '',
    fullName: '',
    citizenId: '',
    phoneNumber: '',
    email: '',
    position: '',
    branchId: '',
    role: 'STAFF',
    resetPassword: ''
  });
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editErrorMsg, setEditErrorMsg] = useState('');

  // Modal thông báo cấp thành công & copy thông tin
  const [issuedAccount, setIssuedAccount] = useState(null);
  const [copied, setCopied] = useState(false);

  // Modal xác nhận xóa / thu hồi tài khoản (Xóa user)
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Success alert
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    if (currentUser?.role === 'ADMIN') {
      loadData();
    }
  }, [currentUser]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [uRes, bRes] = await Promise.all([
        warehouseService.getUsers(),
        warehouseService.getBranches()
      ]);
      setUsers(uRes.users || []);
      setBranches(bRes.branches || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  // --- THÊM TÀI KHOẢN MỚI ---
  const openCreateModal = () => {
    const defaultBranchId = branches.length > 0 ? branches[0].branchId : '';
    setIsCustomPosition(false);
    setFormData({
      staffCode: '',
      fullName: '',
      citizenId: '',
      phoneNumber: '',
      email: '',
      username: '',
      password: generateRandomPassword(),
      position: 'Nhân viên kiểm kho & xuất nhập',
      branchId: defaultBranchId,
      role: 'STAFF'
    });
    setErrorMsg('');
    setShowPassword(false);
    setIsModalOpen(true);
  };

  const handleCreateRoleChange = (newRole) => {
    let newPos = formData.position;
    if (!isCustomPosition) {
      if (newRole === 'ADMIN') newPos = 'Quản trị kho cấp cao';
      else if (newRole === 'MANAGER') newPos = 'Trưởng Quản lý Vận hành Kho';
      else if (newRole === 'STAFF') newPos = 'Nhân viên kiểm kho & xuất nhập';
    }
    setFormData(prev => ({
      ...prev,
      role: newRole,
      position: newPos
    }));
  };

  const handleFullNameChange = (e) => {
    const val = e.target.value;
    const clean = removeVietnameseTones(val);
    setFormData(prev => ({
      ...prev,
      fullName: val,
      username: (!prev.username || prev.username === removeVietnameseTones(prev.fullName)) ? clean : prev.username
    }));
  };

  const generateRandomPassword = () => {
    const uppers = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const lowers = 'abcdefghijkmnpqrstuvwxyz';
    const numbers = '23456789';
    const specials = '@$!%*&#_';

    let pass = '';
    pass += uppers.charAt(Math.floor(Math.random() * uppers.length));
    pass += lowers.charAt(Math.floor(Math.random() * lowers.length));
    pass += numbers.charAt(Math.floor(Math.random() * numbers.length));
    pass += specials.charAt(Math.floor(Math.random() * specials.length));

    const all = uppers + lowers + numbers + specials;
    for (let i = 0; i < 6; i++) {
      pass += all.charAt(Math.floor(Math.random() * all.length));
    }
    return pass;
  };

  const handleGeneratePassword = () => {
    setFormData(prev => ({ ...prev, password: generateRandomPassword() }));
    setShowPassword(true);
  };

  // Helper validation chuẩn doanh nghiệp
  const validateUserForm = (data, isCreate = true) => {
    const cleanName = (data.fullName || '').trim();
    if (!cleanName || cleanName.length < 3 || cleanName.length > 50) {
      return 'Họ và tên nhân sự phải từ 3 đến 50 ký tự';
    }
    if (!/^[a-zA-ZÀ-ỹ\s]+$/.test(cleanName) || cleanName.split(/\s+/).length < 2) {
      return 'Họ và tên phải gồm ít nhất 2 từ (Họ và Tên) và không chứa số hay ký tự đặc biệt';
    }

    const cleanCccd = (data.citizenId || '').trim();
    if (!cleanCccd) {
      return 'Vui lòng nhập số Căn cước công dân (CCCD)';
    }
    if (!/^0[0-9]{11}$/.test(cleanCccd)) {
      return 'Số CCCD phải gồm đúng 12 chữ số và bắt đầu bằng số 0 (chuẩn CCCD Việt Nam)';
    }

    const cleanPhone = (data.phoneNumber || '').trim();
    if (!cleanPhone) {
      return 'Vui lòng nhập số điện thoại liên lạc';
    }
    if (!/^0[0-9]{9}$/.test(cleanPhone)) {
      return 'Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng số 0 (Ví dụ: 0901234567)';
    }

    const cleanEmail = (data.email || '').trim();
    if (!cleanEmail) {
      return 'Vui lòng nhập địa chỉ email định danh nhân sự';
    }
    if (!cleanEmail.includes('@')) {
      return 'Email phải chứa ký tự @ (Ví dụ: nhanvien@gmail.com hoặc nhanvien@cosmetic.vn)';
    }
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(cleanEmail)) {
      return 'Email không đúng định dạng chuẩn (Ví dụ: nhanvien@gmail.com hoặc nhanvien@cosmetic.vn)';
    }

    if (isCreate) {
      const cleanUsername = (data.username || '').trim();
      if (!cleanUsername || cleanUsername.length < 4 || cleanUsername.length > 30) {
        return 'Tên đăng nhập phải từ 4 đến 30 ký tự';
      }
      if (!/^[a-zA-Z][a-zA-Z0-9._]{3,29}$/.test(cleanUsername)) {
        return 'Tên đăng nhập phải bắt đầu bằng chữ cái, chỉ gồm chữ cái, số, dấu chấm (.) hoặc gạch dưới (_)';
      }

      const pass = data.password || '';
      if (pass.length < 8) {
        return 'Mật khẩu khởi tạo phải từ 8 ký tự trở lên (chuẩn bảo mật doanh nghiệp)';
      }
      if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#._-])/.test(pass)) {
        return 'Mật khẩu phải bao gồm ít nhất 1 chữ hoa, 1 chữ thường, 1 chữ số và 1 ký tự đặc biệt (@$!%*?&#._-)';
      }
    } else if (data.resetPassword && data.resetPassword.trim()) {
      const pass = data.resetPassword.trim();
      if (pass.length < 8) {
        return 'Mật khẩu mới nếu đặt lại phải từ 8 ký tự trở lên';
      }
      if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#._-])/.test(pass)) {
        return 'Mật khẩu mới phải bao gồm ít nhất 1 chữ hoa, 1 chữ thường, 1 chữ số và 1 ký tự đặc biệt (@$!%*?&#._-)';
      }
    }

    if (!data.position || !data.position.trim()) {
      return 'Vui lòng nhập chức vụ / vị trí công tác cụ thể';
    }

    if ((data.role === 'STAFF' || data.role === 'MANAGER') && !data.branchId) {
      return 'Nhân sự vai trò Quản lý kho hoặc Nhân viên bắt buộc phải được gán vào một điểm kho cụ thể';
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const error = validateUserForm(formData, true);
    if (error) {
      setErrorMsg(error);
      return;
    }

    setSubmitting(true);
    try {
      const selectedBranch = branches.find(b => b.branchId === Number(formData.branchId));
      const res = await warehouseService.createUser({
        ...formData,
        staffCode: formData.staffCode ? formData.staffCode.trim().toUpperCase() : null,
        branchId: formData.branchId ? Number(formData.branchId) : null
      });

      setIsModalOpen(false);
      setIssuedAccount({
        ...formData,
        branchName: selectedBranch ? selectedBranch.branchName : 'Kho Tổng Hà Nội',
        userId: res.userId
      });
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Không thể cấp tài khoản, vui lòng thử lại');
    } finally {
      setSubmitting(false);
    }
  };

  // --- SỬA THÔNG TIN USER (TIÊU CHÍ ADMIN) ---
  const openEditModal = (u) => {
    setEditingUser(u);
    const pos = u.position || 'Nhân viên kiểm kho & xuất nhập';
    const isCustom = Boolean(pos && !ALL_PRESET_POSITIONS.includes(pos));
    setIsEditCustomPosition(isCustom);
    setEditFormData({
      staffCode: u.staffCode || '',
      fullName: u.fullName || '',
      citizenId: u.citizenId || '',
      phoneNumber: u.phoneNumber || '',
      email: u.email || '',
      position: pos,
      branchId: u.branchId ? String(u.branchId) : (branches[0]?.branchId ? String(branches[0].branchId) : '1'),
      role: u.role || 'STAFF',
      resetPassword: ''
    });
    setEditErrorMsg('');
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditErrorMsg('');

    const error = validateUserForm(editFormData, false);
    if (error) {
      setEditErrorMsg(error);
      return;
    }

    setEditSubmitting(true);
    try {
      const payload = {
        staffCode: editFormData.staffCode ? editFormData.staffCode.trim().toUpperCase() : null,
        fullName: editFormData.fullName.trim(),
        citizenId: editFormData.citizenId.trim(),
        phoneNumber: editFormData.phoneNumber.trim(),
        email: editFormData.email.trim(),
        position: editFormData.position.trim(),
        branchId: editFormData.branchId ? Number(editFormData.branchId) : null,
        role: editFormData.role,
        password: editFormData.resetPassword ? editFormData.resetPassword.trim() : null
      };

      await warehouseService.updateUser(editingUser.userId, payload);
      setIsEditModalOpen(false);
      showToast(`Đã cập nhật thành công hồ sơ của nhân viên @${editingUser.username}!`);
      await loadData();
    } catch (err) {
      setEditErrorMsg(err.message || 'Không thể cập nhật nhân viên');
    } finally {
      setEditSubmitting(false);
    }
  };

  // --- PHÂN QUYỀN NHANH ---
  const handleChangeRole = async (userId, newRole) => {
    try {
      await warehouseService.changeUserRole(userId, newRole);
      setUsers(prev => prev.map(u => u.userId === userId ? { ...u, role: newRole } : u));
      showToast(`Đã thay đổi quyền hạn nhân viên thành công!`);
    } catch (err) {
      alert(err.message || 'Không thể cập nhật vai trò');
    }
  };

  // --- XÓA USER ---
  const confirmDelete = async () => {
    if (!userToDelete) return;
    setDeleting(true);
    try {
      await warehouseService.deleteUser(userToDelete.userId);
      setUsers(prev => prev.filter(u => u.userId !== userToDelete.userId));
      setUserToDelete(null);
      showToast(`Đã thu hồi / xóa tài khoản thành công!`);
    } catch (err) {
      alert(err.message || 'Không thể xóa tài khoản');
    } finally {
      setDeleting(false);
    }
  };

  // Sao chép thông tin tài khoản vừa cấp
  const handleCopyCredentials = () => {
    if (!issuedAccount) return;
    const roleText = issuedAccount.role === 'ADMIN' ? 'Quản trị viên (ADMIN)' : issuedAccount.role === 'MANAGER' ? 'Quản lý kho (MANAGER)' : 'Nhân viên kho (STAFF)';
    const text = `🎉 THÔNG TIN TÀI KHOẢN HỆ THỐNG KHO MỸ PHẨM
━━━━━━━━━━━━━━━━━━━━━━━━━━
👤 Họ và tên: ${issuedAccount.fullName}
💳 Số CCCD: ${issuedAccount.citizenId}
📱 Số điện thoại: ${issuedAccount.phoneNumber}
🏢 Điểm kho: ${issuedAccount.branchName}
💼 Chức vụ: ${issuedAccount.position}
🛡️ Phân quyền: ${roleText}
──────────────────────────
🔑 TÊN ĐĂNG NHẬP: ${issuedAccount.username}
🔒 MẬT KHẨU TẠM THỜI: ${issuedAccount.password}
──────────────────────────
👉 Vui lòng đăng nhập tại hệ thống nội bộ và đổi mật khẩu ở lần đầu sử dụng.`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Lọc danh sách
  const filteredUsers = users.filter(u => {
    const q = searchQuery.toLowerCase().trim();
    const matchQuery = !q ||
      u.staffCode?.toLowerCase().includes(q) ||
      u.fullName?.toLowerCase().includes(q) ||
      u.username?.toLowerCase().includes(q) ||
      u.citizenId?.includes(q) ||
      u.phoneNumber?.includes(q) ||
      u.position?.toLowerCase().includes(q);

    const matchRole = roleFilter === 'ALL' || u.role === roleFilter;
    const matchBranch = branchFilter === 'ALL' || String(u.branchId) === String(branchFilter);

    return matchQuery && matchRole && matchBranch;
  });

  const countAdmin = users.filter(u => u.role === 'ADMIN').length;
  const countManager = users.filter(u => u.role === 'MANAGER').length;
  const countStaff = users.filter(u => u.role === 'STAFF').length;

  // Bảo vệ phân quyền: Nếu không phải ADMIN thì không hiển thị nội dung quản trị
  if (currentUser && currentUser.role !== 'ADMIN') {
    return (
      <div className="p-8 max-w-xl mx-auto my-12 text-center bg-white rounded-3xl border border-amber-200 shadow-sm space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-2xl">
          ⚠️
        </div>
        <h2 className="text-xl font-black text-slate-800">Quyền Truy Cập Bị Giới Hạn</h2>
        <p className="text-xs text-slate-500">
          Phân hệ Quản Trị Nhân Sự & Phân Quyền Hệ Thống chỉ dành riêng cho tài khoản Quản trị viên (Admin).
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-3 shadow-md animate-in fade-in duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* TRUNG TÂM QUẢN TRỊ TRUNG ƯƠNG (Simple & Innisfree Fresh Aesthetic with Butterfly Watermark) */}
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-gradient-to-r from-[#EBF9F1] via-[#F4FCF7] to-[#DCF5E8] p-6 rounded-3xl border border-[#BDEFD4] shadow-sm text-slate-800">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/90 text-[#036666] rounded-full text-[11px] font-bold border border-[#78C6A3]/60 mb-2 shadow-xs">
            <Server className="w-3.5 h-3.5 text-[#248277]" />
            <span>TRUNG TÂM ĐIỀU HÀNH • ADMIN CONSOLE</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#036666] tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-[#248277]" />
            <span>Quản Trị Nhân Sự & Phân Quyền Hệ Thống</span>
          </h1>
          <p className="text-xs text-[#248277] mt-1 font-medium">
            Điều phối danh mục tài khoản, phân bổ vai trò vận hành và đảm bảo an toàn truy cập toàn chuỗi
          </p>
        </div>

        <div className="relative z-10">
          <button
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white px-5 py-3 rounded-2xl font-bold text-xs shadow-md shadow-[#248277]/20 transition-all active:scale-95 shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Cấp Tài Khoản Mới</span>
          </button>
        </div>

        <div className="absolute right-0 -bottom-6 pointer-events-none opacity-30">
          <ButterflyWatermark className="w-80 h-64 text-[#78C6A3]" />
        </div>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
            <Users className="w-5 h-5 text-slate-600" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Tổng nhân sự</div>
            <div className="text-lg font-black text-slate-800">{users.length} người</div>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-forest-100 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-forest-50 text-forest-800 flex items-center justify-center font-bold">
            <Shield className="w-5 h-5 text-forest-700" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-forest-700 uppercase tracking-wider">Quản trị cấp cao (Admin)</div>
            <div className="text-lg font-black text-forest-900">{countAdmin}</div>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-amber-100 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-amber-500 uppercase tracking-wider">Quản lý vận hành (Manager)</div>
            <div className="text-lg font-black text-amber-700">{countManager}</div>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-blue-100 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
            <UserCheck className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-blue-500 uppercase tracking-wider">Chuyên viên vận hành (Staff)</div>
            <div className="text-lg font-black text-blue-700">{countStaff}</div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm nhân viên theo tên, username, số CCCD, số điện thoại, chức vụ..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-[170px]">
            <CustomSelect
              value={roleFilter}
              onChange={setRoleFilter}
              options={[
                { value: 'ALL', label: '🛡️ Tất cả vai trò' },
                { value: 'ADMIN', label: 'Quản trị viên (ADMIN)' },
                { value: 'MANAGER', label: 'Quản lý kho (MANAGER)' },
                { value: 'STAFF', label: 'Nhân viên (STAFF)' },
              ]}
              rounded="rounded-2xl"
              buttonClassName="py-2 px-3 bg-white border-[#BDEFD4] text-[#036666] font-medium"
              searchable={false}
            />
          </div>

          <div className="min-w-[190px] max-w-[240px]">
            <CustomSelect
              value={branchFilter}
              onChange={setBranchFilter}
              options={[
                { value: 'ALL', label: '🏬 Tất cả điểm kho' },
                ...branches.map((b) => ({ value: b.branchId, label: b.branchName })),
              ]}
              rounded="rounded-2xl"
              buttonClassName="py-2 px-3 bg-white border-[#BDEFD4] text-[#036666] font-medium"
              searchable={branches.length > 5}
            />
          </div>

          <button
            onClick={loadData}
            title="Làm mới danh sách"
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Users Table: THÊM - XÓA - SỬA - PHÂN QUYỀN */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#248277]" />
            <h3 className="font-bold text-xs text-slate-700 uppercase tracking-wide">
              Danh sách tài khoản hệ thống ({filteredUsers.length})
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            Hỗ trợ đầy đủ Thêm mới, Chỉnh sửa, Thu hồi và Phân quyền vai trò
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Nhân sự & Tài khoản</th>
                <th className="py-3.5 px-3">Định danh CCCD & Liên hệ</th>
                <th className="py-3.5 px-3">Chức vụ & Điểm kho</th>
                <th className="py-3.5 px-3 text-center">Vai trò phân quyền</th>
                <th className="py-3.5 px-4 text-center">Thao tác Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <RefreshCw className="w-6 h-6 animate-spin text-rose-500" />
                      <span>Đang tải danh sách nhân viên kho...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-400">
                    <UserX className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                    Không tìm thấy nhân viên phù hợp với bộ lọc
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  let roleColor = 'bg-slate-100 text-slate-700 border-slate-200';
                  let roleBadge = 'Nhân viên';
                  if (u.role === 'ADMIN') {
                    roleColor = 'bg-forest-50 text-forest-900 border-forest-200';
                    roleBadge = 'Quản trị viên';
                  } else if (u.role === 'MANAGER') {
                    roleColor = 'bg-amber-50 text-amber-800 border-amber-200';
                    roleBadge = 'Quản lý kho';
                  } else if (u.role === 'STAFF') {
                    roleColor = 'bg-teal-50 text-teal-800 border-teal-200';
                    roleBadge = 'Nhân viên kho';
                  }

                  const isMe = currentUser?.username === u.username;

                  return (
                    <tr key={u.userId} className="hover:bg-slate-50/70 transition-colors">
                      {/* Cột 1: Thông tin họ tên & avatar */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#248277] to-[#88D4AB] text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-sm">
                            {u.fullName?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-slate-900 text-sm">{u.fullName}</span>
                              {u.staffCode && (
                                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 bg-emerald-50 text-emerald-800 rounded border border-emerald-200">
                                  {u.staffCode}
                                </span>
                              )}
                              {isMe && (
                                <span className="text-[10px] font-bold px-1.5 py-0.2 bg-forest-100 text-forest-900 rounded">
                                  Tôi
                                </span>
                              )}
                            </div>
                            <span className="font-mono text-[11px] text-forest-800 bg-forest-50 px-1.5 py-0.5 rounded font-semibold border border-forest-200/60">
                              @{u.username}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Cột 2: Định danh CCCD, Số điện thoại, Email */}
                      <td className="py-3.5 px-3 space-y-1">
                        <div className="flex items-center gap-1.5 text-slate-700 font-medium font-mono text-[11px]">
                          <CreditCard className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>CCCD: {u.citizenId || '---'}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-600 text-[11px]">
                          <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>{u.phoneNumber || 'Chưa cập nhật SĐT'}</span>
                        </div>
                        {u.email && (
                          <div className="flex items-center gap-1.5 text-slate-400 text-[10px]">
                            <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{u.email}</span>
                          </div>
                        )}
                      </td>

                      {/* Cột 3: Chức vụ & Chi nhánh */}
                      <td className="py-3.5 px-3 space-y-1">
                        <div className="flex items-center gap-1.5 font-medium text-slate-800">
                          <Briefcase className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          <span>{u.position || 'Nhân viên kho'}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{u.branchName || 'Kho Tổng Hà Nội'}</span>
                        </div>
                      </td>

                      {/* Cột 4: PHÂN QUYỀN (Role Badge & Selector) */}
                      <td className="py-3.5 px-3 text-center">
                        <div className="inline-flex flex-col items-center gap-1">
                          <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg border ${roleColor}`}>
                            <ShieldCheck className="w-3.5 h-3.5" />
                            {roleBadge}
                          </span>

                          {/* Quick change role dropdown for admin */}
                          {!isMe && (
                            <div className="mt-1 w-32">
                              <CustomSelect
                                value={u.role}
                                onChange={(val) => handleChangeRole(u.userId, val)}
                                options={[
                                  { value: 'STAFF', label: 'Gán STAFF' },
                                  { value: 'MANAGER', label: 'Gán MANAGER' },
                                  { value: 'ADMIN', label: 'Gán ADMIN' },
                                ]}
                                rounded="rounded-xl"
                                buttonClassName="py-1 px-2 text-[10px] bg-white border-[#BDEFD4] hover:border-[#248277] text-slate-700 font-medium"
                                searchable={false}
                                title="Thay đổi quyền hạn trực tiếp"
                              />
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Cột 5: THAO TÁC ADMIN (SỬA & XÓA) */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Nút Sửa (Edit User) */}
                          <button
                            onClick={() => openEditModal(u)}
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Chỉnh sửa thông tin nhân sự"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          {/* Nút Xóa (Delete User) */}
                          {isMe ? (
                            <span className="text-[10px] text-slate-400 italic px-1">Đang đăng nhập</span>
                          ) : (
                            <button
                              onClick={() => setUserToDelete(u)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Xóa / Thu hồi quyền tài khoản"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: CẤP TÀI KHOẢN MỚI (THÊM USER - FORM ĐĂNG KÝ) */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Cấp Tài Khoản Mới Cho Nhân Viên"
        subtitle="Thiết lập hồ sơ nhân sự, định danh căn cước và thông tin đăng nhập hệ thống"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* KHỐI 1: THÔNG TIN CÁ NHÂN & ĐỊNH DANH CCCD */}
          <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-rose-600" />
              <span>1. Thông tin cá nhân & Định danh căn cước</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mã nhân viên (MaNV)
                </label>
                <input
                  type="text"
                  placeholder="VD: NV-HN-01"
                  value={formData.staffCode}
                  onChange={(e) => setFormData({ ...formData, staffCode: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 font-mono font-bold uppercase"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Họ và tên nhân sự <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Thuỳ Duyên"
                  value={formData.fullName}
                  onChange={handleFullNameChange}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 font-medium"
                />
                {formData.fullName && (!/^[a-zA-ZÀ-ỹ\s]+$/.test(formData.fullName.trim()) || formData.fullName.trim().split(/\s+/).length < 2) && (
                  <span className="text-[10px] text-rose-500 font-semibold block mt-1">
                    Họ và tên phải gồm ít nhất 2 từ và không chứa số hay ký tự đặc biệt
                  </span>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Số CCCD <span className="text-rose-500">*</span> (12 số, bắt đầu bằng 0)
                </label>
                <input
                  type="text"
                  required
                  maxLength={12}
                  placeholder="001095012345"
                  value={formData.citizenId}
                  onChange={(e) => setFormData({ ...formData, citizenId: e.target.value.replace(/\D/g, '') })}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 font-mono font-bold"
                />
                {formData.citizenId && !/^0[0-9]{11}$/.test(formData.citizenId) && (
                  <span className="text-[10px] text-rose-500 font-semibold block mt-1">
                    CCCD phải gồm đúng 12 chữ số và bắt đầu bằng số 0 ({formData.citizenId.length}/12 số)
                  </span>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Số điện thoại liên hệ <span className="text-rose-500">*</span> (10 số, bắt đầu bằng 0)
                </label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="0901234567"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value.replace(/\D/g, '') })}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 font-mono font-bold"
                />
                {formData.phoneNumber && !/^0[0-9]{9}$/.test(formData.phoneNumber) && (
                  <span className="text-[10px] text-rose-500 font-semibold block mt-1">
                    Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng số 0 ({formData.phoneNumber.length}/10 số)
                  </span>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email làm việc định danh <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="nhanvien@cosmetic.vn"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 font-medium"
                />
                {formData.email && !formData.email.includes('@') ? (
                  <span className="text-[10px] text-rose-500 font-semibold block mt-1">
                    ⚠️ Email phải chứa ký tự @ (Ví dụ: nhanvien@gmail.com)
                  </span>
                ) : formData.email && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(formData.email) ? (
                  <span className="text-[10px] text-rose-500 font-semibold block mt-1">
                    ⚠️ Email không đúng định dạng chuẩn (VD: nhanvien@gmail.com hoặc ten@congty.com)
                  </span>
                ) : formData.email ? (
                  <span className="text-[10px] text-emerald-600 font-medium block mt-1">✓ Email hợp lệ</span>
                ) : null}
              </div>
            </div>
          </div>

          {/* KHỐI 2: TÀI KHOẢN ĐĂNG NHẬP & MẬT KHẨU */}
          <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Key className="w-4 h-4 text-indigo-600" />
              <span>2. Thông tin tài khoản đăng nhập & Bảo mật</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tên đăng nhập (Username) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={30}
                  placeholder="thuyduyen"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, '') })}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 font-mono font-bold text-slate-800"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Từ 4-30 ký tự, bắt đầu bằng chữ cái, không dấu</span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Mật khẩu khởi tạo <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleGeneratePassword}
                    className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Tạo mật khẩu mạnh
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Tối thiểu 8 ký tự (hoa, thường, số, ký tự đặc biệt)"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-3 pr-10 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 font-mono font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Indicator */}
                <PasswordStrengthBar password={formData.password} />
              </div>
            </div>
          </div>

          {/* KHỐI 3: VỊ TRÍ CÔNG TÁC & PHÂN QUYỀN */}
          <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>3. Vị trí công tác & Phân quyền hệ thống</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Chức vụ công tác <span className="text-rose-500">*</span>
                </label>
                <PositionSelect
                  value={formData.position}
                  onChange={(val) => setFormData(prev => ({ ...prev, position: val }))}
                  isCustom={isCustomPosition}
                  setIsCustom={setIsCustomPosition}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Điểm kho trực thuộc
                </label>
                <CustomSelect
                  value={formData.branchId}
                  onChange={(val) => setFormData(prev => ({ ...prev, branchId: val }))}
                  options={branches.map(b => ({ value: b.branchId, label: b.branchName }))}
                  placeholder="-- Chọn điểm kho trực thuộc --"
                  rounded="rounded-2xl"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Vai trò phân quyền truy cập
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <label
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                    formData.role === 'STAFF'
                      ? 'bg-blue-50/80 border-blue-500 ring-2 ring-blue-500/20 text-blue-950'
                      : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="STAFF"
                    checked={formData.role === 'STAFF'}
                    onChange={() => handleCreateRoleChange('STAFF')}
                    className="sr-only"
                  />
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-blue-700">STAFF</span>
                      <UserCheck className="w-4 h-4 text-blue-500" />
                    </div>
                    <p className="text-[11px] font-semibold mt-1">Chuyên viên vận hành</p>
                    <p className="text-[10px] text-slate-500 mt-1 leading-tight">
                      Tra cứu tồn kho, điều phối xuất nhập hàng và giao dịch tại điểm bán
                    </p>
                  </div>
                </label>

                <label
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                    formData.role === 'MANAGER'
                      ? 'bg-amber-50/80 border-amber-500 ring-2 ring-amber-500/20 text-amber-950'
                      : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="MANAGER"
                    checked={formData.role === 'MANAGER'}
                    onChange={() => handleCreateRoleChange('MANAGER')}
                    className="sr-only"
                  />
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-amber-700">MANAGER</span>
                      <ShieldCheck className="w-4 h-4 text-amber-500" />
                    </div>
                    <p className="text-[11px] font-semibold mt-1">Quản lý kho vận</p>
                    <p className="text-[10px] text-slate-500 mt-1 leading-tight">
                      Giám sát định mức tồn, đối tác cung ứng và điều phối chiến lược FEFO
                    </p>
                  </div>
                </label>

                <label
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                    formData.role === 'ADMIN'
                      ? 'bg-forest-50 border-forest-600 ring-2 ring-forest-500/20 text-forest-950 font-bold'
                      : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="ADMIN"
                    checked={formData.role === 'ADMIN'}
                    onChange={() => handleCreateRoleChange('ADMIN')}
                    className="sr-only"
                  />
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-forest-800">ADMIN</span>
                      <Shield className="w-4 h-4 text-forest-700" />
                    </div>
                    <p className="text-[11px] font-semibold mt-1">Quản trị viên hệ thống</p>
                    <p className="text-[10px] text-slate-500 mt-1 leading-tight">
                      Toàn quyền hoạch định cấu trúc, phân quyền và điều hành hệ thống trung ương
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white text-xs font-bold rounded-xl shadow-md shadow-[#248277]/20 transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>{submitting ? 'Đang cấp tài khoản...' : 'Xác Nhận Cấp Tài Khoản'}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: SỬA THÔNG TIN NHÂN VIÊN BỞI ADMIN (TIÊU CHÍ SỬA USER) */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Chỉnh Sửa Hồ Sơ: @${editingUser?.username}`}
        subtitle="Cập nhật thông tin nhân sự, số CCCD, chức vụ, điểm kho và phân quyền"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          {editErrorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{editErrorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mã nhân viên (MaNV)
              </label>
              <input
                type="text"
                placeholder="VD: NV-HN-01"
                value={editFormData.staffCode}
                onChange={(e) => setEditFormData({ ...editFormData, staffCode: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold uppercase focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Họ và tên nhân sự <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={editFormData.fullName}
                onChange={(e) => setEditFormData({ ...editFormData, fullName: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277] font-medium"
              />
              {editFormData.fullName && (!/^[a-zA-ZÀ-ỹ\s]+$/.test(editFormData.fullName.trim()) || editFormData.fullName.trim().split(/\s+/).length < 2) && (
                <span className="text-[10px] text-rose-500 font-semibold block mt-1">
                  Họ và tên phải gồm ít nhất 2 từ và không chứa số hay ký tự đặc biệt
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Số CCCD <span className="text-rose-500">*</span> (12 số, bắt đầu bằng 0)
              </label>
              <input
                type="text"
                required
                maxLength={12}
                value={editFormData.citizenId}
                onChange={(e) => setEditFormData({ ...editFormData, citizenId: e.target.value.replace(/\D/g, '') })}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
              />
              {editFormData.citizenId && !/^0[0-9]{11}$/.test(editFormData.citizenId) && (
                <span className="text-[10px] text-rose-500 font-semibold block mt-1">
                  CCCD phải đúng 12 chữ số và bắt đầu bằng số 0 ({editFormData.citizenId.length}/12)
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Số điện thoại liên hệ <span className="text-rose-500">*</span> (10 số, bắt đầu bằng 0)
              </label>
              <input
                type="tel"
                required
                maxLength={10}
                value={editFormData.phoneNumber}
                onChange={(e) => setEditFormData({ ...editFormData, phoneNumber: e.target.value.replace(/\D/g, '') })}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
              />
              {editFormData.phoneNumber && !/^0[0-9]{9}$/.test(editFormData.phoneNumber) && (
                <span className="text-[10px] text-rose-500 font-semibold block mt-1">
                  Số điện thoại phải đúng 10 số và bắt đầu bằng số 0 ({editFormData.phoneNumber.length}/10)
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email làm việc <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                required
                value={editFormData.email}
                onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
              />
              {editFormData.email && !editFormData.email.includes('@') ? (
                <span className="text-[10px] text-rose-500 font-semibold block mt-1">
                  ⚠️ Email phải chứa ký tự @ (Ví dụ: nhanvien@gmail.com)
                </span>
              ) : editFormData.email && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(editFormData.email) ? (
                <span className="text-[10px] text-rose-500 font-semibold block mt-1">
                  ⚠️ Email không đúng định dạng chuẩn (VD: nhanvien@gmail.com hoặc ten@congty.com)
                </span>
              ) : editFormData.email ? (
                <span className="text-[10px] text-emerald-600 font-medium block mt-1">✓ Email hợp lệ</span>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Chức vụ công tác <span className="text-rose-500">*</span>
              </label>
              <PositionSelect
                value={editFormData.position}
                onChange={(val) => setEditFormData(prev => ({ ...prev, position: val }))}
                isCustom={isEditCustomPosition}
                setIsCustom={setIsEditCustomPosition}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Điểm kho trực thuộc
              </label>
              <CustomSelect
                value={editFormData.branchId}
                onChange={(val) => setEditFormData(prev => ({ ...prev, branchId: val }))}
                options={branches.map(b => ({ value: b.branchId, label: b.branchName }))}
                placeholder="-- Chọn điểm kho trực thuộc --"
                rounded="rounded-2xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Vai trò phân quyền hệ thống
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['STAFF', 'MANAGER', 'ADMIN'].map((r) => (
                <label
                  key={r}
                  className={`p-2.5 rounded-xl border text-center font-bold text-xs cursor-pointer transition-all ${
                    editFormData.role === r
                      ? 'bg-emerald-50 border-[#248277] text-[#036666] ring-2 ring-[#248277]/20 shadow-xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="editRole"
                    value={r}
                    checked={editFormData.role === r}
                    onChange={() => setEditFormData(prev => ({ ...prev, role: r }))}
                    className="sr-only"
                  />
                  <span>{r}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Đặt lại mật khẩu (Tùy chọn) */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Đặt lại mật khẩu mới (Nếu nhân viên quên mật khẩu)
            </label>
            <input
              type="text"
              placeholder="Để trống nếu giữ nguyên mật khẩu cũ"
              value={editFormData.resetPassword}
              onChange={(e) => setEditFormData({ ...editFormData, resetPassword: e.target.value })}
              className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono"
            />
            {editFormData.resetPassword && (
              <PasswordStrengthBar password={editFormData.resetPassword} />
            )}
          </div>

          <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={editSubmitting}
              className="px-5 py-2 bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white text-xs font-bold rounded-xl shadow-md shadow-[#248277]/20 transition-all disabled:opacity-50"
            >
              {editSubmitting ? 'Đang lưu...' : 'Lưu Thay Đổi'}
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL 3: THÀNH CÔNG: SAO CHÉP THÔNG TIN TÀI KHOẢN VỪA CẤP */}
      <Modal
        isOpen={!!issuedAccount}
        onClose={() => setIssuedAccount(null)}
        title="Cấp Tài Khoản Thành Công!"
        subtitle="Thông tin tài khoản đã sẵn sàng để gửi cho nhân sự mới"
        maxWidth="max-w-md"
      >
        {issuedAccount && (
          <div className="space-y-4 text-center">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-base font-black text-slate-800">
                Tài khoản cho {issuedAccount.fullName}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Đã được tạo trên hệ thống kho mỹ phẩm
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-left space-y-2 text-xs font-mono">
              <div className="flex justify-between border-b border-slate-200 pb-1.5 font-sans">
                <span className="text-slate-500">Họ và tên:</span>
                <span className="font-bold text-slate-900">{issuedAccount.fullName}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-1.5 font-sans">
                <span className="text-slate-500">Số CCCD:</span>
                <span className="font-bold text-slate-900">{issuedAccount.citizenId}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-1.5 font-sans">
                <span className="text-slate-500">Số điện thoại:</span>
                <span className="font-bold text-slate-900">{issuedAccount.phoneNumber}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-1.5 font-sans">
                <span className="text-slate-500">Điểm kho:</span>
                <span className="font-bold text-slate-900">{issuedAccount.branchName}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-1.5 font-sans">
                <span className="text-slate-500">Vai trò:</span>
                <span className="font-bold text-rose-600">{issuedAccount.role}</span>
              </div>
              <div className="flex justify-between items-center bg-rose-50 p-2 rounded-xl border border-rose-100 font-sans">
                <span className="text-rose-800 font-medium">Tên đăng nhập:</span>
                <span className="font-bold font-mono text-rose-700 text-sm">@{issuedAccount.username}</span>
              </div>
              <div className="flex justify-between items-center bg-emerald-50 p-2 rounded-xl border border-emerald-100 font-sans">
                <span className="text-emerald-800 font-medium">Mật khẩu khởi tạo:</span>
                <span className="font-bold font-mono text-emerald-700 text-sm">{issuedAccount.password}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={handleCopyCredentials}
                className="w-full py-2.5 bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white font-bold text-xs rounded-xl shadow-md shadow-[#248277]/20 transition-all flex items-center justify-center gap-2 active:scale-95"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-white" />
                    <span>Đã sao chép vào bộ nhớ tạm!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Sao chép thông tin tài khoản</span>
                  </>
                )}
              </button>
              <button
                onClick={() => setIssuedAccount(null)}
                className="w-full py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL 4: XÁC NHẬN XÓA / THU HỒI TÀI KHOẢN (XÓA USER) */}
      <Modal
        isOpen={!!userToDelete}
        onClose={() => setUserToDelete(null)}
        title="Thu Hồi / Xóa Tài Khoản Nhân Viên"
        subtitle="Hành động này sẽ hủy quyền truy cập vào kho của nhân sự này"
        maxWidth="max-w-md"
      >
        {userToDelete && (
          <div className="space-y-4">
            <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
              <span>
                Bạn có chắc chắn muốn xóa tài khoản <strong>@{userToDelete.username}</strong> ({userToDelete.fullName})?
              </span>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setUserToDelete(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                onClick={confirmDelete}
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
