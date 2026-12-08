import React, { useEffect, useMemo, useState } from 'react';
import BaseModal from '../../modals/BaseModal';
import { ALLOWED_NAV_MODULES, NAV_ICON_MAP, NAV_ICON_OPTIONS } from './navigationCatalog';

export const CreateNavigationTabModal = ({
  isOpen,
  onClose,
  initialTab = null,
  onSave
}) => {
  const isEditing = Boolean(initialTab?.id);
  const [tabName, setTabName] = useState('');
  const [icon, setIcon] = useState('LayoutDashboard');
  const [moduleKey, setModuleKey] = useState(ALLOWED_NAV_MODULES[0].moduleKey);
  const [pageKey, setPageKey] = useState(ALLOWED_NAV_MODULES[0].pages[0].pageKey);
  const [roles, setRoles] = useState(['admin']);
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialTab) {
      setTabName(initialTab.tabName || '');
      setIcon(initialTab.icon || 'LayoutDashboard');
      setModuleKey(initialTab.moduleKey || ALLOWED_NAV_MODULES[0].moduleKey);
      setPageKey(initialTab.pageKey || ALLOWED_NAV_MODULES[0].pages[0].pageKey);
      setRoles(Array.isArray(initialTab.roles) && initialTab.roles.length > 0 ? initialTab.roles : ['admin']);
      setIsActive(initialTab.isActive !== false);
    } else {
      setTabName('');
      setIcon('LayoutDashboard');
      setModuleKey(ALLOWED_NAV_MODULES[0].moduleKey);
      setPageKey(ALLOWED_NAV_MODULES[0].pages[0].pageKey);
      setRoles(['admin', 'employee']);
      setIsActive(true);
    }
    setError('');
  }, [isOpen, initialTab]);

  const currentModule = useMemo(
    () => ALLOWED_NAV_MODULES.find((m) => m.moduleKey === moduleKey) || ALLOWED_NAV_MODULES[0],
    [moduleKey]
  );

  const currentPage = useMemo(
    () => currentModule.pages.find((p) => p.pageKey === pageKey) || currentModule.pages[0],
    [currentModule, pageKey]
  );

  const handleModuleChange = (nextModuleKey) => {
    setModuleKey(nextModuleKey);
    const mod = ALLOWED_NAV_MODULES.find((m) => m.moduleKey === nextModuleKey);
    if (mod?.pages?.[0]) {
      setPageKey(mod.pages[0].pageKey);
    }
  };

  const toggleRole = (role) => {
    setRoles((prev) =>
      prev.includes(role) ? (prev.length > 1 ? prev.filter((r) => r !== role) : prev) : [...prev, role]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!tabName.trim()) {
      setError('Tab name is required.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onSave?.({
        tabName: tabName.trim(),
        icon,
        moduleKey: currentModule.moduleKey,
        pageKey: currentPage.pageKey,
        routePath: currentPage.routePath,
        isActive,
        roles
      });
      onClose?.();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save navigation tab.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Navigation Tab' : 'Create Navigation Tab'}
      maxWidth="max-w-[500px]"
    >
      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        {error && (
          <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1">
            Tab Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={tabName}
            onChange={(e) => setTabName(e.target.value)}
            placeholder="e.g. Operations Team, My CRM..."
            className="w-full h-9 px-3 border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:border-[#31747d]"
          />
        </div>

        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1">Icon</label>
          <div className="grid grid-cols-5 gap-1.5">
            {NAV_ICON_OPTIONS.map((iconName) => {
              const IconComp = NAV_ICON_MAP[iconName];
              const selected = icon === iconName;
              return (
                <button
                  key={iconName}
                  type="button"
                  onClick={() => setIcon(iconName)}
                  title={iconName}
                  className={`h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#31747d] bg-[#E9F0F0] text-[#31747d]'
                      : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  <IconComp size={16} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[12px] font-medium text-gray-700 mb-1">Module</label>
            <select
              value={moduleKey}
              onChange={(e) => handleModuleChange(e.target.value)}
              className="w-full h-9 px-2.5 border border-gray-200 rounded-lg text-[13px] bg-white focus:outline-none focus:border-[#31747d]"
            >
              {ALLOWED_NAV_MODULES.map((m) => (
                <option key={m.moduleKey} value={m.moduleKey}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-gray-700 mb-1">Page / Route</label>
            <select
              value={currentPage.pageKey}
              onChange={(e) => setPageKey(e.target.value)}
              className="w-full h-9 px-2.5 border border-gray-200 rounded-lg text-[13px] bg-white focus:outline-none focus:border-[#31747d]"
            >
              {currentModule.pages.map((p) => (
                <option key={p.pageKey} value={p.pageKey}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

          <div>
            <label className="block text-[12px] font-medium text-gray-700 mb-1">
              Assign Roles
            </label>
            <div className="flex items-center gap-3 h-9">
              {['admin', 'employee'].map((role) => (
                <label key={role} className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={roles.includes(role)}
                    onChange={() => toggleRole(role)}
                    className="rounded border-gray-300 text-[#31747d] focus:ring-[#31747d]"
                  />
                  <span className="text-[13px] capitalize text-gray-700">{role}</span>
                </label>
              ))}
            </div>
          </div>

        <div className="flex items-center justify-between pt-1">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-gray-300 text-[#31747d] focus:ring-[#31747d]"
            />
            <span className="text-[13px] font-medium text-gray-700">Active</span>
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 h-9 rounded-lg border border-gray-200 text-[13px] font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 h-9 rounded-lg bg-[#31747d] text-[13px] font-semibold text-white hover:bg-[#275e65] disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Tab'}
          </button>
        </div>
      </form>
    </BaseModal>
  );
};

export default CreateNavigationTabModal;
