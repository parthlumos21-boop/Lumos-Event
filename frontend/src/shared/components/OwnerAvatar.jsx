import React from 'react';

export const OwnerAvatar = ({ name, ownerCode }) => {
  const display = (name || '-').trim();
  const initial = display && display !== '-' ? display.charAt(0).toUpperCase() : '?';

  return (
    <div className="inline-flex items-center gap-2 whitespace-nowrap">
      <span className="w-6 h-6 rounded-full bg-[#31747d]/10 text-[#31747d] text-[10px] font-bold flex items-center justify-center shrink-0 font-mono">
        {initial}
      </span>
      <span className="font-medium text-gray-800">{display}</span>
      {ownerCode ? (
        <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 font-mono text-[10px]">
          #{ownerCode}
        </span>
      ) : null}
    </div>
  );
};

export default OwnerAvatar;
