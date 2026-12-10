import React from 'react';
import { Briefcase, Building2, FileText, LayoutGrid, Users } from 'lucide-react';

export const REPORT_CATEGORIES = [
  { key: 'all', label: 'All Reports', icon: LayoutGrid },
  { key: 'accounts', label: 'Accounts', icon: Building2 },
  { key: 'customers', label: 'Customers', icon: Users },
  { key: 'deals', label: 'Deals', icon: Briefcase },
  { key: 'quotations', label: 'Quotations', icon: FileText }
];

export const ReportCategorySidebar = ({ activeCategory, onSelect, counts = {} }) => (
  <>
    {/* Mobile Dropdown */}
    <div className="lg:hidden">
      <select
        value={activeCategory}
        onChange={(e) => onSelect(e.target.value)}
        className="w-full h-9 px-3 border border-[#E1E7EB] rounded-lg text-[12px] bg-white text-gray-800 focus:outline-none focus:border-[#31747d]"
      >
        {REPORT_CATEGORIES.map((c) => (
          <option key={c.key} value={c.key}>
            {c.label} ({counts[c.key] ?? 0})
          </option>
        ))}
      </select>
    </div>

    {/* Desktop / Tablet Vertical Sidebar */}
    <aside className="hidden lg:block w-56 shrink-0 bg-white border border-[#E1E7EB] rounded-xl p-3 shadow-2xs self-start">
      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-2.5 pb-2 border-b border-gray-100">
        Report Categories
      </p>
      <nav className="mt-2 space-y-1">
        {REPORT_CATEGORIES.map((c) => {
          const Icon = c.icon;
          const active = activeCategory === c.key;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => onSelect(c.key)}
              className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[12px] transition-colors cursor-pointer ${
                active
                  ? 'bg-[#E9F0F0] text-[#31747d] font-semibold'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <Icon size={14} className="shrink-0" />
                <span className="truncate">{c.label}</span>
              </span>
              <span className="text-[11px] text-gray-400">{counts[c.key] ?? 0}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  </>
);

export default ReportCategorySidebar;
