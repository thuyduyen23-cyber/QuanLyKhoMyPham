import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, X } from 'lucide-react';

export default function CustomDatePicker({
  value, // string 'YYYY-MM-DD'
  onChange, // (val: 'YYYY-MM-DD') => void
  placeholder = 'Chọn ngày...',
  required = false,
  disabled = false,
  rounded = 'rounded-2xl',
  className = '',
  buttonClassName = '',
  minDate,
  maxDate
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const popupRef = useRef(null);

  // Initialize view date (year & month) from value or today
  const parseDate = (str) => {
    if (!str) return null;
    const parts = str.split('-');
    if (parts.length === 3) {
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1;
      const d = parseInt(parts[2], 10);
      const dt = new Date(y, m, d);
      if (!isNaN(dt.getTime())) return dt;
    }
    return null;
  };

  const selectedDate = parseDate(value);
  const today = new Date();

  const [viewYear, setViewYear] = useState(selectedDate ? selectedDate.getFullYear() : today.getFullYear());
  const [viewMonth, setViewMonth] = useState(selectedDate ? selectedDate.getMonth() : today.getMonth());

  const [popupStyle, setPopupStyle] = useState({
    top: 0,
    bottom: 'auto',
    left: 0,
    width: 288,
    placement: 'bottom',
  });

  // Update view when value or minDate/maxDate changes
  useEffect(() => {
    if (value) {
      const dt = parseDate(value);
      if (dt) {
        setViewYear(dt.getFullYear());
        setViewMonth(dt.getMonth());
      }
    } else {
      const now = new Date();
      const minDt = minDate ? parseDate(minDate) : null;
      const maxDt = maxDate ? parseDate(maxDate) : null;
      if (minDt && now < minDt) {
        setViewYear(minDt.getFullYear());
        setViewMonth(minDt.getMonth());
      } else if (maxDt && now > maxDt) {
        setViewYear(maxDt.getFullYear());
        setViewMonth(maxDt.getMonth());
      } else {
        setViewYear(now.getFullYear());
        setViewMonth(now.getMonth());
      }
    }
  }, [value, minDate, maxDate]);

  // Tính toán vị trí Popup lịch qua Portal (không bị cắt cụt bởi modal hay container cha)
  const updatePosition = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    if (rect.bottom < 0 || rect.top > viewportHeight) {
      setIsOpen(false);
      return;
    }

    const popupHeight = 350; // Chiều cao chuẩn của popup lịch
    const popupWidth = 288;
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;

    // Căn lề trái, giữ lịch không bị tràn ra mép màn hình
    let left = rect.left;
    if (left + popupWidth > viewportWidth - 12) {
      left = Math.max(12, viewportWidth - popupWidth - 12);
    }
    if (left < 12) left = 12;

    // Ưu tiên mở xuống dưới; lật lên trên nếu phía dưới chật hẹp (< 350px) và phía trên rộng hơn phía dưới
    const openUpward = spaceBelow < 350 && spaceAbove > spaceBelow;

    let top = 0;
    if (openUpward) {
      top = rect.top - popupHeight - 6;
      if (top < 12) top = 12;
    } else {
      top = rect.bottom + 6;
      if (top + popupHeight > viewportHeight - 12) {
        top = Math.max(12, viewportHeight - popupHeight - 12);
      }
    }

    setPopupStyle({
      top: `${top}px`,
      bottom: 'auto',
      left: `${left}px`,
      width: popupWidth,
      placement: openUpward ? 'top' : 'bottom',
    });
  };

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePosition();
  }, [isOpen, viewMonth, viewYear]);

  // Lắng nghe sự kiện scroll và resize để bám dính vị trí
  useEffect(() => {
    if (!isOpen) return;

    const handleScrollOrResize = () => {
      updatePosition();
    };

    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);

    return () => {
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [isOpen]);

  // Đóng khi click ra ngoài hoặc bấm Escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      const clickedTrigger = containerRef.current && containerRef.current.contains(e.target);
      const clickedPopup = popupRef.current && popupRef.current.contains(e.target);
      if (!clickedTrigger && !clickedPopup) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handlePrevMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const handleNextMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  const handlePrevYear = (e) => {
    e.stopPropagation();
    setViewYear(viewYear - 1);
  };

  const handleNextYear = (e) => {
    e.stopPropagation();
    setViewYear(viewYear + 1);
  };

  const formatDateStr = (y, m, d) => {
    const mm = String(m + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    return `${y}-${mm}-${dd}`;
  };

  const handleSelectDay = (day) => {
    if (disabled) return;
    const dateStr = formatDateStr(viewYear, viewMonth, day);
    onChange(dateStr);
    setIsOpen(false);
  };

  const todayStr = formatDateStr(today.getFullYear(), today.getMonth(), today.getDate());
  const isTodayAllowed = (!minDate || todayStr >= minDate) && (!maxDate || todayStr <= maxDate);

  const handleSelectToday = () => {
    if (!isTodayAllowed) {
      if (minDate) {
        const dt = parseDate(minDate);
        if (dt) {
          onChange(minDate);
          setViewYear(dt.getFullYear());
          setViewMonth(dt.getMonth());
          setIsOpen(false);
        }
      }
      return;
    }
    onChange(todayStr);
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('');
    setIsOpen(false);
  };

  // Tính toán các ngày trong tháng
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  // Thứ 2 là ngày đầu tuần: Thứ 2 = 0, Chủ Nhật = 6
  const startOffset = (firstDayOfMonth + 6) % 7;
  const daysInCurrentMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

  const days = [];
  // Ngày của tháng trước
  for (let i = startOffset - 1; i >= 0; i--) {
    days.push({ day: daysInPrevMonth - i, isCurrentMonth: false });
  }
  // Ngày của tháng hiện tại
  for (let i = 1; i <= daysInCurrentMonth; i++) {
    days.push({ day: i, isCurrentMonth: true });
  }
  // Ngày của tháng sau bù đủ lưới
  const remaining = (7 - (days.length % 7)) % 7;
  for (let i = 1; i <= remaining; i++) {
    days.push({ day: i, isCurrentMonth: false });
  }

  // Chuỗi hiển thị ngày DD/MM/YYYY
  const displayValue = selectedDate
    ? `${String(selectedDate.getDate()).padStart(2, '0')}/${String(selectedDate.getMonth() + 1).padStart(2, '0')}/${selectedDate.getFullYear()}`
    : '';

  const monthNames = [
    'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
    'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
  ];

  const weekDayHeaders = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

  // Popup Lịch được đưa trực tiếp vào document.body bằng React Portal:
  // Đảm bảo không bao giờ bị cắt cụt bởi container dòng hàng hoặc modal
  const calendarPortal = isOpen && typeof document !== 'undefined' ? (
    createPortal(
      <div
        ref={popupRef}
        style={{
          position: 'fixed',
          top: popupStyle.top !== 'auto' ? popupStyle.top : 'auto',
          bottom: popupStyle.bottom !== 'auto' ? popupStyle.bottom : 'auto',
          left: `${popupStyle.left}px`,
          width: `${popupStyle.width}px`,
          maxHeight: 'calc(100vh - 24px)',
          overflowY: 'auto',
          zIndex: 99999,
        }}
        className={`bg-white ${rounded} shadow-2xl shadow-slate-900/30 border border-[#BDEFD4] p-3.5 animate-in fade-in zoom-in-95 duration-100 select-none`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header: Bộ chọn Năm & Tháng nhanh */}
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#E2F5EA]">
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={handlePrevYear}
              className="p-1 rounded-lg text-slate-400 hover:text-[#036666] hover:bg-[#F0FAF5] transition-colors cursor-pointer"
              title="Lùi 1 năm"
            >
              <ChevronsLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1 rounded-lg text-[#036666] hover:bg-[#F0FAF5] transition-colors cursor-pointer"
              title="Tháng trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1 font-bold text-xs text-[#036666] tracking-tight">
            <select
              value={viewMonth}
              onChange={(e) => setViewMonth(Number(e.target.value))}
              className="bg-transparent font-bold text-xs text-[#036666] focus:outline-none cursor-pointer hover:bg-[#F0FAF5] px-1 py-0.5 rounded"
            >
              {monthNames.map((name, i) => (
                <option key={i} value={i}>{name}</option>
              ))}
            </select>
            <span>-</span>
            <select
              value={viewYear}
              onChange={(e) => setViewYear(Number(e.target.value))}
              className="bg-transparent font-bold text-xs text-[#036666] focus:outline-none cursor-pointer hover:bg-[#F0FAF5] px-1 py-0.5 rounded"
            >
              {Array.from({ length: 21 }, (_, i) => 2020 + i).map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1 rounded-lg text-[#036666] hover:bg-[#F0FAF5] transition-colors cursor-pointer"
              title="Tháng sau"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextYear}
              className="p-1 rounded-lg text-slate-400 hover:text-[#036666] hover:bg-[#F0FAF5] transition-colors cursor-pointer"
              title="Tới 1 năm"
            >
              <ChevronsRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Hàng các thứ trong tuần */}
        <div className="grid grid-cols-7 gap-1 text-center mb-1">
          {weekDayHeaders.map((wd, i) => (
            <div
              key={wd}
              className={`text-[11px] font-bold py-1 ${
                i === 6 ? 'text-rose-500' : 'text-[#358F80]'
              }`}
            >
              {wd}
            </div>
          ))}
        </div>

        {/* Lưới các ngày trong tháng (Hiển thị đầy đủ 100%, không bao giờ bị cắt) */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {days.map((item, idx) => {
            if (!item.isCurrentMonth) {
              return (
                <div
                  key={idx}
                  className="py-1.5 text-xs text-slate-300 font-normal select-none"
                >
                  {item.day}
                </div>
              );
            }

            const isSelected =
              selectedDate &&
              selectedDate.getFullYear() === viewYear &&
              selectedDate.getMonth() === viewMonth &&
              selectedDate.getDate() === item.day;

            const isToday =
              today.getFullYear() === viewYear &&
              today.getMonth() === viewMonth &&
              today.getDate() === item.day;

            const dateStr = formatDateStr(viewYear, viewMonth, item.day);
            const isBeforeMin = minDate && dateStr < minDate;
            const isAfterMax = maxDate && dateStr > maxDate;
            const isDisabledDay = isBeforeMin || isAfterMax;

            return (
              <button
                key={idx}
                type="button"
                disabled={isDisabledDay}
                onClick={() => !isDisabledDay && handleSelectDay(item.day)}
                className={`py-1.5 text-xs font-semibold rounded-xl transition-all flex items-center justify-center ${
                  isDisabledDay
                    ? 'opacity-30 cursor-not-allowed text-slate-300'
                    : isSelected
                    ? 'bg-gradient-to-r from-[#248277] to-[#358F80] text-white font-bold shadow-md shadow-[#248277]/30 scale-105 cursor-pointer'
                    : isToday
                    ? 'border border-[#248277] text-[#036666] font-bold bg-[#F0FAF5] hover:bg-[#EBF9F1] cursor-pointer'
                    : 'text-slate-700 hover:bg-[#F0FAF5] hover:text-[#036666] cursor-pointer'
                }`}
              >
                {item.day}
              </button>
            );
          })}
        </div>

        {/* Nút tác vụ nhanh: Hôm nay / Xóa / Đóng */}
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-[#E2F5EA] text-[11px]">
          <button
            type="button"
            onClick={handleSelectToday}
            className="text-[#248277] hover:text-[#036666] font-bold hover:underline cursor-pointer"
          >
            Hôm nay
          </button>
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="text-rose-600 hover:text-rose-800 font-semibold hover:underline cursor-pointer"
            >
              Xóa ngày
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="text-slate-500 hover:text-slate-800 font-medium px-2 py-0.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>,
      document.body
    )
  ) : null;

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {/* Trigger Button */}
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 bg-white border text-left text-xs font-medium transition-all cursor-pointer ${rounded} ${
          disabled
            ? 'opacity-60 bg-slate-100 cursor-not-allowed border-slate-200 text-slate-400'
            : isOpen
            ? 'border-[#248277] ring-2 ring-[#248277]/20 shadow-xs'
            : 'border-slate-200 hover:border-[#248277] text-slate-800 shadow-2xs'
        } ${buttonClassName}`}
      >
        <div className="flex items-center gap-2 truncate">
          <Calendar className="w-4 h-4 text-[#248277] shrink-0" />
          {displayValue ? (
            <span className="font-semibold text-slate-800 font-mono text-xs">{displayValue}</span>
          ) : (
            <span className="text-slate-400 font-normal">{placeholder}</span>
          )}
        </div>
        {value && !disabled && (
          <span
            onClick={handleClear}
            title="Xóa ngày đã chọn"
            className="p-0.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </span>
        )}
      </button>

      {/* Hidden input for form validation */}
      {required && (
        <input
          type="text"
          value={value || ''}
          onChange={() => {}}
          required={required}
          className="sr-only"
          tabIndex={-1}
        />
      )}

      {/* Render Popup Lịch qua Portal */}
      {calendarPortal}
    </div>
  );
}
