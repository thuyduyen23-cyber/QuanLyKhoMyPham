import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, Search, X } from 'lucide-react';

export default function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = '-- Chọn giá trị --',
  required = false,
  disabled = false,
  className = '',
  buttonClassName = '',
  searchable = undefined, // auto-detect if > 7 options unless explicitly specified
  rounded = 'rounded-2xl',
  title = ''
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  const [dropdownStyle, setDropdownStyle] = useState({
    top: 0,
    bottom: 'auto',
    left: 0,
    width: 0,
    maxHeight: 280,
    placement: 'bottom',
  });

  // Chuẩn hóa danh sách options thành { value, label, sublabel, group, badge, disabled }
  const normalizedOptions = options.map((opt) => {
    if (typeof opt === 'object' && opt !== null) {
      return {
        value: opt.value !== undefined ? opt.value : opt.id,
        label: opt.label || opt.name || opt.text || String(opt.value),
        sublabel: opt.sublabel || '',
        group: opt.group || '',
        badge: opt.badge || '',
        disabled: Boolean(opt.disabled)
      };
    }
    return {
      value: opt,
      label: String(opt),
      sublabel: '',
      group: '',
      badge: '',
      disabled: false
    };
  });

  const isSearchEnabled = searchable !== undefined ? searchable : normalizedOptions.length > 7;

  // Option đang được chọn
  const selectedOption = normalizedOptions.find((opt) => String(opt.value) === String(value));

  // Lọc theo từ khóa tìm kiếm
  const filteredOptions = normalizedOptions.filter((opt) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase().trim();
    return (
      opt.label.toLowerCase().includes(term) ||
      (opt.sublabel && opt.sublabel.toLowerCase().includes(term)) ||
      (opt.group && opt.group.toLowerCase().includes(term))
    );
  });

  // Gom nhóm options nếu có
  const hasGroups = normalizedOptions.some((opt) => opt.group);
  const groupedOptions = hasGroups
    ? filteredOptions.reduce((acc, opt) => {
        const g = opt.group || 'Khác';
        if (!acc[g]) acc[g] = [];
        acc[g].push(opt);
        return acc;
      }, {})
    : null;

  // Tính toán vị trí hiển thị dropdown (chuẩn xác, mở ngay dưới nút bấm, thanh tìm kiếm luôn cố định trên cùng)
  const updatePosition = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    // Nếu trigger button bị cuộn khuất hoàn toàn khỏi màn hình, tự động đóng
    if (rect.bottom < 0 || rect.top > viewportHeight) {
      setIsOpen(false);
      return;
    }

    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;

    // Ước lượng chiều cao thực tế của danh sách tùy chọn
    const estimatedHeight = Math.min(
      260,
      (isSearchEnabled ? 52 : 0) + Math.max(1, filteredOptions.length) * 42 + 16
    );

    // MẶC ĐỊNH MỞ XUỐNG DƯỚI (downward).
    // Chỉ lật lên trên nếu khoảng trống phía dưới không đủ cho danh sách (< min(estimatedHeight, 120)) VÀ phía trên rộng hơn
    const openUpward = spaceBelow < Math.min(estimatedHeight, 120) && spaceAbove > spaceBelow;

    // Chiều rộng dropdown tối thiểu bằng nút bấm và tối thiểu 280px để hiển thị rõ tên mỹ phẩm + SKU
    const targetWidth = Math.min(Math.max(rect.width, 280), viewportWidth - 24);

    // Căn lề trái, đảm bảo không tràn ra ngoài màn hình bên phải hoặc bên trái
    let left = rect.left;
    if (left + targetWidth > viewportWidth - 12) {
      left = Math.max(12, viewportWidth - targetWidth - 12);
    }
    if (left < 12) left = 12;

    if (openUpward) {
      const maxHeight = Math.min(260, Math.max(110, spaceAbove - 16));
      setDropdownStyle({
        top: 'auto',
        bottom: `${Math.max(8, viewportHeight - rect.top + 6)}px`,
        left: `${left}px`,
        width: targetWidth,
        maxHeight,
        placement: 'top',
      });
    } else {
      const maxHeight = Math.min(260, Math.max(110, spaceBelow - 16));
      setDropdownStyle({
        top: `${rect.bottom + 6}px`,
        bottom: 'auto',
        left: `${left}px`,
        width: targetWidth,
        maxHeight,
        placement: 'bottom',
      });
    }
  };

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePosition();
  }, [isOpen]);

  // Cập nhật vị trí khi người dùng cuộn (scroll) hoặc đổi kích thước cửa sổ (resize)
  useEffect(() => {
    if (!isOpen) return;

    const handleScrollOrResize = () => {
      updatePosition();
    };

    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true); // capture phase bắt sự kiện cuộn từ modal / container cha

    return () => {
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [isOpen]);

  // Đóng khi click ra ngoài hoặc bấm Escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      const clickedTrigger = containerRef.current && containerRef.current.contains(e.target);
      const clickedDropdown = dropdownRef.current && dropdownRef.current.contains(e.target);
      if (!clickedTrigger && !clickedDropdown) {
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

  // Tự động focus vào ô tìm kiếm khi mở
  useEffect(() => {
    if (isOpen && isSearchEnabled && searchInputRef.current) {
      const timer = setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
    if (!isOpen) {
      setSearchTerm('');
    }
  }, [isOpen, isSearchEnabled]);

  const handleSelect = (val) => {
    if (disabled) return;
    onChange(val);
    setIsOpen(false);
  };

  // Dropdown render qua Portal trực tiếp vào document.body:
  // - Cấu trúc flex-col với overflow-hidden: Thanh tìm kiếm luôn cố định trên cùng, không bao giờ bị cuộn mất
  // - Phần danh sách bên dưới có flex-1 overflow-y-auto: cuộn mượt mà độc lập
  const dropdownPortal = isOpen && typeof document !== 'undefined' ? (
    createPortal(
      <div
        ref={dropdownRef}
        style={{
          position: 'fixed',
          top: dropdownStyle.top,
          bottom: dropdownStyle.bottom,
          left: dropdownStyle.left,
          width: `${dropdownStyle.width}px`,
          maxHeight: `${dropdownStyle.maxHeight}px`,
          zIndex: 99999,
        }}
        className={`bg-white ${rounded} shadow-2xl shadow-slate-900/30 border border-[#BDEFD4] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-100 select-none`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Thanh tìm kiếm - Luôn cố định 100% ở trên cùng (shrink-0, bg-white, sticky), không bao giờ bị cuộn mất */}
        {isSearchEnabled && (
          <div className="p-2.5 border-b border-[#E2F5EA] bg-white shrink-0 relative sticky top-0 z-20">
            <Search className="w-3.5 h-3.5 text-[#248277] absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Tìm kiếm tùy chọn..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-8 py-2 bg-[#F0FAF5] border border-[#BDEFD4] rounded-xl text-xs font-medium text-[#036666] placeholder:text-[#248277]/50 focus:outline-none focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Danh sách các tùy chọn - Cuộn độc lập mượt mà bằng thanh cuộn riêng */}
        <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5 min-h-0">
          {filteredOptions.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-400 font-medium italic">
              Không tìm thấy kết quả phù hợp
            </div>
          ) : hasGroups && groupedOptions ? (
            Object.entries(groupedOptions).map(([groupName, groupItems]) => (
              <div key={groupName} className="pt-1">
                <div className="px-2.5 py-1 text-[10px] font-bold text-[#036666]/70 uppercase tracking-wider bg-[#F4FCF7] rounded-lg mb-1">
                  {groupName}
                </div>
                <div className="space-y-0.5">
                  {groupItems.map((opt) => {
                    const isSelected = String(opt.value) === String(value);
                    const isOptDisabled = Boolean(opt.disabled);
                    return (
                      <button
                        key={String(opt.value)}
                        type="button"
                        disabled={isOptDisabled}
                        onClick={() => !isOptDisabled && handleSelect(opt.value)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                          isOptDisabled
                            ? 'bg-slate-100/80 text-slate-400 cursor-not-allowed opacity-65'
                            : isSelected
                            ? 'bg-[#E8F8F0] text-[#036666] font-bold border border-[#A3E8C3] shadow-xs cursor-pointer'
                            : 'text-slate-700 hover:bg-[#F0FAF5] hover:text-[#036666] cursor-pointer'
                        }`}
                      >
                        <div className="flex-1 min-w-0 pr-2 truncate">
                          <div className="truncate">{opt.label}</div>
                          {opt.sublabel && (
                            <div className="text-[10px] text-slate-400 font-normal truncate mt-0.5">
                              {opt.sublabel}
                            </div>
                          )}
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-[#248277] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            filteredOptions.map((opt) => {
              const isSelected = String(opt.value) === String(value);
              const isOptDisabled = Boolean(opt.disabled);
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  disabled={isOptDisabled}
                  onClick={() => !isOptDisabled && handleSelect(opt.value)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                    isOptDisabled
                      ? 'bg-slate-100/80 text-slate-400 cursor-not-allowed opacity-65'
                      : isSelected
                      ? 'bg-[#E8F8F0] text-[#036666] font-bold border border-[#A3E8C3] shadow-xs cursor-pointer'
                      : 'text-slate-700 hover:bg-[#F0FAF5] hover:text-[#036666] cursor-pointer'
                  }`}
                >
                  <div className="flex-1 min-w-0 pr-2 truncate">
                    <div className="truncate">{opt.label}</div>
                    {opt.sublabel && (
                      <div className="text-[10px] text-slate-400 font-normal truncate mt-0.5">
                        {opt.sublabel}
                      </div>
                    )}
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-[#248277] shrink-0" />}
                </button>
              );
            })
          )}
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
        title={title}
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
        <div className="flex-1 min-w-0 truncate">
          {selectedOption ? (
            <div className="flex items-center gap-1.5 truncate">
              <span className="font-semibold text-slate-800 truncate">{selectedOption.label}</span>
              {selectedOption.sublabel && (
                <span className="text-[10px] text-slate-400 truncate">({selectedOption.sublabel})</span>
              )}
              {selectedOption.badge && (
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#E8F8F0] text-[#036666] font-bold">
                  {selectedOption.badge}
                </span>
              )}
            </div>
          ) : (
            <span className="text-slate-400 font-normal">{placeholder}</span>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[#248277] transition-transform duration-200 shrink-0 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Hidden input for form validation if required */}
      {required && (
        <input
          type="text"
          value={value !== undefined && value !== null ? value : ''}
          onChange={() => {}}
          required={required}
          className="sr-only top-0 left-0"
          tabIndex={-1}
        />
      )}

      {/* Render Dropdown Menu Popover via Portal */}
      {dropdownPortal}
    </div>
  );
}
