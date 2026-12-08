import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, MoreVertical, Plus, Users } from 'lucide-react';
import { teamViewApi, userGroupApi } from '../services/teamApi';
import GroupFormModal from './GroupFormModal';
import GroupDetailsDrawer from './GroupDetailsDrawer';

function getInitials(name) {
  if (!name) return '?';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

const MemberCard = ({ member }) => {
  return (
    <div className="p-3 rounded-xl border border-gray-100 bg-[#F8FAFC] space-y-2">
      <div className="flex items-center gap-2.5">
        <span className="w-8 h-8 rounded-full bg-[#31747d] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
          {getInitials(member.name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-gray-900 truncate">{member.name}</p>
          <p className="text-[11px] text-gray-500 truncate">
            {member.designation || member.email}
          </p>
        </div>
      </div>

      {member.lastActiveAt && (
        <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-medium">
          <CheckCircle2 size={12} className="shrink-0" />
          <span>
            Checked in{' '}
            {new Date(member.lastActiveAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
        </div>
      )}
    </div>
  );
};

const GroupCard = ({ group, isAdmin, onAddMember, onViewGroup, onEditGroup, onToggleStatus }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const countLabel = isAdmin ? `${group.memberCount} Members` : '1 Member (you)';

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  return (
    <div className="bg-white border border-gray-200/90 rounded-2xl shadow-xs flex flex-col">
      {/* Group Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-lg bg-[#E9F0F0] text-[#31747d] flex items-center justify-center shrink-0">
            <Users size={16} />
          </span>
          <div className="min-w-0">
            <h2 className="text-[14px] font-semibold text-gray-900 truncate">{group.groupName}</h2>
            <p className="text-[11px] text-gray-500">{countLabel}</p>
          </div>
        </div>

        {/* Admin-only controls: omitted from DOM completely for employee */}
        {isAdmin && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onAddMember?.(group)}
              className="px-2.5 h-7 rounded-lg bg-[#E9F0F0] text-[#31747d] hover:bg-[#31747d] hover:text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Plus size={12} />
              <span>Add Member</span>
            </button>
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Group options"
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <MoreVertical size={14} />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-1 w-36 bg-white border border-gray-200 rounded-xl shadow-lg py-1 z-20 text-[12px]">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onViewGroup?.(group);
                    }}
                    className="w-full px-3 py-1.5 text-left text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    View Group
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onEditGroup?.(group);
                    }}
                    className="w-full px-3 py-1.5 text-left text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    Edit Group
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onToggleStatus?.(group);
                    }}
                    className="w-full px-3 py-1.5 text-left text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    {group.status === 'Active' ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Group Members */}
      <div className="p-3.5 space-y-2 flex-1">
        {(group.members || []).length === 0 ? (
          <p className="text-xs text-gray-400 py-4 text-center">No members in this group.</p>
        ) : (
          group.members.map((m) => <MemberCard key={m.userId} member={m} />)
        )}
      </div>
    </div>
  );
};

export const TeamViewLayout = ({ isAdmin = false }) => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingGroup, setEditingGroup] = useState(null);
  const [viewingGroup, setViewingGroup] = useState(null);

  const loadBoard = useCallback(() => {
    setLoading(true);
    teamViewApi
      .getBoard()
      .then(setGroups)
      .catch(() => setGroups([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  const handleOpenEditGroup = async (group) => {
    try {
      const fullGroup = await userGroupApi.getById(group.id);
      setEditingGroup(fullGroup || group);
    } catch {
      setEditingGroup(group);
    }
  };

  const handleOpenViewGroup = async (group) => {
    try {
      const fullGroup = await userGroupApi.getById(group.id);
      setViewingGroup(fullGroup || group);
    } catch {
      setViewingGroup(group);
    }
  };

  const handleToggleStatus = async (group) => {
    const next = group.status === 'Active' ? 'Inactive' : 'Active';
    await userGroupApi.updateStatus(group.id, next);
    loadBoard();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-[16px] font-bold text-gray-900">
            {isAdmin ? 'Team Board' : 'My Workspace'}
          </h1>
          <p className="text-[12px] text-gray-500">
            {isAdmin ? 'Manage and monitor all team groups' : 'Your assigned groups'}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-gray-200/90 rounded-2xl p-8 text-center text-xs text-gray-400">
          Loading team board...
        </div>
      ) : groups.length === 0 ? (
        <div className="bg-white border border-gray-200/90 rounded-2xl p-8 text-center text-xs text-gray-400">
          No groups available.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {groups.map((g) => (
            <GroupCard
              key={g.id}
              group={g}
              isAdmin={isAdmin}
              onAddMember={handleOpenEditGroup}
              onViewGroup={handleOpenViewGroup}
              onEditGroup={handleOpenEditGroup}
              onToggleStatus={handleToggleStatus}
            />
          ))}
        </div>
      )}

      {isAdmin && (
        <>
          <GroupFormModal
            isOpen={Boolean(editingGroup)}
            onClose={() => setEditingGroup(null)}
            initialGroup={editingGroup}
            onSaved={loadBoard}
          />
          <GroupDetailsDrawer
            isOpen={Boolean(viewingGroup)}
            onClose={() => setViewingGroup(null)}
            group={viewingGroup}
            onEdit={handleOpenEditGroup}
            onToggleStatus={handleToggleStatus}
            onMembersChanged={loadBoard}
          />
        </>
      )}
    </div>
  );
};

export default TeamViewLayout;
