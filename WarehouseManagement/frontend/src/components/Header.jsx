import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Header({ lowStockCount = 0, expiringCount = 0, onNavigateAlert, onOpenProfile }) {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const timeString = currentTime.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });

  const dateString = currentTime.toLocaleDateString('vi-VN', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

  return (
    <header className="h-16 bg-white/90 backdrop-blur-md border-b border-[#E2F5EA] px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm">
      {/* Left: Realtime Clock */}
      <div className="flex items-center space-x-3">
        {/* Đồng Hồ & Ngày Làm Việc Thời Gian Thực */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white border border-[#BDEFD4] text-xs shadow-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Thời gian thực tế hệ thống"></span>
          <Clock className="w-3.5 h-3.5 text-[#248277]" />
          <span className="font-mono font-bold text-[#036666] tracking-tight">{timeString}</span>
          <span className="text-[#99E2B4]">|</span>
          <span className="text-[#248277] font-medium capitalize">{dateString}</span>
        </div>
      </div>

      {/* Right: Alerts & User info */}
      <div className="flex items-center space-x-3">
        {/* Expiry Warning Button (Chỉ hiện cho Quản lý & Nhân viên kho) */}
        {user?.role !== 'ADMIN' && expiringCount > 0 && (
          <button
            onClick={() => onNavigateAlert && onNavigateAlert('batches', 'EXPIRING_SOON')}
            title="Xem các lô hàng cận hạn (FEFO)"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold transition-all shadow-xs"
          >
            <CalendarClock className="w-3.5 h-3.5 text-amber-600" />
            <span>{expiringCount} Lô cận hạn</span>
          </button>
        )}

        {/* Low Stock Warning Button (Chỉ hiện cho Quản lý & Nhân viên kho) */}
        {user?.role !== 'ADMIN' && lowStockCount > 0 && (
          <button
            onClick={() => onNavigateAlert && onNavigateAlert('products', 'low')}
            title="Xem các sản phẩm sắp hết hàng"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-semibold transition-all shadow-xs"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            <span>{lowStockCount} Sắp hết hàng</span>
          </button>
        )}

        {/* User Mini Badge with Profile Edit Trigger */}
        <button
          onClick={onOpenProfile}
          title="Hồ sơ tài khoản cá nhân"
          className="flex items-center space-x-2 pl-2 border-l border-forest-200/60 hover:bg-forest-50/80 p-1.5 rounded-xl transition-all group cursor-pointer text-left"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#248277] to-[#88D4AB] text-white font-bold text-xs flex items-center justify-center shadow-md shadow-[#248277]/20 group-hover:scale-105 transition-transform">
            {user?.fullName ? user.fullName.charAt(0) : 'U'}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-forest-950 leading-tight group-hover:text-forest-700 transition-colors">
              {user?.fullName}
            </p>
            <p className="text-[10px] text-slate-500 font-medium">
              {user?.position || user?.role} • <span className="text-forest-700 font-semibold underline">Hồ sơ cá nhân</span>
            </p>
          </div>
        </button>
      </div>
    </header>
  );
}
