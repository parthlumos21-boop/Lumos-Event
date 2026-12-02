import React from 'react';

export const DetailCard = ({ title, icon: Icon, rightSlot, className = '', children }) => {
  return (
    <section
      className={`bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 flex flex-col ${className}`}
    >
      {title && (
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-gray-100 mb-3.5 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {Icon && (
              <div className="w-7 h-7 rounded-lg bg-[#31747d]/10 text-[#31747d] flex items-center justify-center shrink-0">
                <Icon size={14} />
              </div>
            )}
            <h3 className="text-sm font-bold text-gray-900 truncate">{title}</h3>
          </div>
          {rightSlot && <div className="shrink-0">{rightSlot}</div>}
        </div>
      )}
      <div className="flex-1 min-w-0">{children}</div>
    </section>
  );
};

export default DetailCard;
