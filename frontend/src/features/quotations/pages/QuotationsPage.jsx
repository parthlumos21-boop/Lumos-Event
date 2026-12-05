import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download } from 'lucide-react';
import QuotationTabs from '../components/QuotationTabs';
import AccountQuotationsPage from './AccountQuotationsPage';
import DealQuotationsPage from './DealQuotationsPage';
import '../styles/quotations.css';

export const QuotationsPage = ({ defaultTab = null }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get('tab');
  const activeTab =
    paramTab === 'deal' || paramTab === 'account'
      ? paramTab
      : defaultTab === 'deal'
        ? 'deal'
        : 'account';
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const syncParams = (next) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(next).forEach(([k, v]) => {
      if (v) params.set(k, String(v));
      else params.delete(k);
    });
    setSearchParams(params, { replace: true });
  };

  const handleTabChange = (tab) => {
    setPage(1);
    syncParams({ tab, page: 1 });
  };

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDir('asc');
    }
  };

  return (
    <div className="w-full space-y-4 pb-8 font-sans">
      {/* Page Heading & Description */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#31747d]">
          SALES CRM / QUOTATIONS
        </p>
        <h1 className="text-2xl font-bold text-gray-900 mt-0.5">Quotations</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          View latest Account and Deal quotations. Double-click any row or click a quotation number to inspect its full revision history.
        </p>
      </div>

      {/* Left: ACCOUNT / DEAL Tabs | Right: Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <QuotationTabs activeTab={activeTab} onChange={handleTabChange} />

        <button
          type="button"
          onClick={() => window.print()}
          className="px-3.5 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Download size={13} />
          <span className="hidden sm:inline">Export</span>
        </button>
      </div>

      {activeTab === 'account' ? (
        <AccountQuotationsPage
          sortBy={sortBy}
          sortDir={sortDir}
          page={page}
          onSort={handleSort}
          onPageChange={(p) => {
            setPage(p);
            syncParams({ page: p });
          }}
        />
      ) : (
        <DealQuotationsPage
          sortBy={sortBy}
          sortDir={sortDir}
          page={page}
          onSort={handleSort}
          onPageChange={(p) => {
            setPage(p);
            syncParams({ page: p });
          }}
        />
      )}
    </div>
  );
};

export default QuotationsPage;
