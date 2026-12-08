import React, { useCallback, useEffect, useState } from 'react';
import { Edit2, LayoutGrid, List, Plus, Power, Search, Users, X } from 'lucide-react';
import { userGroupApi } from '../services/teamApi';
import GroupFormModal from '../components/GroupFormModal';
import GroupCard from '../components/GroupCard';
import GroupDetailsDrawer from '../components/GroupDetailsDrawer';
import SearchableDropdown from '../../crm/shared/components/SearchableDropdown';

const ROLE_FILTER_OPTIONS = [
  { value: '', label: 'All Roles' },
  { value: 'admin', label: 'Admin' },
  { value: 'employee', label: 'Employee' }
];
const MEMBER_FILTER_OPTIONS = [
  { value: '', label: 'All Members' },
  { value: '1-5', label: '1–5 Members' },
  { value: '6-10', label: '6–10 Members' },
  { value: '10+', label: '10+ Members' }
];
const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' }
];

const VIEW_STORAGE_KEY = 'lumos_user_groups_view';

export const ManageUserGroupsPage = () => {
  const [groups, setGroups] = useState([]);
  const [total, setTotal] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [memberFilter, setMemberFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewMode, setViewMode] = useState(
    () => localStorage.getItem(VIEW_STORAGE_KEY) || 'cards'
  );
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [viewingGroup, setViewingGroup] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleViewChange = (mode) => {
    setViewMode(mode);
    localStorage.setItem(VIEW_STORAGE_KEY, mode);
  };

  const loadGroups = useCallback(() => {
    setLoading(true);
    userGroupApi
      .list({
        search: debouncedSearch || undefined,
        role: roleFilter || undefined,
        memberRange: memberFilter || undefined,
        status: statusFilter || undefined,
        page: 1,
        pageSize: 30
      })
      .then((res) => {
        setGroups(res.items || []);
        setTotal(res.total || 0);
      })
      .catch(() => {
        setGroups([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [debouncedSearch, roleFilter, memberFilter, statusFilter]);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  const handleToggleStatus = async (group) => {
    const next = group.status === 'Active' ? 'Inactive' : 'Active';
    await userGroupApi.updateStatus(group.id, next);
    loadGroups();
  };

  if (viewingGroup) {
    return (
      <>
        <GroupDetailsDrawer
          isOpen
          onClose={() => setViewingGroup(null)}
          group={viewingGroup}
          onEdit={(grp) => {
            setEditingGroup(grp);
            setModalOpen(true);
          }}
          onToggleStatus={handleToggleStatus}
          onMembersChanged={loadGroups}
        />
        <GroupFormModal
          isOpen={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setEditingGroup(null);
          }}
          initialGroup={editingGroup}
          onSaved={loadGroups}
        />
      </>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#E9F0F0] text-[#31747d] flex items-center justify-center shrink-0">
            <Users size={16} />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[16px] font-bold text-gray-900">Groups</h1>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E9F0F0] text-[#31747d]">
                {total}
              </span>
            </div>
            <p className="text-[12px] text-gray-500">
              Manage user groups, roles, and team memberships
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {searchOpen ? (
            <div className="relative w-52 sm:w-64">
              <Search size={14} className="absolute left-3 top-2.5 text-gray-400" />
              <input
                type="text"
                autoFocus
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search groups..."
                className="w-full h-9 pl-8 pr-7 bg-white border border-gray-200 rounded-full text-[12px] focus:outline-none focus:border-[#31747d]"
              />
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setSearchOpen(false);
                }}
                className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X size={13} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              title="Search groups"
              className="w-9 h-9 rounded-full bg-white border border-gray-200 text-gray-500 hover:text-[#31747d] hover:border-[#31747d]/40 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Search size={15} />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setEditingGroup(null);
              setModalOpen(true);
            }}
            className="h-9 px-3.5 rounded-lg bg-[#31747d] text-white text-[13px] font-semibold hover:bg-[#275e65] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus size={15} />
            <span>Create Group</span>
          </button>
        </div>
      </div>

      {/* Filters immediately left of Cards / List Switch */}
      <div className="bg-white border border-gray-200/90 rounded-2xl shadow-xs p-3 flex flex-wrap items-center justify-end gap-2">
        <div className="w-36">
          <SearchableDropdown
            value={roleFilter}
            options={ROLE_FILTER_OPTIONS}
            placeholder="All Roles"
            searchPlaceholder="Search role..."
            onChange={(val) => setRoleFilter(val)}
          />
        </div>

        <div className="w-40">
          <SearchableDropdown
            value={memberFilter}
            options={MEMBER_FILTER_OPTIONS}
            placeholder="All Members"
            searchPlaceholder="Search members..."
            onChange={(val) => setMemberFilter(val)}
          />
        </div>

        <div className="w-36">
          <SearchableDropdown
            value={statusFilter}
            options={STATUS_FILTER_OPTIONS}
            placeholder="All Status"
            searchPlaceholder="Search status..."
            onChange={(val) => setStatusFilter(val)}
          />
        </div>

        {/* Cards / List Toggle */}
        <div className="inline-flex rounded-lg border border-gray-200 p-0.5 bg-gray-50">
          <button
            type="button"
            onClick={() => handleViewChange('cards')}
            className={`px-2.5 py-1 rounded-md text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer ${
              viewMode === 'cards' ? 'bg-white text-[#31747d] shadow-2xs' : 'text-gray-500'
            }`}
          >
            <LayoutGrid size={13} />
            <span>Cards</span>
          </button>
          <button
            type="button"
            onClick={() => handleViewChange('list')}
            className={`px-2.5 py-1 rounded-md text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer ${
              viewMode === 'list' ? 'bg-white text-[#31747d] shadow-2xs' : 'text-gray-500'
            }`}
          >
            <List size={13} />
            <span>List</span>
          </button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="bg-white border border-gray-200/90 rounded-2xl p-8 text-center text-xs text-gray-400">
          Loading user groups...
        </div>
      ) : groups.length === 0 ? (
        <div className="bg-white border border-gray-200/90 rounded-2xl p-8 text-center text-xs text-gray-400">
          No user groups found.
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {groups.map((g) => (
            <GroupCard
              key={g.id}
              group={g}
              onView={(grp) => setViewingGroup(grp)}
              onEdit={(grp) => {
                setEditingGroup(grp);
                setModalOpen(true);
              }}
              onToggleStatus={handleToggleStatus}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-gray-200/90 rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/70 text-gray-500">
                  <th className="py-2.5 px-4 font-semibold">Group Name</th>
                  <th className="py-2.5 px-3 font-semibold">Company</th>
                  <th className="py-2.5 px-3 font-semibold">Role</th>
                  <th className="py-2.5 px-3 font-semibold">Designation</th>
                  <th className="py-2.5 px-3 font-semibold">Members</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {groups.map((g) => (
                  <tr
                    key={g.id}
                    onClick={() => setViewingGroup(g)}
                    className="hover:bg-gray-50/60 cursor-pointer"
                  >
                    <td className="py-2.5 px-4 font-semibold text-gray-900">{g.groupName}</td>
                    <td className="py-2.5 px-3 text-gray-600">{g.companyName}</td>
                    <td className="py-2.5 px-3 text-gray-600 capitalize">{g.role}</td>
                    <td className="py-2.5 px-3 text-gray-600">{g.designation}</td>
                    <td className="py-2.5 px-3 font-medium text-gray-800">{g.memberCount}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          g.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {g.status}
                      </span>
                    </td>
                    <td
                      className="py-2.5 px-4 text-right space-x-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGroup(g);
                          setModalOpen(true);
                        }}
                        title="Edit group"
                        className="p-1.5 rounded-lg text-gray-500 hover:text-[#31747d] hover:bg-gray-100 cursor-pointer"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(g)}
                        title={g.status === 'Active' ? 'Deactivate' : 'Activate'}
                        className="p-1.5 rounded-lg text-gray-500 hover:text-[#31747d] hover:bg-gray-100 cursor-pointer"
                      >
                        <Power size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <GroupFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingGroup(null);
        }}
        initialGroup={editingGroup}
        onSaved={loadGroups}
      />
    </div>
  );
};

export default ManageUserGroupsPage;
