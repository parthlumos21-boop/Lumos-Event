import React from 'react';
import { ArrowLeft, User, Phone, Mail, MapPin } from 'lucide-react';
import ActionDropdown from './ActionDropdown';
import { STAGE_META } from '../constants/crmOptions';
import { safeText, stripHash, formatDateTime } from '../utils/crmDisplayHelpers';

export const EntityOverviewHeader = ({
  backLabel = 'Back',
  onBack,
  rightTopSlot,
  actionItems = [],
  title,
  idValue,
  statusKey = 'new',
  temperature = 'Normal',
  contactPerson,
  phone,
  email,
  location,
  ownerLabel = 'Owner',
  ownerValue,
  categoryValue,
  sourceValue,
  showSource = false,
  updatedAt
}) => {
  const stageInfo = STAGE_META[statusKey] || {
    label: safeText(statusKey),
    badge: 'bg-gray-100 text-gray-700 border-gray-200'
  };

  return (
    <div className="space-y-4">
      {/* Top Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:border-[#31747d]/40 transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>{backLabel}</span>
        </button>

        <div className="flex items-center gap-2">
          {rightTopSlot}
          <ActionDropdown label="Actions" items={actionItems} />
        </div>
      </div>

      {/* Full-Width Overview Header Card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg sm:text-xl font-bold text-gray-900 tracking-tight break-words">
              {safeText(title)}
            </h1>
            <span className="px-2.5 py-0.5 rounded-lg bg-gray-100 text-gray-700 font-mono text-xs font-bold">
              {stripHash(idValue)}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${stageInfo.badge}`}
            >
              {stageInfo.label}
            </span>
            <span className="px-2.5 py-0.5 rounded-full border border-amber-200 bg-amber-50 text-amber-700 text-[11px] font-semibold">
              {safeText(temperature)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
            <span className="inline-flex items-center gap-1.5">
              <User size={12} className="text-[#31747d]" />
              <span>{safeText(contactPerson)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono">
              <Phone size={12} className="text-[#31747d]" />
              <span>{safeText(phone)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 break-all">
              <Mail size={12} className="text-[#31747d]" />
              <span>{safeText(email)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={12} className="text-[#31747d]" />
              <span>{safeText(location)}</span>
            </span>
          </div>
        </div>

        {/* Secondary Info */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-1.5 text-xs text-gray-500 lg:text-right shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-gray-100">
          <span>
            {ownerLabel}: <strong className="text-gray-800">{safeText(ownerValue)}</strong>
          </span>
          <span>
            Category: <strong className="text-gray-800">{safeText(categoryValue)}</strong>
          </span>
          {showSource && (
            <span>
              Source: <strong className="text-gray-800">{safeText(sourceValue)}</strong>
            </span>
          )}
          <span>
            Last Updated: <strong className="text-gray-800">{formatDateTime(updatedAt)}</strong>
          </span>
        </div>
      </div>
    </div>
  );
};

export default EntityOverviewHeader;
