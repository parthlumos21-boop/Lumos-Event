import React from 'react';

export const QuickActionButton = ({
  icon: Icon,
  label,
  onClick,
  disabled = false,
  variant = 'default'
}) => {
  const variantClasses =
    variant === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
      : variant === 'primary'
        ? 'border-[#31747d] bg-[#31747d] text-white hover:bg-[#275e65]'
        : 'border-[#E1E7EF] bg-[#F7F8FA] text-[#172033] hover:border-[#32838C]/50 hover:bg-[#32838C]/5 hover:text-[#32838C]';

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`w-full px-2.5 py-1.5 rounded-lg border text-[12px] font-semibold transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses}`}
    >
      {Icon && <Icon size={13} className="shrink-0" />}
      <span className="truncate">{label}</span>
    </button>
  );
};

export default QuickActionButton;
