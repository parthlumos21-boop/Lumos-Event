import React, { useState } from 'react';
import { Search, Loader2, CheckCircle2, Building2, X } from 'lucide-react';
import { getStageInfo } from '../constants/crmOptions';

export const ExistingCustomerSearch = ({
  query,
  onQueryChange,
  results = [],
  loading = false,
  selectedCustomer,
  onSelectCustomer
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const selectedLabel = selectedCustomer
    ? `${selectedCustomer.accountName || selectedCustomer.customerName || ''}${
        selectedCustomer.accountNumber ? ` (#${selectedCustomer.accountNumber})` : ''
      }`
    : '';

  const showResults = dropdownOpen && query.trim().length > 0;

  const handleInputChange = (val) => {
    onQueryChange(val);
    setDropdownOpen(val.trim().length > 0);
  };

  const handlePickCustomer = (item) => {
    const label = `${item.accountName || item.customerName || ''}${
      item.accountNumber ? ` (#${item.accountNumber})` : ''
    }`;
    onSelectCustomer(item);
    onQueryChange(label);
    setDropdownOpen(false);
  };

  const handleClear = () => {
    onQueryChange('');
    onSelectCustomer(null);
    setDropdownOpen(false);
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-gray-700">
        Customer Search <span className="text-red-500">*</span>
      </label>

      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={query || selectedLabel}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder="Search by Account #, Account Name, Customer, Project or Mobile..."
          className="w-full pl-9 pr-8 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:border-[#31747d] focus:outline-none transition-colors"
        />
        {(query || selectedCustomer) && (
          <button
            type="button"
            onClick={handleClear}
            title="Clear selection"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {selectedCustomer && !showResults && (
        <p className="text-xs text-gray-500">
          Selected:{' '}
          <span className="font-semibold text-gray-800">
            {selectedCustomer.accountName || selectedCustomer.customerName}
          </span>
          . Details auto-filled!
        </p>
      )}

      {showResults && (
        <div className="max-h-60 overflow-y-auto space-y-2 pr-0.5 pt-1">
          {loading ? (
            <div className="py-5 flex items-center justify-center gap-2 text-xs text-gray-400">
              <Loader2 size={14} className="animate-spin" />
              <span>Searching existing customers...</span>
            </div>
          ) : results.length === 0 ? (
            <p className="py-5 text-center text-xs text-gray-400 italic">
              No matching accounts or deals found.
            </p>
          ) : (
            results.map((item) => {
              const isSelected =
                selectedCustomer?.sourceId === item.sourceId &&
                selectedCustomer?.sourceType === item.sourceType;
              const stageInfo = getStageInfo(item.customerStatus);

              return (
                <button
                  key={`${item.sourceType}-${item.sourceId}`}
                  type="button"
                  onClick={() => handlePickCustomer(item)}
                  className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 ${
                    isSelected
                      ? 'border-[#31747d] bg-[#31747d]/5 ring-1 ring-[#31747d]'
                      : 'border-gray-200 bg-white hover:border-[#31747d]/40 hover:bg-gray-50/50'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-gray-900 truncate">
                        {item.accountName}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 font-mono text-[10px] font-semibold">
                        #{item.accountNumber}
                      </span>
                      {item.dealNumber && (
                        <span className="px-1.5 py-0.5 rounded bg-teal-50 text-[#31747d] font-mono text-[10px] font-semibold">
                          Deal: {item.dealNumber}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-gray-500 truncate">
                      Customer: {item.customerName} • Project: {item.projectName || '-'} • Owner: {item.customerOwner || '-'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-medium text-gray-500">
                      {item.customerCategory}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${stageInfo.badge}`}>
                      {stageInfo.label}
                    </span>
                    {isSelected && <CheckCircle2 size={15} className="text-[#31747d]" />}
                  </div>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default ExistingCustomerSearch;
