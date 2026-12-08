import React, { useMemo, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { useAuth } from '../../context/AuthContext';
import QRCodeModal from '../common/QRCodeModal';
import Sidebar from '../../shared/components/sidebar/Sidebar';
import TopNavigation from '../../shared/components/top-nav/TopNavigation';
import DashboardTopBar from '../../modules/crm/dashboard/components/DashboardTopBar';
import { getUserSidebarConfig } from '../../shared/components/sidebar/sidebarConfig';
import useSidebar from '../../shared/components/sidebar/useSidebar';

const UserLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [qrModalOpen, setQrModalOpen] = useState(false);

  const sections = useMemo(() => getUserSidebarConfig(), []);
  const {
    pathname,
    collapsed,
    setCollapsed,
    mobileOpen,
    setMobileOpen,
    expandedGroups,
    toggleGroup
  } = useSidebar(sections);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const roleLabel =
    user?.role?.toLowerCase() === 'employee'
      ? 'Staff'
      : user?.role
        ? user.role.charAt(0).toUpperCase() + user.role.slice(1).toLowerCase()
        : 'User';

  return (
    <div className="min-h-screen bg-white font-sans text-gray-800">
      <Sidebar
        sections={sections}
        pathname={pathname}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onSetMobileOpen={setMobileOpen}
        expandedGroups={expandedGroups}
        onToggleGroup={toggleGroup}
        homePath="/users/dashboard"
        user={user}
        roleLabel={roleLabel}
        onAction={(key) => {
          if (key === 'qr') setQrModalOpen(true);
        }}
        onNavigatePublic={(path) => navigate(path)}
        onLogout={handleLogout}
      />

      <main
        className={clsx(
          'min-h-screen flex-1 min-w-0 bg-white transition-all duration-300',
          collapsed ? 'md:ml-[72px] p-2 sm:p-4 lg:p-6' : 'md:ml-[244px] p-4 md:p-6 lg:p-8'
        )}
      >
        <div
          className={clsx(
            collapsed
              ? '-mx-2 -mt-2 sm:-mx-4 sm:-mt-4 lg:-mx-6 lg:-mt-6'
              : '-mx-4 -mt-4 md:-mx-6 md:-mt-6 lg:-mx-8 lg:-mt-8'
          )}
        >
          <DashboardTopBar
            variant={
              location.pathname.startsWith('/user/crm') ||
              location.pathname.startsWith('/user/calendar') ||
              location.pathname.startsWith('/user/team-view') ||
              location.pathname.startsWith('/sales')
                ? 'crm'
                : 'main'
            }
            isAdmin={false}
            onNavigate={navigate}
          />
          <TopNavigation isAdmin={false} />
        </div>
        <div className={clsx('mx-auto mt-4', collapsed ? 'max-w-[1560px] w-full' : 'max-w-7xl')}>
          <Outlet />
        </div>
      </main>

      <QRCodeModal isOpen={qrModalOpen} onClose={() => setQrModalOpen(false)} />
    </div>
  );
};

export default UserLayout;
