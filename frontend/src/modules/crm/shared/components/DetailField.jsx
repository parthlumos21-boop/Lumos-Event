import React from 'react';

export const DetailField = ({ label, value, className = '', mono = false }) => {
  const displayValue =
    value !== undefined && value !== null && String(value).trim() !== ''
      ? String(value)
      : 'Not Available';

  const isUnavailable = displayValue === 'Not Available';

  return (
    <div className={`min-w-0 ${className}`}>
      <span className="text-[10.5px] text-gray-400 font-semibold uppercase tracking-wider block">
        {label}
      </span>
      <span
        className={`text-xs block break-words mt-0.5 ${
          isUnavailable ? 'text-gray-400 italic font-normal' : 'text-gray-800 font-semibold'
        } ${mono ? 'font-mono' : ''}`}
      >
        {displayValue}
      </span>
    </div>
  );
};

export default DetailField;
