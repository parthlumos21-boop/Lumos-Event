import React, { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * Responsive right-side drawer (desktop/tablet panel, mobile full-screen)
 * with fixed header, independently scrollable body, and fixed footer.
 */
export const SideDrawer = ({
  isOpen,
  onClose,
  title,
  subtitle,
  contextLine,
  footer,
  children
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px] transition-opacity"
      />

      {/* Drawer Panel */}
      <div className="relative z-10 flex flex-col w-full h-[100dvh] sm:w-[min(480px,90vw)] lg:w-[500px] sm:max-h-screen bg-white shadow-2xl border-l border-[#E2E6E7]">
        {/* Fixed Header */}
        <div className="shrink-0 flex items-start justify-between gap-3 px-4 py-3 border-b border-[#E2E6E7] bg-white">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold text-gray-900 leading-tight">{title}</h2>
            {subtitle && (
              <p className="text-[12px] text-[#31747d] font-medium mt-0.5 truncate">{subtitle}</p>
            )}
            {contextLine && (
              <p className="text-[12px] text-gray-500 mt-0.5 truncate">{contextLine}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="p-1.5 -mr-1 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3.5">{children}</div>

        {/* Fixed Footer */}
        {footer && (
          <div className="shrink-0 px-4 py-3 border-t border-[#E2E6E7] bg-white pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default SideDrawer;
