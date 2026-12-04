import React from 'react';
import { MessageSquare, PhoneCall, ThumbsUp } from 'lucide-react';

const TABS = [
  { key: 'feedback', label: 'Feedback', icon: ThumbsUp },
  { key: 'general', label: 'General', icon: MessageSquare },
  { key: 'call-log', label: 'Call Log', icon: PhoneCall }
];

export const RemarkCategoryTabs = ({ activeTab, onChange }) => (
  <div className="px-5 pt-3 pb-3 border-b border-gray-100 flex flex-wrap items-center gap-1.5">
    {TABS.map(({ key, label, icon: Icon }) => {
      const active = activeTab === key;
      return (
        <button
          key={key}
          type="button"
          onClick={() => onChange(key)}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            active
              ? 'bg-[#31747d] text-white shadow-xs'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Icon size={13} />
          <span>{label}</span>
        </button>
      );
    })}
  </div>
);

export default RemarkCategoryTabs;
