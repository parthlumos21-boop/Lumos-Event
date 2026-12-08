import React, { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import BaseModal from '../../../shared/modals/BaseModal';
import SearchableDropdown from '../../crm/shared/components/SearchableDropdown';
import { userGroupApi } from '../services/teamApi';

const COMPANIES = [
  { value: 1, label: 'Swati' },
  { value: 2, label: 'Lumos' }
];
const ROLES = [
  { value: 'employee', label: 'Employee' },
  { value: 'admin', label: 'Admin' }
];
const DESIGNATIONS = [
  { value: 'Manager', label: 'Manager' },
  { value: 'Staff', label: 'Staff' },
  { value: 'Sales Team', label: 'Sales Team' }
];
const INDIA_STATE_CITIES = {
  Gujarat: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Gandhinagar', 'Bhavnagar'],
  Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Thane', 'Aurangabad'],
  Delhi: ['New Delhi', 'North Delhi', 'South Delhi', 'Dwarka'],
  Karnataka: ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli'],
  Telangana: ['Hyderabad', 'Warangal', 'Nizamabad'],
  Rajasthan: ['Jaipur', 'Udaipur', 'Jodhpur', 'Kota'],
  'Uttar Pradesh': ['Noida', 'Lucknow', 'Kanpur', 'Ghaziabad', 'Agra'],
  'West Bengal': ['Kolkata', 'Howrah', 'Siliguri', 'Durgapur'],
  Haryana: ['Gurugram', 'Faridabad', 'Panipat', 'Ambala'],
  Punjab: ['Chandigarh', 'Ludhiana', 'Amritsar', 'Jalandhar'],
  'Madhya Pradesh': ['Indore', 'Bhopal', 'Jabalpur', 'Gwalior']
};
const STATE_OPTIONS = Object.keys(INDIA_STATE_CITIES).map((s) => ({ value: s, label: s }));

export const GroupFormModal = ({ isOpen, onClose, initialGroup = null, onSaved }) => {
  const isEditing = Boolean(initialGroup?.id);
  const [groupName, setGroupName] = useState('');
  const [companyId, setCompanyId] = useState(2);
  const [role, setRole] = useState('employee');
  const [designation, setDesignation] = useState('Sales Team');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [description, setDescription] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setUserSearch('');
    userGroupApi.getEligibleUsers().then(setUsers).catch(() => setUsers([]));

    if (initialGroup) {
      setGroupName(initialGroup.groupName || '');
      setCompanyId(initialGroup.companyId || 2);
      setRole(initialGroup.role || 'employee');
      setDesignation(initialGroup.designation || 'Sales Team');
      setState(initialGroup.state || '');
      setCity(initialGroup.city || '');
      setDescription(initialGroup.description || '');
      userGroupApi
        .getMembers(initialGroup.id)
        .then((members) => setSelectedUserIds(members.map((m) => m.userId)))
        .catch(() => setSelectedUserIds([]));
    } else {
      setGroupName('');
      setCompanyId(2);
      setRole('employee');
      setDesignation('Sales Team');
      setState('');
      setCity('');
      setDescription('');
      setSelectedUserIds([]);
    }
  }, [isOpen, initialGroup]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q)
    );
  }, [users, userSearch]);

  const toggleUser = (uid) => {
    setSelectedUserIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!groupName.trim()) {
      setError('Group Name is required.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const payload = {
        groupName: groupName.trim(),
        companyId: Number(companyId),
        role,
        designation,
        state: state.trim(),
        city: city.trim(),
        description: description.trim() || null,
        memberUserIds: selectedUserIds
      };

      if (isEditing) {
        await userGroupApi.update(initialGroup.id, payload);
        if (selectedUserIds.length > 0) {
          await userGroupApi.addMembers(initialGroup.id, selectedUserIds);
        }
      } else {
        await userGroupApi.create(payload);
      }
      onSaved?.();
      onClose?.();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save user group.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit User Group' : 'Create User Group'}
      maxWidth="max-w-[580px]"
    >
      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        {error && (
          <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1">
            Group Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="e.g. West Sales Team"
            className="w-full h-9 px-3 border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:border-[#31747d]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label className="block text-[12px] font-medium text-gray-700 mb-1">Company</label>
            <SearchableDropdown
              value={companyId}
              options={COMPANIES}
              placeholder="Select company..."
              searchPlaceholder="Search company..."
              onChange={(val) => setCompanyId(Number(val))}
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-gray-700 mb-1">Role</label>
            <SearchableDropdown
              value={role}
              options={ROLES}
              placeholder="Select role..."
              searchPlaceholder="Search role..."
              onChange={(val) => setRole(val)}
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-gray-700 mb-1">Designation</label>
            <SearchableDropdown
              value={designation}
              options={DESIGNATIONS}
              placeholder="Select designation..."
              searchPlaceholder="Search designation..."
              onChange={(val) => setDesignation(val)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[12px] font-medium text-gray-700 mb-1">State</label>
            <SearchableDropdown
              value={state}
              options={STATE_OPTIONS}
              placeholder="Select state..."
              searchPlaceholder="Search state..."
              onChange={(val) => {
                setState(val);
                setCity('');
              }}
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-gray-700 mb-1">City</label>
            <SearchableDropdown
              value={city}
              options={(INDIA_STATE_CITIES[state] || []).map((c) => ({ value: c, label: c }))}
              placeholder={state ? 'Select city...' : 'Select state first'}
              searchPlaceholder="Search city..."
              disabled={!state}
              onChange={(val) => setCity(val)}
            />
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1">Description</label>
          <textarea
            rows={2}
            maxLength={500}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional group description..."
            className="w-full p-2.5 border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:border-[#31747d]"
          />
        </div>

        {/* Group Members */}
        <div className="space-y-1.5">
          <label className="block text-[12px] font-medium text-gray-700">
            Group Members ({selectedUserIds.length})
          </label>

          {selectedUserIds.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {selectedUserIds.map((uid) => {
                const u = users.find((x) => (x.id || x._id) === uid);
                return (
                  <span
                    key={uid}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E9F0F0] text-[#31747d] text-[11px] font-medium"
                  >
                    {u?.name || uid}
                    <button
                      type="button"
                      onClick={() => toggleUser(uid)}
                      className="hover:text-red-600 cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  </span>
                );
              })}
            </div>
          )}

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="px-2.5 py-1.5 border-b border-gray-100 flex items-center gap-2">
              <Search size={13} className="text-gray-400" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search users by name or email..."
                className="w-full text-[12px] focus:outline-none"
              />
            </div>
            <div className="max-h-32 overflow-y-auto divide-y divide-gray-50">
              {filteredUsers.map((u) => {
                const uid = u.id || u._id;
                const checked = selectedUserIds.includes(uid);
                return (
                  <label
                    key={uid}
                    className="px-2.5 py-1.5 flex items-center justify-between gap-2 hover:bg-gray-50 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium text-gray-800 truncate">{u.name}</p>
                      <p className="text-[10px] text-gray-400 truncate">{u.email}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleUser(uid)}
                      className="rounded border-gray-300 text-[#31747d] focus:ring-[#31747d]"
                    />
                  </label>
                );
              })}
            </div>
          </div>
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
            {submitting ? 'Saving...' : 'Save Group'}
          </button>
        </div>
      </form>
    </BaseModal>
  );
};

export default GroupFormModal;
