import React, { useMemo, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { useAuth } from '../../context/AuthContext';
import QRCodeModal from '../common/QRCodeModal';
import Sidebar from '../../shared/components/sidebar/Sidebar';
import { getAdminSidebarConfig } from '../../shared/components/sidebar/sidebarConfig';
import useSidebar from '../../shared/components/sidebar/useSidebar';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [qrModalOpen, setQrModalOpen] = useState(false);

  const sections = useMemo(() => getAdminSidebarConfig(), []);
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
        : 'Admin';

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
        homePath="/admin/dashboard"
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
        <div className={clsx('mx-auto', collapsed ? 'max-w-[1560px] w-full' : 'max-w-7xl')}>
          <Outlet />
        </div>
      </main>

      <QRCodeModal isOpen={qrModalOpen} onClose={() => setQrModalOpen(false)} />
    </div>
  );
};

export default AdminLayout;
