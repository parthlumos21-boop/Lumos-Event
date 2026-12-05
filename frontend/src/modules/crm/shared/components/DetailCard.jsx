import React from 'react';

export const DetailCard = ({ title, icon: Icon, rightSlot, className = '', children }) => {
  return (
    <section
      className={`bg-white border border-[#E1E7EF] rounded-[10px] p-3.5 flex flex-col ${className}`}
    >
      {title && (
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E1E7EF]/70 mb-2.5 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {Icon && (
              <div className="w-6 h-6 rounded-md bg-[#32838C]/10 text-[#32838C] flex items-center justify-center shrink-0">
                <Icon size={13} />
              </div>
            )}
            <h3 className="text-[14px] font-bold text-[#172033] truncate">{title}</h3>
          </div>
          {rightSlot && <div className="shrink-0">{rightSlot}</div>}
        </div>
      )}
      <div className="flex-1 min-w-0">{children}</div>
    </section>
  );
};

export default DetailCard;
