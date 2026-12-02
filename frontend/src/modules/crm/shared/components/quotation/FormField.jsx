import React from 'react';

const BASE_INPUT =
  'w-full px-3 py-1.5 bg-[#F7F8FA] border border-[#E5E9EF] rounded-lg text-xs text-[#202938] placeholder:text-[#70798B]/60 focus:bg-white focus:border-[#347F88] focus:outline-none transition-colors';

export const FormField = ({
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  options = [],
  readOnly = false,
  min,
  rows = 2
}) => {
  const renderControl = () => {
    if (type === 'select') {
      return (
        <select
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          disabled={readOnly}
          className={BASE_INPUT}
        >
          <option value="">{placeholder || 'Select...'}</option>
          {options.map((opt) => {
            const val = typeof opt === 'string' ? opt : opt.value;
            const lbl = typeof opt === 'string' ? opt : opt.label;
            return (
              <option key={val} value={val}>
                {lbl}
              </option>
            );
          })}
        </select>
      );
    }

    if (type === 'textarea') {
      return (
        <textarea
          rows={rows}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          readOnly={readOnly}
          className={`${BASE_INPUT} resize-y`}
        />
      );
    }

    return (
      <input
        type={type}
        min={min}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        readOnly={readOnly}
        className={`${BASE_INPUT} ${readOnly ? 'opacity-80 cursor-default' : ''}`}
      />
    );
  };

  return (
    <div className="grid grid-cols-1 min-[601px]:grid-cols-12 items-start min-[601px]:items-center gap-1 min-[601px]:gap-2.5 min-w-0">
      <label className="min-[601px]:col-span-5 text-xs font-medium text-[#70798B] truncate">
        {label}
      </label>
      <div className="min-[601px]:col-span-7 min-w-0 w-full">{renderControl()}</div>
    </div>
  );
};

export default FormField;
