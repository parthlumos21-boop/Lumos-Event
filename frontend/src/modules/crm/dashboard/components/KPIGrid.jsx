import React from 'react';
import {
  ArrowRight,
  BadgeIndianRupee,
  BarChart3,
  FileText,
  Folder,
  Users
} from 'lucide-react';

export function formatINRCompact(value) {
  const num = Number(value || 0);
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)}L`;
  return `₹${num.toLocaleString('en-IN')}`;
}

export const KPIGrid = ({ overview, isAdmin = false, onNavigate }) => {
  const cards = isAdmin
    ? [
        {
          key: 'accounts',
          label: 'TOTAL ACCOUNTS',
          value: overview?.totalAccounts ?? 0,
          subtitle: 'Registered',
          icon: Users,
          to: '/admin/crm/accounts/search'
        },
        {
          key: 'deals',
          label: 'TOTAL DEALS',
          value: overview?.totalDeals ?? 0,
          subtitle: 'Active deals',
          icon: Folder,
          to: '/admin/crm/deals/search'
        },
        {
          key: 'po',
          label: 'PO VALUE',
          value: formatINRCompact(overview?.poValue),
          subtitle: 'Converted value',
          icon: BarChart3,
          to: '/admin/crm/deals/search?status=convert_to_po'
        }
      ]
    : [
        {
          key: 'accounts',
          label: 'MY ACCOUNTS',
          value: overview?.totalAccounts ?? 0,
          subtitle: 'Registered',
          icon: Users,
          to: '/user/crm/accounts/my'
        },
        {
          key: 'deals',
          label: 'MY DEALS',
          value: overview?.totalDeals ?? 0,
          subtitle: 'Active deals',
          icon: Folder,
          to: '/user/crm/deals/my'
        },
        {
          key: 'po',
          label: 'MY PO VALUE',
          value: formatINRCompact(overview?.poValue),
          subtitle: 'Converted value',
          icon: BarChart3,
          to: '/user/crm/deals/my?status=convert_to_po'
        }
      ];

  return (
    <div className="grid gap-3 grid-cols-1 sm:grid-cols-3 h-full">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onNavigate?.(card.to)}
            className="h-full min-h-[152px] bg-white border border-gray-200/90 rounded-2xl shadow-xs p-4 text-left hover:border-[#31747d]/40 transition-colors cursor-pointer flex flex-col justify-between gap-3 group"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 truncate">
                {card.label}
              </span>
              <span className="w-7 h-7 rounded-lg bg-[#E9F0F0] text-[#31747d] flex items-center justify-center shrink-0">
                <Icon size={15} />
              </span>
            </div>

            <p className="text-2xl font-bold text-gray-900 leading-none">{card.value}</p>

            <div className="flex items-center justify-between gap-2 text-[11px] text-gray-500 border-t border-gray-100 pt-2.5">
              <span className="truncate">{card.subtitle}</span>
              <ArrowRight
                size={13}
                className="text-gray-400 group-hover:text-[#31747d] group-hover:translate-x-0.5 transition-all shrink-0"
              />
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default KPIGrid;
