import React, { useState, useEffect, useRef } from 'react';
import {
  Building,
  Bell,
  AlertTriangle,
  CalendarClock,
  Clock,
  ChevronDown,
  Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { initialBranches } from '../services/mockData';

export default function Header({ lowStockCount = 0, expiringCount = 0, onNavigateAlert, onOpenProfile }) {
  const { user, switchBranch } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isBranchDropdownOpen, setIsBranchDropdownOpen] = useState(false);
  const branchDropdownRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (branchDropdownRef.current && !branchDropdownRef.current.contains(e.target)) {
        setIsBranchDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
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

  const currentBranch = initialBranches.find(b => b.branchId === (user?.branchId || 1)) || initialBranches[0];

  return (
    <header className="h-16 bg-white/90 backdrop-blur-md border-b border-[#E2F5EA] px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm">
      {/* Left: Active Branch selector & Realtime Clock */}
      <div className="flex items-center space-x-3">
        {/* Custom Rounded Branch Dropdown */}
        <div className="relative" ref={branchDropdownRef}>
          <button
            type="button"
            onClick={() => setIsBranchDropdownOpen(!isBranchDropdownOpen)}
            className="flex items-center gap-2 bg-[#F0FAF5] hover:bg-[#EBF9F1] border border-[#BDEFD4] px-3.5 py-1.5 rounded-2xl transition-all cursor-pointer shadow-xs group"
          >
            <Building className="w-4 h-4 text-[#248277] shrink-0" />
            <span className="text-xs font-semibold text-[#036666]/70 hidden sm:inline">Điểm kho:</span>
            <span className="text-xs font-bold text-[#036666] max-w-[210px] truncate">
              {currentBranch.branchName}
            </span>
            <ChevronDown className={`w-3.5 h-3.5 text-[#248277] transition-transform duration-200 shrink-0 ${isBranchDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {isBranchDropdownOpen && (
            <div className="absolute left-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-xl shadow-[#248277]/15 border border-[#BDEFD4] p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-2 text-[10px] font-bold text-[#036666]/70 uppercase tracking-wider border-b border-[#E2F5EA] mb-1 flex items-center justify-between">
                <span>Chọn điểm kho trực thuộc</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#E8F8F0] text-[#036666] font-mono">
                  {initialBranches.length} điểm kho
                </span>
              </div>
              <div className="space-y-1">
                {initialBranches.map((b) => {
                  const isSelected = (user?.branchId || 1) === b.branchId;
                  return (
                    <button
                      key={b.branchId}
                      type="button"
                      onClick={() => {
                        switchBranch(b.branchId, b.branchName);
                        setIsBranchDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#E8F8F0] text-[#036666] font-bold border border-[#A3E8C3] shadow-xs'
                          : 'text-slate-700 hover:bg-[#F0FAF5] hover:text-[#036666]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate pr-2">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${isSelected ? 'bg-[#248277]' : 'bg-slate-300'}`} />
                        <span className="truncate">{b.branchName}</span>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-[#248277] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Đồng Hồ & Ngày Làm Việc Thời Gian Thực */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white border border-[#BDEFD4] text-xs shadow-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Thời gian thực tế hệ thống"></span>
          <Clock className="w-3.5 h-3.5 text-[#248277]" />
          <span className="font-mono font-bold text-[#036666] tracking-tight">{timeString}</span>
          <span className="text-[#99E2B4]">|</span>
          <span className="text-[#248277] font-medium capitalize">{dateString}</span>
        </div>
      </div>

      {/* Right: Alerts & User info */}
      <div className="flex items-center space-x-3">
        {/* Expiry Warning Button */}
        {expiringCount > 0 && (
          <button
            onClick={() => onNavigateAlert && onNavigateAlert('batches', 'EXPIRING_SOON')}
            title="Xem các lô hàng cận hạn (FEFO)"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold transition-all shadow-xs"
          >
            <CalendarClock className="w-3.5 h-3.5 text-amber-600" />
            <span>{expiringCount} Lô cận hạn</span>
          </button>
        )}

        {/* Low Stock Warning Button */}
        {lowStockCount > 0 && (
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
