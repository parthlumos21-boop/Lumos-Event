import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { STAGE_META, TIMELINE_STAGES, formatCRMDate } from '../../shared/constants/crmOptions';

export const AccountSummary = ({ account }) => {
  if (!account) return null;
  const stageInfo = STAGE_META[account.stage] || STAGE_META.new;
  const currentIdx = TIMELINE_STAGES.findIndex((s) => s.key === account.stage);

  const ageingDays = account.createdAt
    ? Math.max(0, Math.floor((Date.now() - new Date(account.createdAt).getTime()) / 86400000))
    : 0;

  return (
    <div className="space-y-4">
      {/* Top Summary Card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-bold text-gray-900">
                {account.accountName}
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 font-mono text-xs font-bold">
                #{account.accountNumber || account.accountNo || '-'}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${stageInfo.badge}`}>
                {stageInfo.label}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {account.contactPerson || '-'} • {account.contactMobile || '-'} • {account.contactEmail || '-'}
            </p>
          </div>

          <div className="text-xs text-gray-500 sm:text-right">
            <span className="block">
              Owner: <strong className="text-gray-900">{account.accountOwner || '-'}</strong>
            </span>
            <span className="block text-[11px]">
              Last Updated: {formatCRMDate(account.updatedAt)}
            </span>
          </div>
        </div>

        {/* Info Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-xs">
          {[
            ['Account Date', formatCRMDate(account.accountDate || account.createdAt)],
            ['Category', account.verticalName || account.accountCategory || '-'],
            ['Source', account.accountSource || '-'],
            ['State', account.state || '-'],
            ['GSTIN', account.gstin || '-'],
            ['Ageing', `${ageingDays} day(s)`],
            ['Added By', account.createdByName || '-']
          ].map(([label, val]) => (
            <div key={label} className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-2">
              <span className="text-[10px] font-semibold uppercase text-gray-400 block">{label}</span>
              <span className="font-semibold text-gray-800 block truncate mt-0.5">{val}</span>
            </div>
          ))}
        </div>

        {/* Status Timeline */}
        <div className="pt-2">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-gray-400 mb-2">
            Account Lifecycle Timeline
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {TIMELINE_STAGES.map((st, idx) => {
              const reached = currentIdx >= idx || (currentIdx === -1 && idx === 0);
              return (
                <div
                  key={st.key}
                  className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-2 ${
                    reached
                      ? 'border-[#31747d]/40 bg-[#31747d]/5 text-[#31747d] font-semibold'
                      : 'border-gray-200 bg-white text-gray-400'
                  }`}
                >
                  <CheckCircle2 size={14} className={reached ? 'text-[#31747d]' : 'text-gray-300'} />
                  <span className="truncate">{st.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountSummary;
