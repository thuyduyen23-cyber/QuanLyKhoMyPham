import React, { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';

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

  // Update view when value changes
  useEffect(() => {
    if (value) {
      const dt = parseDate(value);
      if (dt) {
        setViewYear(dt.getFullYear());
        setViewMonth(dt.getMonth());
      }
    }
  }, [value]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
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

  const handleSelectToday = () => {
    const dateStr = formatDateStr(today.getFullYear(), today.getMonth(), today.getDate());
    onChange(dateStr);
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('');
    setIsOpen(false);
  };

  // Generate calendar days
  // Day of week: 0 = Sun, 1 = Mon ...
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  // We want Monday as first day: Monday = 0, Sunday = 6
  const startOffset = (firstDayOfMonth + 6) % 7;
  const daysInCurrentMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

  const days = [];
  // Prev month padding
  for (let i = startOffset - 1; i >= 0; i--) {
    days.push({ day: daysInPrevMonth - i, isCurrentMonth: false });
  }
  // Current month days
  for (let i = 1; i <= daysInCurrentMonth; i++) {
    days.push({ day: i, isCurrentMonth: true });
  }
  // Next month padding to make complete rows of 7
  const remaining = (7 - (days.length % 7)) % 7;
  for (let i = 1; i <= remaining; i++) {
    days.push({ day: i, isCurrentMonth: false });
  }

  // Format display string
  const displayValue = selectedDate
    ? `${String(selectedDate.getDate()).padStart(2, '0')}/${String(selectedDate.getMonth() + 1).padStart(2, '0')}/${selectedDate.getFullYear()}`
    : '';

  const monthNames = [
    'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
    'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
  ];

  const weekDayHeaders = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {/* Trigger Button */}
      <button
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

      {/* Calendar Popup */}
      {isOpen && (
        <div className={`absolute left-0 top-full mt-1.5 bg-white ${rounded} shadow-xl shadow-[#248277]/15 border border-[#BDEFD4] p-3.5 z-50 animate-in fade-in zoom-in-95 duration-150 w-72`}>
          {/* Header: Month & Year Selector */}
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#E2F5EA]">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1 rounded-xl text-[#036666] hover:bg-[#F0FAF5] transition-colors cursor-pointer"
              title="Tháng trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="font-bold text-xs text-[#036666] tracking-tight">
              {monthNames[viewMonth]} năm {viewYear}
            </div>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1 rounded-xl text-[#036666] hover:bg-[#F0FAF5] transition-colors cursor-pointer"
              title="Tháng sau"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday Row */}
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

          {/* Days Grid */}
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

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectDay(item.day)}
                  className={`py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center justify-center ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#248277] to-[#358F80] text-white font-bold shadow-md shadow-[#248277]/30 scale-105'
                      : isToday
                      ? 'border border-[#248277] text-[#036666] font-bold bg-[#F0FAF5] hover:bg-[#EBF9F1]'
                      : 'text-slate-700 hover:bg-[#F0FAF5] hover:text-[#036666]'
                  }`}
                >
                  {item.day}
                </button>
              );
            })}
          </div>

          {/* Footer Controls */}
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
              className="text-slate-500 hover:text-slate-800 font-medium px-2 py-0.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
