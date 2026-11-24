import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export default function Modal({ isOpen, onClose, title, subtitle, children, maxWidth = 'max-w-2xl' }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const modalNode = (
    <div
      className="fixed inset-0 z-[1000] bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      style={{ margin: 0 }}
      onClick={onClose}
    >
      <div
        className={`bg-white rounded-2xl shadow-2xl border border-[#BDEFD4] w-full ${maxWidth} max-h-[90vh] flex flex-col overflow-hidden transition-colors duration-150`}
        onClick={(e) => e.stopPropagation()}
        onScroll={(e) => {
          if (e.currentTarget.scrollTop !== 0) {
            e.currentTarget.scrollTop = 0;
          }
        }}
      >
        {/* Header - Luôn cố định ở đỉnh Modal, không bao giờ bị cuộn mất */}
        <div className="px-6 py-4 border-b border-[#E2F5EA] flex items-center justify-between bg-gradient-to-r from-[#F0FAF5] via-white to-white shrink-0">
          <div className="pr-3">
            <h3 className="text-lg font-bold text-[#036666] tracking-tight">{title}</h3>
            {subtitle && <p className="text-xs text-[#248277] mt-0.5 font-medium">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-[#036666] hover:bg-[#EBF9F1] rounded-xl transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content - Vùng cuộn độc lập mượt mà, lấp đầy khít phần thân Modal */}
        <div className="p-6 flex-1 min-h-0 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
}
