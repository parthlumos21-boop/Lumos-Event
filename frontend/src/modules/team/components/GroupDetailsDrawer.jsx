import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Edit2, Plus, Power, Trash2 } from 'lucide-react';
import { userGroupApi } from '../services/teamApi';

function getInitials(name) {
  if (!name) return '?';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export const GroupDetailsDrawer = ({
  isOpen,
  onClose,
  group,
  onEdit,
  onToggleStatus,
  onMembersChanged
}) => {
  const [members, setMembers] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'active' | 'invited'
  const [loading, setLoading] = useState(false);

  const loadMembers = () => {
    if (!group?.id) return;
    setLoading(true);
    userGroupApi
      .getMembers(group.id)
      .then(setMembers)
      .catch(() => setMembers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isOpen && group?.id) {
      setActiveTab('all');
      loadMembers();
    }
  }, [isOpen, group?.id]);

  const handleRemoveMember = async (userId) => {
    if (!group?.id) return;
    await userGroupApi.removeMember(group.id, userId);
    loadMembers();
    onMembersChanged?.();
  };

  const filteredMembers = useMemo(() => {
    if (activeTab === 'active') {
      return members.filter((m) => (m.status || 'Active').toLowerCase() === 'active');
    }
    if (activeTab === 'invited') {
      return members.filter((m) => (m.status || '').toLowerCase() === 'invited');
    }
    return members;
  }, [members, activeTab]);

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onClose}
        className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#31747d] hover:underline cursor-pointer"
      >
        <ArrowLeft size={14} />
        <span>Back to Groups</span>
      </button>

      {group && (
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-5 items-start text-xs">
          {/* Left Sticky Sidebar */}
          <aside className="lg:sticky lg:top-2 h-max p-4 rounded-2xl border border-gray-200/90 bg-white shadow-2xs space-y-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Group
              </p>
              <h2 className="text-[14px] font-bold text-gray-900 mt-0.5">{group.groupName}</h2>
              <p className="text-[11px] text-gray-500">
                {group.companyName} – {group.designation}
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-gray-100">
              <div className="flex items-center justify-between gap-2">
                <span className="text-gray-500">Role</span>
                <span className="font-semibold text-gray-900 capitalize">{group.role}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-gray-500">Location</span>
                <span className="font-medium text-gray-900 text-right">
                  {[group.city, group.state].filter(Boolean).join(', ') || '-'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-gray-500">Status</span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                    group.status === 'Active'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      group.status === 'Active' ? 'bg-emerald-500' : 'bg-gray-400'
                    }`}
                  />
                  {group.status}
                </span>
              </div>
              {group.description && (
                <div className="flex items-start justify-between gap-3 pt-1">
                  <span className="text-gray-500 shrink-0">Notes</span>
                  <span className="text-gray-700 text-right leading-relaxed">
                    {group.description}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-2.5 border-t border-gray-100 flex items-center gap-3 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  onClose?.();
                  onEdit?.(group);
                }}
                className="inline-flex items-center gap-1 font-semibold text-[#31747d] hover:underline cursor-pointer"
              >
                <Edit2 size={12} />
                <span>Edit Group</span>
              </button>
              <span className="text-gray-200">|</span>
              <button
                type="button"
                onClick={() => onToggleStatus?.(group)}
                className="inline-flex items-center gap-1 font-medium text-gray-500 hover:text-gray-800 hover:underline cursor-pointer"
              >
                <Power size={12} />
                <span>{group.status === 'Active' ? 'Deactivate' : 'Activate'}</span>
              </button>
            </div>
          </aside>

          {/* Right Main Panel */}
          <div className="bg-white border border-gray-200/90 rounded-2xl shadow-2xs p-4 space-y-3 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[14px] font-bold text-gray-900">
                Members ({members.length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  onClose?.();
                  onEdit?.(group);
                }}
                className="h-8 px-3 rounded-lg bg-[#31747d] text-white hover:bg-[#275e65] text-[12px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Plus size={13} />
                <span>Add Member</span>
              </button>
            </div>

            {/* Underline Filter Tabs */}
            <div className="flex items-center gap-5 border-b border-gray-200 text-[12px]">
              {[
                { key: 'all', label: `All (${members.length})` },
                { key: 'active', label: 'Active' },
                { key: 'invited', label: 'Invited' }
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  className={`pb-2 -mb-px border-b-2 transition-colors cursor-pointer ${
                    activeTab === t.key
                      ? 'border-[#31747d] text-[#31747d] font-semibold'
                      : 'border-transparent text-gray-500 hover:text-gray-800'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {loading ? (
              <p className="text-gray-400 py-6 text-center">Loading members...</p>
            ) : filteredMembers.length === 0 ? (
              <div className="p-6 rounded-xl border border-gray-100 text-center text-gray-400">
                No members match this filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredMembers.map((m) => (
                  <article
                    key={m.userId}
                    className="p-3.5 rounded-xl border border-gray-200/80 bg-white shadow-2xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="w-10 h-10 rounded-full bg-[#31747d] text-white flex items-center justify-center text-[12px] font-bold shrink-0">
                        {getInitials(m.name)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(m.userId)}
                        title="Remove member"
                        className="p-1 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-gray-900 truncate">{m.name}</p>
                      <p className="text-[11px] text-gray-500 break-all">{m.email}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#E9F0F0] text-[#31747d] capitalize">
                        {m.role || 'employee'}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {m.status || 'Active'}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupDetailsDrawer;
