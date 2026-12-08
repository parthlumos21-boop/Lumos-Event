import React, { useEffect, useRef, useState } from 'react';
import { Bell, Calendar, LogOut, Mail, Plus, Search, User, Users, X } from 'lucide-react';
import { useAuth } from '../../../../context/AuthContext';

function getInitials(name) {
  if (!name) return 'U';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export const DashboardTopBar = ({
  variant = 'crm', // 'crm' | 'main'
  isAdmin = false,
  unreadNotifications = 0,
  unreadMessages = 0,
  onNavigate
}) => {
  const { user, logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const profileRef = useRef(null);

  useEffect(() => {
    if (!profileOpen) return;
    const handleOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [profileOpen]);

  const base = isAdmin ? '/admin/crm' : '/user/crm';

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    onNavigate?.(`${base}/accounts/search`);
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 h-[56px] w-full bg-white border-b border-[#E2E6E7] px-3 sm:px-5 flex items-center justify-between gap-3">
      {/* Left: Brand Typography */}
      <button
        type="button"
        onClick={() => onNavigate?.(isAdmin ? '/admin/dashboard' : '/users/dashboard')}
        className="text-[20px] font-bold text-[#31747d] tracking-tight cursor-pointer shrink-0"
      >
        Lumos ERP
      </button>

      {/* Right: Actions (CRM Dashboard only) & Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {variant === 'crm' && (
          <>
            {/* Bell */}
            <button
              type="button"
              onClick={() => onNavigate?.(`${base}/deals/${isAdmin ? 'search' : 'my'}`)}
              title="Notifications"
              className="relative w-9 h-9 rounded-full border border-[#31747d]/30 bg-white text-[#31747d] hover:bg-[#E9F0F0] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Bell size={16} />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#C8102E] text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </button>

            {/* Expandable Search (immediately right of Bell) */}
            {searchOpen ? (
              <form onSubmit={handleSearchSubmit} className="relative w-44 sm:w-60">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search..."
                  className="w-full h-9 pl-8 pr-7 rounded-full border border-[#31747d]/40 bg-white text-[12px] text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#31747d]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchOpen(false);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <X size={13} />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                title="Search"
                className="w-9 h-9 rounded-full border border-[#31747d]/30 bg-white text-[#31747d] hover:bg-[#E9F0F0] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Search size={16} />
              </button>
            )}

            {/* Plus */}
            <button
              type="button"
              onClick={() => onNavigate?.(`${base}/accounts/new`)}
              title="Add Account"
              className="w-9 h-9 rounded-full border border-[#31747d]/30 bg-white text-[#31747d] hover:bg-[#E9F0F0] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Plus size={16} />
            </button>

            {/* Calendar */}
            <button
              type="button"
              onClick={() => onNavigate?.(isAdmin ? '/admin/calendar' : '/user/calendar')}
              title="Calendar & Reminders"
              className="w-9 h-9 rounded-full border border-[#31747d]/30 bg-white text-[#31747d] hover:bg-[#E9F0F0] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Calendar size={16} />
            </button>

            {/* Envelope */}
            <button
              type="button"
              onClick={() => onNavigate?.(`${base}/dashboard`)}
              title="Messages"
              className="relative w-9 h-9 rounded-full border border-[#31747d]/30 bg-white text-[#31747d] hover:bg-[#E9F0F0] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Mail size={16} />
              {unreadMessages > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#C8102E] text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadMessages}
                </span>
              )}
            </button>
          </>
        )}

        {/* Profile Dropdown */}
        <div ref={profileRef} className="relative pl-1">
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-xl p-1 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-[#31747d] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
              {getInitials(user?.name)}
            </span>
            <div className="hidden md:block text-left leading-tight">
              <p className="text-[12px] font-semibold text-gray-900 truncate max-w-[120px]">
                {user?.name || 'User'}
              </p>
              <p className="text-[11px] text-gray-500 capitalize">
                {user?.role || (isAdmin ? 'Admin' : 'Employee')}
              </p>
            </div>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-1.5 w-44 bg-white border border-gray-200 rounded-xl shadow-lg py-1 z-40 text-[12px]">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onNavigate?.(`${base}/dashboard`);
                }}
                className="w-full px-3 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
              >
                <User size={13} className="text-[#31747d]" />
                <span>My Profile</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onNavigate?.(isAdmin ? '/admin/team-view' : '/user/team-view');
                }}
                className="w-full px-3 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
              >
                <Users size={13} className="text-[#31747d]" />
                <span>Team View</span>
              </button>
              <div className="my-1 border-t border-gray-100" />
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  logout?.();
                }}
                className="w-full px-3 py-2 text-left text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
              >
                <LogOut size={13} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default DashboardTopBar;
