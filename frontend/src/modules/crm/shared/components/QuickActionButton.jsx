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
      : 'border-gray-200 bg-gray-50/70 text-gray-700 hover:border-[#31747d]/40 hover:bg-[#31747d]/5 hover:text-[#31747d]';

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`w-full px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses}`}
    >
      {Icon && <Icon size={14} className="shrink-0" />}
      <span className="truncate">{label}</span>
    </button>
  );
};

export default QuickActionButton;
