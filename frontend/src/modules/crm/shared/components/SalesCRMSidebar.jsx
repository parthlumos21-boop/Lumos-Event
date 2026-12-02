import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Briefcase, ChevronDown } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '../../../../context/AuthContext';

export const SalesCRMSidebar = ({
  basePath = '/admin/crm',
  sidebarCollapsed = false,
  onExpandSidebar,
  onCloseMobileSidebar
}) => {
  const { user } = useAuth();
  const location = useLocation();
  const isAdminUser = user?.role?.toLowerCase() === 'admin' || basePath === '/admin/crm';
  const quotationsBase = isAdminUser ? '/admin/sales/quotations' : '/sales/quotations';
  const isQuotationsActive =
    location.pathname.startsWith('/admin/sales/quotations') ||
    location.pathname.startsWith('/sales/quotations');
  const isCRMActive = location.pathname.includes('/crm') || isQuotationsActive;
  const [open, setOpen] = useState(isCRMActive);
  const [quotationsOpen, setQuotationsOpen] = useState(isQuotationsActive);

  useEffect(() => {
    if (isCRMActive) setOpen(true);
    if (isQuotationsActive) setQuotationsOpen(true);
  }, [isCRMActive, isQuotationsActive]);

  const items = [
    { to: `${basePath}/accounts/new`, label: 'Add Account' },
    { to: `${basePath}/accounts/my`, label: 'My Accounts' },
    { to: `${basePath}/accounts/search`, label: 'Search Accounts' },
    { to: `${basePath}/deals/my`, label: 'My Deals' },
    { to: `${basePath}/deals/search`, label: 'Search Deals' }
  ];

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={() => {
          if (sidebarCollapsed) {
            onExpandSidebar?.();
            setOpen(true);
          } else {
            setOpen((prev) => !prev);
          }
        }}
        title={sidebarCollapsed ? 'Sales CRM' : undefined}
        className={clsx(
          'w-full flex items-center rounded-2xl text-sm transition-all font-sans group min-h-[48px] cursor-pointer',
          sidebarCollapsed ? 'justify-center p-3' : 'justify-between px-4 py-3',
          isCRMActive
            ? 'bg-[#31747d]/10 text-[#31747d] font-semibold'
            : 'text-[#34445A] font-medium hover:bg-gray-100 hover:text-[#31747d]'
        )}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <Briefcase
            size={20}
            className={clsx(
              'shrink-0 transition-colors',
              isCRMActive ? 'text-[#31747d]' : 'text-[#5A6B82] group-hover:text-[#31747d]'
            )}
          />
          {!sidebarCollapsed && <span className="truncate">Sales CRM</span>}
        </div>

        {!sidebarCollapsed && (
          <ChevronDown
            size={16}
            className={clsx(
              'text-gray-400 transition-transform duration-200 shrink-0',
              open && 'rotate-180 text-[#31747d]'
            )}
          />
        )}
      </button>

      {!sidebarCollapsed && open && (
        <div className="pl-11 pr-2 py-1 space-y-1 animate-in fade-in">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => onCloseMobileSidebar?.()}
              className={({ isActive }) =>
                clsx(
                  'block px-3 py-2 rounded-xl text-xs font-sans transition-all',
                  isActive
                    ? 'bg-[#31747d] text-white font-semibold shadow-xs'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-[#31747d] font-medium'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}

          {/* Collapsible Quotations Sub-Section */}
          <div className="pt-1 space-y-1">
            <button
              type="button"
              onClick={() => setQuotationsOpen((p) => !p)}
              className={clsx(
                'w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-sans transition-all cursor-pointer',
                isQuotationsActive
                  ? 'bg-[#31747d]/10 text-[#31747d] font-semibold'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-[#31747d] font-medium'
              )}
            >
              <span>Quotations</span>
              <ChevronDown
                size={13}
                className={clsx(
                  'text-gray-400 transition-transform duration-200',
                  quotationsOpen && 'rotate-180 text-[#31747d]'
                )}
              />
            </button>

            {quotationsOpen && (
              <div className="pl-3 space-y-1">
                <NavLink
                  to={quotationsBase}
                  onClick={() => onCloseMobileSidebar?.()}
                  className={({ isActive }) =>
                    clsx(
                      'block px-3 py-1.5 rounded-xl text-xs font-sans transition-all',
                      isActive
                        ? 'bg-[#31747d] text-white font-semibold shadow-xs'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-[#31747d] font-medium'
                    )
                  }
                >
                  View Quotations
                </NavLink>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesCRMSidebar;
