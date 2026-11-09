import React, { useState } from 'react';
import { Lock, User, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ButterflyLogo } from '../components/ButterflyLogo';

export default function LoginView() {
  const { login, loading } = useAuth();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await login(username, password);
    } catch (err) {
      setErrorMsg(err.message || 'Đăng nhập không thành công');
    }
  };

  const handleQuickFill = (u, p) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EBF9F1] via-[#F8FCF9] to-[#DDF5E7] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Dewy Mint Circles (Innisfree & Simple Fresh Style) */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#99E2B4]/40 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-[#88D4AB]/30 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-[#248277]/10 border border-[#BDEFD4] p-8 z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-[#248277] via-[#358F80] to-[#78C6A3] flex items-center justify-center shadow-md shadow-[#248277]/25 text-white p-2">
            <ButterflyLogo className="w-full h-full text-white" />
          </div>
          <h1 className="text-2xl font-black text-[#036666] tracking-tight">
            Quản Trị Kho Mỹ Phẩm
          </h1>
          <p className="text-xs text-[#248277] font-medium">
            Hệ thống kiểm soát tồn kho thông minh, giám sát niên hạn FEFO và chuỗi cung ứng mỹ phẩm
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
            <span>⚠️ {errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Tài khoản</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Nhập tên đăng nhập"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8FCF9] border border-[#BDEFD4] text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277] transition-all font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Mật khẩu</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8FCF9] border border-[#BDEFD4] text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277] transition-all font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white font-bold text-xs shadow-md shadow-[#248277]/25 flex items-center justify-center gap-2 transition-all transform active:scale-95 disabled:opacity-50"
          >
            <span>{loading ? 'Đang xác thực...' : 'Đăng Nhập Hệ Thống'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Demo Fast Login Buttons */}
        <div className="pt-4 border-t border-[#E2F5EA] space-y-2.5">
          <p className="text-[11px] font-bold text-[#036666] uppercase tracking-wider text-center flex items-center justify-center gap-1.5">
            <span className="text-xs">❀</span>
            <span>Chọn nhanh tài khoản nhân sự thực nghiệm</span>
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickFill('admin', 'admin123')}
              className="py-1.5 px-2 rounded-xl bg-white hover:bg-[#EBF9F1] hover:text-[#036666] border border-[#BDEFD4] text-[11px] font-bold text-[#036666] transition-all text-center col-span-2 sm:col-span-1 shadow-sm"
            >
              👑 Admin (Quản trị)
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('tiendat', 'tiendat123')}
              className="py-1.5 px-2 rounded-xl bg-white hover:bg-[#EBF9F1] text-[#036666] border border-[#BDEFD4] text-[11px] font-bold transition-all text-center truncate shadow-sm"
              title="Quản lý: Nguyễn Quốc Tiến Đạt (Kho Tổng Hà Nội)"
            >
              📋 QL Tiến Đạt
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('thuyduyen', 'thuyduyen123')}
              className="py-1.5 px-2 rounded-xl bg-white hover:bg-[#EBF9F1] text-[#036666] border border-[#BDEFD4] text-[11px] font-bold transition-all text-center truncate shadow-sm"
              title="Quản lý: Nguyễn Thị Thùy Duyên (Kho TP.HCM)"
            >
              📋 QL Thùy Duyên
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('thanhthao', 'thanhthao123')}
              className="py-1.5 px-2 rounded-xl bg-white hover:bg-[#EBF9F1] text-[#036666] border border-[#BDEFD4] text-[11px] font-bold transition-all text-center truncate shadow-sm"
              title="Nhân viên: Nguyễn Thị Thanh Thảo (Kho Tổng Hà Nội)"
            >
              📦 NV Thanh Thảo
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('maiphuong', 'maiphuong123')}
              className="py-1.5 px-2 rounded-xl bg-white hover:bg-[#EBF9F1] text-[#036666] border border-[#BDEFD4] text-[11px] font-bold transition-all text-center truncate col-span-1 sm:col-span-2 shadow-sm"
              title="Nhân viên: Đỗ Nguyễn Mai Phương (Kho TP.HCM)"
            >
              📦 NV Mai Phương
            </button>
          </div>
          <p className="text-[10px] text-[#248277]/70 text-center italic">
            (Mật khẩu mẫu: <code>admin123</code>, <code>tiendat123</code>, <code>thuyduyen123</code>, <code>thanhthao123</code>, <code>maiphuong123</code>)
          </p>
        </div>
      </div>
    </div>
  );
}
