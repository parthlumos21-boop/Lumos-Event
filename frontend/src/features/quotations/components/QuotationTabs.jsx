import React from 'react';

export const QuotationTabs = ({ activeTab = 'account', onChange }) => (
  <div className="inline-flex p-1 bg-gray-100 rounded-xl border border-gray-200">
    {[
      { key: 'account', label: 'ACCOUNT' },
      { key: 'deal', label: 'DEAL' }
    ].map((tab) => {
      const active = activeTab === tab.key;
      return (
        <button
          key={tab.key}
          type="button"
          onClick={() => onChange(tab.key)}
          className={`px-4 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-colors cursor-pointer ${
            active
              ? 'bg-[#31747d] text-white shadow-xs'
              : 'text-gray-600 hover:text-[#31747d]'
          }`}
        >
          {tab.label}
        </button>
      );
    })}
  </div>
);

export default QuotationTabs;
