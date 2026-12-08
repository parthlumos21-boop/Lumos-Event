import React, { useEffect, useRef, useState } from 'react';
import { Building2, MoreVertical, Users } from 'lucide-react';

function getInitials(name) {
  if (!name) return '?';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export const GroupCard = ({ group, onView, onEdit, onToggleStatus }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const previews = group.memberPreview || [];
  const remaining = Math.max(0, (group.memberCount || 0) - previews.length);

  return (
    <div
      onClick={() => onView?.(group)}
      className="relative bg-white border border-gray-200/90 border-l-4 border-l-[#31747d] rounded-2xl shadow-xs p-4 hover:border-[#31747d]/50 transition-all cursor-pointer flex flex-col justify-between gap-3"
    >
      {/* Top Row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-lg bg-[#E9F0F0] text-[#31747d] flex items-center justify-center shrink-0">
            {group.companyName === 'Swati' ? <Building2 size={16} /> : <Users size={16} />}
          </span>
          <div className="min-w-0">
            <h3 className="text-[14px] font-semibold text-gray-900 truncate">{group.groupName}</h3>
            <p className="text-[11px] text-gray-500 truncate">
              {group.companyName} · {group.designation}
            </p>
          </div>
        </div>

        <div ref={menuRef} className="relative" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Group actions"
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
          >
            <MoreVertical size={15} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1 w-40 bg-white border border-gray-200 rounded-xl shadow-lg py-1 z-20 text-[12px]">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onView?.(group);
                }}
                className="w-full px-3 py-1.5 text-left text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                View Group
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onEdit?.(group);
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

      {/* Middle: 2-line Description */}
      <p className="text-[12px] text-gray-600 line-clamp-2 min-h-[32px]">
        {group.description || 'No description provided.'}
      </p>

      {/* Bottom Row: Member Count + Avatar Previews */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-gray-600">
            Members: <span className="font-semibold text-gray-900">{group.memberCount}</span>
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
              group.status === 'Active'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-gray-100 text-gray-500'
            }`}
          >
            {group.status}
          </span>
        </div>

        <div className="flex items-center -space-x-1.5">
          {previews.slice(0, 4).map((m) => (
            <span
              key={m.id}
              title={m.name}
              className="w-6 h-6 rounded-full bg-[#31747d] text-white border-2 border-white flex items-center justify-center text-[9px] font-bold"
            >
              {getInitials(m.name)}
            </span>
          ))}
          {remaining > 0 && (
            <span className="w-6 h-6 rounded-full bg-[#E9F0F0] text-[#31747d] border-2 border-white flex items-center justify-center text-[9px] font-bold">
              +{remaining}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default GroupCard;
