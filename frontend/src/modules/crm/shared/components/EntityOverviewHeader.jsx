import React, { useEffect, useState } from 'react';
import { ArrowLeft, Loader2, Mail, MapPin, Pencil, Phone, User } from 'lucide-react';
import ActionDropdown from './ActionDropdown';
import SearchableDropdown from './SearchableDropdown';
import { STAGE_META, STATE_OPTIONS } from '../constants/crmOptions';
import { ACCOUNT_STATUS_OPTIONS } from '../../../accounts/constants/accountStatusOptions';
import { safeText, stripHash, formatDateTime } from '../utils/crmDisplayHelpers';

const InlineHeaderField = ({
  displayValue,
  rawValue,
  fieldKey,
  inputType = 'text',
  options = [],
  onSave,
  className = '',
  icon: Icon = null,
  iconClassName = 'text-[#32838C]',
  placeholder = 'Enter value...'
}) => {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (!editing) {
      setDraft(rawValue === null || rawValue === undefined ? '' : String(rawValue));
    }
  }, [rawValue, editing]);

  const commit = async (nextVal) => {
    if (saving || !onSave) {
      setEditing(false);
      return;
    }
    setSaving(true);
    try {
      await onSave(fieldKey, typeof nextVal === 'string' ? nextVal.trim() : nextVal);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  if (!onSave) {
    return (
      <span className={`inline-flex items-center gap-1 ${className}`}>
        {Icon && <Icon size={12} className={iconClassName} />}
        <span>{displayValue}</span>
      </span>
    );
  }

  if (editing) {
    return (
      <span className="inline-flex items-center gap-1 min-w-[140px]">
        {inputType === 'select' ? (
          <SearchableDropdown
            autoOpen
            value={draft}
            disabled={saving}
            options={options}
            searchPlaceholder="Search..."
            onChange={(val) => {
              setDraft(val);
              commit(val);
            }}
            onClose={() => setEditing(false)}
            buttonClassName="h-7 px-2 border border-[#31747d] rounded-md bg-white text-xs font-semibold text-gray-900 focus:outline-none flex items-center justify-between gap-1 cursor-pointer"
          />
        ) : (
          <input
            autoFocus
            type={inputType}
            value={draft}
            disabled={saving}
            placeholder={placeholder}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commit(draft);
              } else if (e.key === 'Escape') {
                e.preventDefault();
                setEditing(false);
              }
            }}
            onBlur={() => setEditing(false)}
            className="h-7 px-2 border border-[#31747d] rounded-md bg-white text-xs font-semibold text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#31747d] min-w-[130px]"
          />
        )}
        {saving && <Loader2 size={12} className="animate-spin text-[#31747d] shrink-0" />}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        setDraft(rawValue === null || rawValue === undefined ? '' : String(rawValue));
        setEditing(true);
      }}
      title="Click to edit (Enter to save)"
      className={`group inline-flex items-center gap-1 cursor-pointer ${className}`}
    >
      {Icon && <Icon size={12} className={iconClassName} />}
      <span>{displayValue}</span>
      <Pencil
        size={10}
        className="text-[#31747d] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
      />
    </button>
  );
};

export const EntityOverviewHeader = ({
  backLabel = 'Back',
  onBack,
  rightTopSlot,
  actionItems = [],
  title,
  rawTitle,
  idValue,
  statusKey = 'new',
  temperature = 'Normal',
  contactPerson,
  phone,
  email,
  location,
  rawState,
  ownerLabel = 'Owner',
  ownerValue,
  categoryValue,
  sourceValue,
  showSource = false,
  updatedAt,
  onInlineFieldSave,
  onInlineStatusChange
}) => {
  const stageInfo = STAGE_META[statusKey] || {
    label: safeText(statusKey),
    badge: 'bg-gray-100 text-gray-700 border-gray-200'
  };

  return (
    <div className="space-y-2.5">
      {/* Top Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="px-3 py-1.5 rounded-lg border border-[#E1E7EF] bg-white text-xs font-semibold text-[#172033] hover:bg-[#F7F8FA] hover:border-[#32838C]/40 transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft size={13} />
          <span>{backLabel}</span>
        </button>

        <div className="flex items-center gap-2">
          {rightTopSlot}
          <ActionDropdown label="Actions" items={actionItems} />
        </div>
      </div>

      {/* Compact Overview Header Card */}
      <div className="bg-white border border-[#E1E7EF] rounded-[10px] px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h1 className="text-lg sm:text-[20px] font-bold text-[#172033] tracking-tight leading-snug break-words">
              <InlineHeaderField
                displayValue={safeText(title)}
                rawValue={rawTitle ?? title ?? ''}
                fieldKey="accountName"
                onSave={onInlineFieldSave}
              />
            </h1>
            <span className="px-2 py-0.5 rounded-md bg-[#F7F8FA] border border-[#E1E7EF] text-[#172033] font-mono text-[11px] font-bold">
              <InlineHeaderField
                displayValue={stripHash(idValue)}
                rawValue={stripHash(idValue)}
                fieldKey="accountNumber"
                onSave={onInlineFieldSave}
              />
            </span>
            <span
              className={`px-2 py-0.5 rounded-full border text-[11px] font-semibold ${stageInfo.badge}`}
            >
              <InlineHeaderField
                displayValue={stageInfo.label}
                rawValue={statusKey}
                fieldKey="status"
                inputType="select"
                options={ACCOUNT_STATUS_OPTIONS}
                onSave={onInlineStatusChange ? (_, val) => onInlineStatusChange(val) : undefined}
              />
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-[#70798B]">
            <InlineHeaderField
              icon={User}
              displayValue={safeText(contactPerson)}
              rawValue={contactPerson || ''}
              fieldKey="contactPerson"
              onSave={onInlineFieldSave}
            />
            <InlineHeaderField
              icon={Phone}
              className="font-mono"
              displayValue={safeText(phone)}
              rawValue={phone || ''}
              fieldKey="contactMobile"
              onSave={onInlineFieldSave}
            />
            <InlineHeaderField
              icon={Mail}
              className="break-all"
              displayValue={safeText(email)}
              rawValue={email || ''}
              fieldKey="contactEmail"
              inputType="email"
              onSave={onInlineFieldSave}
            />
            <InlineHeaderField
              icon={MapPin}
              displayValue={safeText(location)}
              rawValue={rawState ?? location ?? ''}
              fieldKey="state"
              inputType="select"
              options={STATE_OPTIONS}
              onSave={onInlineFieldSave}
            />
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
