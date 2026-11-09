import React, { useState, useRef, useEffect } from 'react';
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
  const searchInputRef = useRef(null);

  // Normalize options to { value, label, sublabel, group }
  const normalizedOptions = options.map((opt) => {
    if (typeof opt === 'object' && opt !== null) {
      return {
        value: opt.value !== undefined ? opt.value : opt.id,
        label: opt.label || opt.name || opt.text || String(opt.value),
        sublabel: opt.sublabel || '',
        group: opt.group || '',
        badge: opt.badge || ''
      };
    }
    return {
      value: opt,
      label: String(opt),
      sublabel: '',
      group: '',
      badge: ''
    };
  });

  const isSearchEnabled = searchable !== undefined ? searchable : normalizedOptions.length > 7;

  // Selected item
  const selectedOption = normalizedOptions.find((opt) => String(opt.value) === String(value));

  // Filter options by search term
  const filteredOptions = normalizedOptions.filter((opt) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase().trim();
    return (
      opt.label.toLowerCase().includes(term) ||
      (opt.sublabel && opt.sublabel.toLowerCase().includes(term)) ||
      (opt.group && opt.group.toLowerCase().includes(term))
    );
  });

  // Group filtered options if any option has a group
  const hasGroups = normalizedOptions.some((opt) => opt.group);
  const groupedOptions = hasGroups
    ? filteredOptions.reduce((acc, opt) => {
        const g = opt.group || 'Khác';
        if (!acc[g]) acc[g] = [];
        acc[g].push(opt);
        return acc;
      }, {})
    : null;

  // Close on outside click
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

  // Focus search input when opened
  useEffect(() => {
    if (isOpen && isSearchEnabled && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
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

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {/* Trigger Button */}
      <button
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
          className="sr-only"
          tabIndex={-1}
        />
      )}

      {/* Dropdown Menu Popover */}
      {isOpen && (
        <div className={`absolute left-0 right-0 top-full mt-1.5 bg-white ${rounded} shadow-xl shadow-[#248277]/15 border border-[#BDEFD4] p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150`}>
          {/* Optional Search Bar */}
          {isSearchEnabled && (
            <div className="p-1 mb-1 border-b border-[#E2F5EA] relative">
              <Search className="w-3.5 h-3.5 text-[#248277] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Tìm kiếm tùy chọn..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-7 py-1.5 bg-[#F0FAF5] border border-[#BDEFD4] rounded-xl text-xs text-[#036666] placeholder:text-[#248277]/50 focus:outline-none focus:ring-1 focus:ring-[#248277]"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          {/* Options List */}
          <div className="max-h-60 overflow-y-auto space-y-0.5 pr-0.5">
            {filteredOptions.length === 0 ? (
              <div className="p-3 text-center text-xs text-slate-400 font-medium italic">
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
                      return (
                        <button
                          key={String(opt.value)}
                          type="button"
                          onClick={() => handleSelect(opt.value)}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#E8F8F0] text-[#036666] font-bold border border-[#A3E8C3] shadow-xs'
                              : 'text-slate-700 hover:bg-[#F0FAF5] hover:text-[#036666]'
                          }`}
                        >
                          <div className="flex-1 min-w-0 pr-2 truncate">
                            <div className="truncate">{opt.label}</div>
                            {opt.sublabel && (
                              <div className="text-[10px] text-slate-400 font-normal truncate">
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
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#E8F8F0] text-[#036666] font-bold border border-[#A3E8C3] shadow-xs'
                        : 'text-slate-700 hover:bg-[#F0FAF5] hover:text-[#036666]'
                    }`}
                  >
                    <div className="flex-1 min-w-0 pr-2 truncate">
                      <div className="truncate">{opt.label}</div>
                      {opt.sublabel && (
                        <div className="text-[10px] text-slate-400 font-normal truncate">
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
        </div>
      )}
    </div>
  );
}
