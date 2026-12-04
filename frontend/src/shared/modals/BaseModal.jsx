import React from 'react';
import { X } from 'lucide-react';

export const BaseModal = ({
  isOpen = false,
  onClose,
  title,
  subtitle,
  maxWidth = 'max-w-lg',
  children
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-4">
      <div className={`w-full ${maxWidth} bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden`}>
        <div className="flex items-start justify-between gap-3 px-5 py-3.5 border-b border-gray-100 bg-gray-50/60">
          <div>
            <h3 className="text-sm font-bold text-gray-900">{title}</h3>
            {subtitle && <p className="text-[11px] text-gray-500 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
        <div className="p-5 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export default BaseModal;
