import React from 'react';

const STATUS_MAP = {
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  SUPERSEDED: 'bg-gray-100 text-gray-500 border-gray-200',
  Open: 'bg-sky-50 text-sky-700 border-sky-200',
  Sent: 'bg-teal-50 text-[#31747d] border-[#31747d]/25',
  Draft: 'bg-gray-50 text-gray-600 border-gray-200'
};

export const QuotationStatusBadge = ({ status = 'Open' }) => {
  const cls = STATUS_MAP[status] || STATUS_MAP.Open;
  return (
    <span className={`px-2.5 py-0.5 rounded-full border text-[10.5px] font-semibold whitespace-nowrap ${cls}`}>
      {status || 'Open'}
    </span>
  );
};

export default QuotationStatusBadge;
