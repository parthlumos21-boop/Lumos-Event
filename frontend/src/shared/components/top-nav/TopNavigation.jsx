import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import clsx from 'clsx';
import { NAV_ICON_MAP } from './navigationCatalog';
import useNavigationViews from './useNavigationViews';
import CreateNavigationTabModal from './CreateNavigationTabModal';

export const TopNavigation = ({ isAdmin = false }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { tabs, createTab, updateTab, deleteTab } = useNavigationViews(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTab, setEditingTab] = useState(null);

  if (tabs.length === 0 && !isAdmin) return null;

  return (
    <div className="w-full bg-white border-b border-[#E2E6E7] px-3 sm:px-5">
      <div className="flex items-center justify-between gap-2 h-[40px]">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar min-w-0">
        {tabs.map((tab) => {
          const IconComp = NAV_ICON_MAP[tab.icon] || NAV_ICON_MAP.LayoutDashboard;
          const isActive = location.pathname === tab.routePath;

          return (
            <div key={tab.id} className="group relative flex items-center shrink-0">
              <button
                type="button"
                onClick={() => navigate(tab.routePath)}
                className={clsx(
                  'h-[30px] px-3 rounded-[6px] flex items-center gap-1.5 text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap',
                  isActive
                    ? 'bg-[#31747d] text-white font-semibold'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-[#31747d]'
                )}
              >
                <IconComp size={14} className="shrink-0" />
                <span>{tab.tabName}</span>
              </button>

              {isAdmin && !tab.isDefault && (
                <div className="hidden group-hover:flex items-center gap-0.5 ml-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTab(tab);
                      setModalOpen(true);
                    }}
                    title="Edit tab"
                    className="p-1 text-gray-400 hover:text-[#31747d] rounded cursor-pointer"
                  >
                    <Pencil size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTab(tab.id)}
                    title="Delete tab"
                    className="p-1 text-gray-400 hover:text-red-600 rounded cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              )}
            </div>
          );
        })}

          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setEditingTab(null);
                setModalOpen(true);
              }}
              title="Create Navigation Tab"
              className="h-[28px] w-[28px] rounded-[6px] border border-dashed border-gray-300 text-gray-500 hover:border-[#31747d] hover:text-[#31747d] hover:bg-[#E9F0F0]/50 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <Plus size={15} />
            </button>
          )}
        </div>
      </div>

      {isAdmin && (
        <CreateNavigationTabModal
          isOpen={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setEditingTab(null);
          }}
          initialTab={editingTab}
          onSave={async (payload) => {
            if (editingTab?.id) {
              await updateTab(editingTab.id, payload);
            } else {
              await createTab(payload);
            }
          }}
        />
      )}
    </div>
  );
};

export default TopNavigation;
