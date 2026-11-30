import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Download } from 'lucide-react';

export const GuestExportDropdown = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleOpenExportBuilder = () => {
    const targetPath = location.pathname.startsWith('/admin')
      ? '/admin/guests/export'
      : location.pathname.startsWith('/user/')
      ? '/user/guests/export'
      : '/users/guests/export';
    navigate(targetPath);
  };

  return (
    <button
      type="button"
      onClick={handleOpenExportBuilder}
      title="Export Guests"
      aria-label="Export Guests"
      className="p-2.5 bg-white border border-gray-200 hover:border-[#31747d] text-gray-700 hover:text-[#31747d] rounded-full shadow-xs transition-colors cursor-pointer flex items-center justify-center shrink-0"
    >
      <Download size={14} />
    </button>
  );
};

export default GuestExportDropdown;
