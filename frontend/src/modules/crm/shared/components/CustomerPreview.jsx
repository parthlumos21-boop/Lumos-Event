import React from 'react';
import { Eye } from 'lucide-react';

export const CustomerPreview = ({ selectedCustomer }) => {
  if (!selectedCustomer) return null;
  const p = selectedCustomer.prefill || {};

  const leftColumn = [
    ['Customer Name', p.customerName || selectedCustomer.customerName || selectedCustomer.accountName],
    ['Customer Owner', p.customerOwner || selectedCustomer.customerOwner],
    ['Address', p.address],
    ['Project Name', p.projectName || selectedCustomer.projectName],
    ['Industry Type', p.industryType]
  ];

  const rightColumn = [
    ['Customer Category', p.customerCategory || selectedCustomer.customerCategory],
    ['Customer Status', p.customerStatus || selectedCustomer.customerStatus],
    ['Product Category', p.productCategory],
    ['State', p.state],
    ['GSTIN', p.gstin]
  ];

  const renderColumn = (rows) => (
    <div className="space-y-2.5">
      {rows.map(([label, val]) => (
        <div key={label} className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 text-xs">
          <span className="sm:w-36 shrink-0 font-semibold text-gray-700">{label}</span>
          <div className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 truncate">
            {val || '-'}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="border border-[#31747d]/30 border-l-4 border-l-[#31747d] rounded-xl overflow-hidden bg-white">
      <div className="bg-[#31747d]/5 px-4 py-2.5 border-b border-[#31747d]/15 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Eye size={14} className="text-[#31747d] shrink-0" />
          <h3 className="text-sm font-bold text-[#31747d]">Customer Details</h3>
        </div>
        {selectedCustomer.accountNumber && (
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#31747d]/20 text-[#31747d] font-mono text-[11px] font-bold shrink-0">
            #{selectedCustomer.accountNumber}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5 p-4">
        {renderColumn(leftColumn)}
        {renderColumn(rightColumn)}
      </div>
    </div>
  );
};

export default CustomerPreview;
