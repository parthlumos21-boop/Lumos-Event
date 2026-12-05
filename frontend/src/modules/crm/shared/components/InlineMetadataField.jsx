import React, { useEffect, useState } from 'react';
import { Loader2, Pencil } from 'lucide-react';
import SearchableDropdown from './SearchableDropdown';

function toDateInputValue(val) {
  if (!val) return '';
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val.trim())) return val.trim();
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export const InlineMetadataField = ({
  label,
  displayValue,
  rawValue,
  fieldKey,
  inputType = 'text',
  options = [],
  onSave,
  disabled = false,
  labelClassName = 'text-[11px] font-bold uppercase tracking-wider text-[#8491A5] block truncate',
  valueClassName = 'text-[13px] font-semibold text-[#172033]'
}) => {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (!editing) {
      setDraft(
        inputType === 'date'
          ? toDateInputValue(rawValue)
          : rawValue === null || rawValue === undefined
            ? ''
            : String(rawValue)
      );
    }
  }, [rawValue, inputType, editing]);

  const startEdit = () => {
    if (disabled || saving || !onSave) return;
    setDraft(
      inputType === 'date'
        ? toDateInputValue(rawValue)
        : rawValue === null || rawValue === undefined
          ? ''
          : String(rawValue)
    );
    setEditing(true);
  };

  const cancel = () => {
    setEditing(false);
  };

  const commit = async (nextVal) => {
    if (saving || !onSave) {
      setEditing(false);
      return;
    }
    const finalVal =
      inputType === 'number'
        ? Number(nextVal || 0)
        : typeof nextVal === 'string'
          ? nextVal.trim()
          : nextVal;

    setSaving(true);
    try {
      await onSave(fieldKey, finalVal);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commit(draft);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancel();
    }
  };

  const normalizedOptions = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );

  return (
    <div className="min-w-0">
      <span className={labelClassName}>{label}</span>

      {editing ? (
        <div className="mt-0.5 flex items-center gap-1">
          {inputType === 'select' ? (
            <SearchableDropdown
              autoOpen
              value={draft}
              disabled={saving}
              options={normalizedOptions}
              searchPlaceholder={`Search ${label}...`}
              onChange={(val) => {
                setDraft(val);
                commit(val);
              }}
              onClose={cancel}
              buttonClassName="w-full h-7 px-2 border border-[#31747d] rounded-md bg-white text-xs font-semibold text-gray-900 focus:outline-none flex items-center justify-between gap-1 cursor-pointer"
            />
          ) : (
            <input
              autoFocus
              type={inputType}
              value={draft}
              disabled={saving}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={cancel}
              aria-label={label}
              className="w-full h-7 px-2 border border-[#31747d] rounded-md bg-white text-xs font-semibold text-gray-900 accent-[#31747d] focus:outline-none focus:ring-1 focus:ring-[#31747d]"
            />
          )}
          {saving && <Loader2 size={12} className="animate-spin text-[#31747d] shrink-0" />}
        </div>
      ) : (
        <button
          type="button"
          onClick={startEdit}
          disabled={disabled || !onSave}
          title={onSave ? `Click to edit ${label} (Enter to save)` : undefined}
          className={`group mt-0.5 inline-flex items-center gap-1.5 max-w-full text-left ${
            onSave ? 'cursor-pointer' : 'cursor-default'
          }`}
        >
          <span className={`${valueClassName} truncate`}>{displayValue || '-'}</span>
          {onSave && (
            <Pencil
              size={11}
              className="text-[#31747d] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
            />
          )}
        </button>
      )}
    </div>
  );
};

export default InlineMetadataField;
