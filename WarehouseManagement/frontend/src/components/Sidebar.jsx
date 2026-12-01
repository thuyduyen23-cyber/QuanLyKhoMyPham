import React from 'react';
import {
  LayoutDashboard,
  PackageCheck,
  Boxes,
  Layers,
  CalendarClock,
  ArrowDownToLine,
  ArrowUpFromLine,
  Building2,
  Truck,
  Users,
  LogOut,
  ShieldCheck,
  ChevronRight,
  Shield,
  Server,
  UserCheck,
  Edit3,
  Sparkles,
  BarChart3
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ButterflyLogo } from './ButterflyLogo';

export default function Sidebar({ currentView, setCurrentView, onOpenProfile }) {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const isManager = user?.role === 'MANAGER';
  const isStaff = user?.role === 'STAFF';

  // Section 1: Quản trị Trung Ương (Dành riêng cho ADMIN: Chỉ quản lý tài khoản người dùng)
  const adminNav = [
    { id: 'users', name: 'Quản Trị Tài Khoản', icon: Users, badge: 'Admin', desc: 'Hồ sơ nhân sự & phân quyền' },
  ];

  // Section 2: Vận hành chuỗi kho vận & phân phối (Dành cho MANAGER và STAFF; MANAGER có toàn bộ chức năng trừ Quản lý tài khoản)
  const operationalNav = [
    { id: 'dashboard', name: 'Tổng Quan Hoạt Động', icon: LayoutDashboard, roles: ['MANAGER'] },
    { id: 'reports', name: 'Báo Cáo & Thống Kê', icon: BarChart3, roles: ['MANAGER'] },
    { id: 'products', name: 'Sản Phẩm', icon: PackageCheck, roles: ['MANAGER', 'STAFF'] },
    { id: 'brands', name: 'Quản Lý Thương Hiệu', icon: Sparkles, roles: ['MANAGER', 'STAFF'] },
    { id: 'inventory', name: 'Tồn Kho Sản Phẩm', icon: Boxes, roles: ['MANAGER', 'STAFF'] },
    { id: 'categories', name: 'Phân Loại Ngành Hàng', icon: Layers, roles: ['MANAGER'] },
    { id: 'batches', name: 'Kiểm Soát Lô & Cận Date', icon: CalendarClock, roles: ['MANAGER', 'STAFF'], highlight: true },
    { id: 'imports', name: 'Quản Trị Nhập Kho', icon: ArrowDownToLine, roles: ['MANAGER', 'STAFF'] },
    { id: 'exports', name: 'Điều Phối Xuất Kho', icon: ArrowUpFromLine, roles: ['MANAGER', 'STAFF'] },
    { id: 'suppliers', name: 'Đối Tác Cung Ứng', icon: Truck, roles: ['MANAGER', 'STAFF'] },
    { id: 'branches', name: 'Mạng Lưới Điểm Kho', icon: Building2, roles: ['MANAGER'] },
  ];

  const allowedOps = operationalNav.filter(item => item.roles.includes(user?.role || 'STAFF'));

  return (
    <aside className="w-64 bg-white text-slate-700 flex flex-col shrink-0 h-screen sticky top-0 border-r border-[#E2F5EA] shadow-sm select-none z-20">
      {/* Brand Header (Simple & Innisfree Fresh Style with Butterfly Floral Logo) */}
      <div className="p-4 border-b border-[#E2F5EA] flex items-center space-x-3 bg-gradient-to-r from-white via-[#F0FAF5] to-white">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#248277] via-[#358F80] to-[#78C6A3] flex items-center justify-center shadow-md shadow-[#248277]/25 text-white shrink-0 p-1.5">
          <ButterflyLogo className="w-full h-full text-white" />
        </div>
        <div className="truncate">
          <h1 className="font-extrabold text-[#036666] text-base leading-tight tracking-tight flex items-center gap-1.5">
            Faddy<span className="text-[#248277]">Cosmetic</span>
          </h1>
          <p className="text-[10px] text-[#56AB91] tracking-wider uppercase font-bold">Mỹ Phẩm Nhập Khẩu</p>
        </div>
      </div>

      {/* Role Badge Indicator */}
      <div className="px-4 py-2 bg-[#F7FCF9] border-b border-[#E2F5EA]">
        {isAdmin && (
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#036666] bg-[#E8F8F0] px-2.5 py-1 rounded-xl border border-[#BDEFD4]">
            <Server className="w-3.5 h-3.5 text-[#248277] shrink-0" />
            <span className="tracking-wide">HỆ THỐNG QUẢN TRỊ ADMIN</span>
          </div>
        )}
        {isManager && (
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="tracking-wide">QUẢN LÝ KHO VẬN (MANAGER)</span>
          </div>
        )}
        {isStaff && (
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#248277] bg-[#EBF7F2] px-2.5 py-1 rounded-xl border border-[#B8EBD0]">
            <UserCheck className="w-3.5 h-3.5 text-[#358F80] shrink-0" />
            <span className="tracking-wide">VẬN HÀNH & BÁN HÀNG (STAFF)</span>
          </div>
        )}
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-3 space-y-4 overflow-y-auto">
        {/* KHỐI 1: QUẢN TRỊ TRUNG ƯƠNG */}
        {isAdmin && (
          <div className="space-y-1">
            <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#248277] flex items-center justify-between">
              <span>Quản Trị Hệ Thống</span>
              <span className="text-[9px] px-1.5 py-0.2 bg-[#E8F8F0] rounded text-[#036666] font-mono"></span>
            </div>

            {adminNav.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all group ${
                    isActive
                      ? 'bg-gradient-to-r from-[#248277] to-[#358F80] text-white shadow-md shadow-[#248277]/25 border border-[#248277]'
                      : 'text-slate-700 hover:bg-[#F0FAF5] hover:text-[#036666] border border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 truncate">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#248277]'}`} />
                    <span className="truncate">{item.name}</span>
                  </div>
                  {item.badge && !isActive && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#E8F8F0] text-[#036666] font-mono border border-[#BDEFD4]">
                      {item.badge}
                    </span>
                  )}
                  {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-75 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}

        {/* KHỐI 2: VẬN HÀNH CHUỖI KHO (Chỉ hiển thị cho MANAGER & STAFF; ADMIN chỉ chuyên biệt quản lý tài khoản) */}
        {!isAdmin && (
          <div className="space-y-1">
            <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {isStaff ? 'Vận Hành Phân Phối' : 'Quản Lý Chuỗi Kho Vận'}
            </div>

            {allowedOps.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group ${
                    isActive
                      ? 'bg-gradient-to-r from-[#248277] to-[#358F80] text-white shadow-md shadow-[#248277]/25 font-bold'
                      : 'text-slate-600 hover:bg-[#F2FCF6] hover:text-[#036666]'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 truncate">
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                        isActive ? 'text-white' : item.highlight ? 'text-amber-500' : 'text-slate-400 group-hover:text-[#248277]'
                      }`}
                    />
                    <span className="truncate">{item.name}</span>
                  </div>
                  {item.badge && !isActive && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#F0FAF5] text-[#248277] font-semibold border border-[#C6F1DA] shrink-0">
                      {item.badge}
                    </span>
                  )}
                  {item.highlight && !isActive && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 font-bold border border-amber-200 shrink-0">
                      FEFO
                    </span>
                  )}
                  {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-75 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </nav>

      {/* User Footer Profile */}
      <div className="p-3 border-t border-[#E2F5EA] bg-[#F7FCF9]">
        <div className="flex items-center justify-between p-2 rounded-2xl bg-white border border-[#E2F5EA] shadow-xs">
          <button
            onClick={onOpenProfile}
            title="Hồ sơ tài khoản cá nhân"
            className="flex items-center space-x-2.5 truncate hover:opacity-85 transition-opacity text-left flex-1 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#248277] to-[#78C6A3] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
              {user?.fullName ? user.fullName.charAt(0) : 'U'}
            </div>
            <div className="truncate">
              <p className="text-xs font-bold text-slate-800 truncate flex items-center gap-1">
                <span>{user?.fullName || 'Người dùng'}</span>
                <Edit3 className="w-3 h-3 text-[#248277]" />
              </p>
              <div className="flex items-center gap-1 text-[10px] text-slate-500">
                <span className="text-[#248277] font-bold">{user?.role}</span>
                <span>•</span>
                <span className="text-slate-400 hover:text-[#036666]">Hồ sơ</span>
              </div>
            </div>
          </button>

          <button
            onClick={logout}
            title="Đăng xuất tài khoản"
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors ml-1 shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
