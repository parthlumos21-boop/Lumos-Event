import React from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ExternalLink, LogOut, Menu, QrCode, X } from 'lucide-react';
import clsx from 'clsx';
import SidebarItem from './SidebarItem';
import SidebarParentGroup from './SidebarParentGroup';
import { isItemActive } from './useSidebar';

export const Sidebar = ({
  sections = [],
  pathname,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onSetMobileOpen,
  expandedGroups,
  onToggleGroup,
  homePath = '/',
  user,
  roleLabel = 'User',
  onAction,
  onNavigatePublic,
  onLogout
}) => {
  const closeMobile = () => onSetMobileOpen(false);

  return (
    <>
      {/* Mobile Top Navigation Bar */}
      <div className="md:hidden flex items-center justify-between px-5 py-3.5 bg-white border-b border-[#E2E6E7] z-30 sticky top-0 shadow-2xs">
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => onNavigatePublic?.(homePath)}
        >
          <img src="/lumos logo-title.png" alt="Lumos Logo" className="h-9 object-contain" />
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onAction?.('qr')}
            className="p-2 text-[#31747d] hover:bg-[#31747d]/10 rounded-full transition-colors cursor-pointer"
            title="Permanent QR Code"
          >
            <QrCode size={20} />
          </button>
          <button
            type="button"
            onClick={() => onSetMobileOpen(!mobileOpen)}
            className="p-2 text-gray-600 hover:text-[#31747d] focus:outline-none transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Backdrop for Mobile Drawer */}
      {mobileOpen && (
        <div
          onClick={closeMobile}
          className="fixed inset-0 bg-black/40 backdrop-blur-2xs z-40 md:hidden transition-opacity"
        />
      )}

      {/* Main Sidebar */}
      <aside
        aria-label="Primary Navigation"
        className={clsx(
          'fixed inset-y-0 left-0 z-40 bg-white border-r border-[#E2E6E7] flex flex-col transition-all duration-300 ease-in-out shadow-xl md:shadow-none h-screen',
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
          collapsed ? 'w-[72px]' : 'w-[244px]'
        )}
      >
        {/* Desktop Collapse/Expand Edge Toggle */}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          className="hidden md:flex items-center justify-center absolute -right-3 top-4 w-6 h-6 rounded-full bg-white border border-[#E2E6E7] text-gray-500 hover:text-[#31747d] hover:border-[#31747d]/40 shadow-xs transition-colors z-50 cursor-pointer"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        {/* Brand Header */}
        <div
          className={clsx(
            'shrink-0 h-14 flex items-center border-b border-[#E2E6E7] bg-white',
            collapsed ? 'justify-center px-1' : 'justify-between px-3.5'
          )}
        >
          <div
            onClick={() => {
              onNavigatePublic?.(homePath);
              closeMobile();
            }}
            className={clsx(
              'flex items-center cursor-pointer',
              collapsed ? 'justify-center w-full' : 'overflow-hidden'
            )}
          >
            {collapsed ? (
              <img
                src="/lumos_logo_titlebar.png"
                alt="Lumos Logo"
                className="h-8 w-8 object-contain shrink-0"
              />
            ) : (
              <img
                src="/lumos logo-title.png"
                alt="Lumos Logo"
                className="h-8 object-contain transition-opacity duration-200"
              />
            )}
          </div>

          <button
            type="button"
            onClick={closeMobile}
            aria-label="Close navigation drawer"
            className="md:hidden p-1.5 text-gray-400 hover:text-gray-700 rounded-lg cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Sections */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-2.5 space-y-3 bg-white">
          {sections.map((section) => (
            <div key={section.id} className="space-y-0.5">
              {!collapsed && (
                <div className="px-2.5 py-1 flex items-center gap-1 text-[12px] font-medium text-[#858D94] select-none">
                  <span>{section.title}</span>
                  <ChevronDown size={13} className="text-[#858D94]/80" />
                </div>
              )}
              <div className="space-y-0.5">
                {(section.items || []).map((item) =>
                  item.type === 'group' ? (
                    <SidebarParentGroup
                      key={item.id}
                      item={item}
                      pathname={pathname}
                      collapsed={collapsed}
                      expandedGroups={expandedGroups}
                      onToggleGroup={onToggleGroup}
                      onNavigate={closeMobile}
                    />
                  ) : (
                    <SidebarItem
                      key={item.id}
                      item={item}
                      collapsed={collapsed}
                      active={isItemActive(pathname, item)}
                      onNavigate={closeMobile}
                      onAction={onAction}
                    />
                  )
                )}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Profile & Actions */}
        <div className="shrink-0 p-2.5 border-t border-[#E2E6E7] bg-white space-y-1.5">
          {!collapsed ? (
            <button
              type="button"
              onClick={() => onNavigatePublic?.('/')}
              className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-medium text-gray-500 hover:text-[#31747d] rounded-lg hover:bg-[#F4F7F7] transition-colors font-sans cursor-pointer"
            >
              <span>View Public Site</span>
              <ExternalLink size={14} className="text-gray-400" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigatePublic?.('/')}
              title="View Public Site"
              className="w-full flex items-center justify-center p-1.5 text-gray-400 hover:text-[#31747d] hover:bg-[#F4F7F7] rounded-lg transition-colors cursor-pointer"
            >
              <ExternalLink size={16} />
            </button>
          )}

          <div
            className={clsx(
              'flex items-center bg-white border border-[#E2E6E7] rounded-xl transition-all',
              collapsed ? 'justify-center p-1.5 flex-col gap-1.5' : 'justify-between p-2 gap-2'
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-8 h-8 rounded-full bg-[#31747d] text-white flex items-center justify-center font-bold font-mono text-xs shrink-0"
                title={user?.name || roleLabel}
              >
                {user?.name?.charAt(0) || roleLabel.charAt(0)}
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-900 truncate">
                    {user?.name || roleLabel}
                  </p>
                  <p className="text-[11px] text-[#31747d] font-mono capitalize">{roleLabel}</p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onLogout}
              title="Logout"
              aria-label="Logout"
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors cursor-pointer shrink-0"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
