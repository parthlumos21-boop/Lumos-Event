import React, { useEffect, useRef, useState } from 'react';
import { Pencil, Loader2 } from 'lucide-react';

export const DetailField = ({
  label,
  value,
  rawValue,
  fieldKey,
  inputType = 'text',
  options = [],
  onSave,
  className = '',
  mono = false
}) => {
  const isEditable = Boolean(fieldKey && onSave);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [fieldError, setFieldError] = useState('');
  const inputRef = useRef(null);

  const displayValue =
    value !== undefined && value !== null && String(value).trim() !== ''
      ? String(value)
      : 'Not Available';
  const isUnavailable = displayValue === 'Not Available';

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editing]);

  const startEdit = () => {
    if (!isEditable || saving) return;
    const initial = rawValue !== undefined ? rawValue : value;
    if (inputType === 'date' && initial) {
      const parsed = new Date(initial);
      setDraft(Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString().slice(0, 10));
    } else {
      setDraft(initial !== undefined && initial !== null ? String(initial) : '');
    }
    setFieldError('');
    setEditing(true);
  };

  const commitSave = async () => {
    if (!isEditable || saving) return;
    setSaving(true);
    setFieldError('');
    try {
      const nextVal = inputType === 'number' && draft !== '' ? Number(draft) : draft;
      await onSave(fieldKey, nextVal);
      setEditing(false);
    } catch (err) {
      setFieldError(err?.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setEditing(false);
      setFieldError('');
    }
  };

  return (
    <div className={`min-w-0 group ${className}`}>
      <span className="text-[10.5px] text-gray-400 font-semibold uppercase tracking-wider block">
        {label}
      </span>

      {editing ? (
        <div className="mt-1 space-y-1">
          {inputType === 'select' ? (
            <select
              ref={inputRef}
              value={draft}
              disabled={saving}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={() => setEditing(false)}
              className="w-full h-7 px-2 border border-[#31747d] rounded-md bg-white text-xs font-semibold text-gray-800 focus:outline-none"
            >
              <option value="">Select...</option>
              {options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          ) : (
            <div className="flex items-center gap-1.5">
              <input
                ref={inputRef}
                type={inputType}
                step={inputType === 'number' ? 'any' : undefined}
                value={draft}
                disabled={saving}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Press Enter to save"
                className="w-full h-7 px-2 border border-[#31747d] rounded-md bg-white text-xs font-semibold text-gray-800 focus:outline-none"
              />
              {saving && <Loader2 size={12} className="animate-spin text-[#31747d] shrink-0" />}
            </div>
          )}
          {fieldError && <span className="text-[10px] text-red-600 block">{fieldError}</span>}
        </div>
      ) : (
        <div
          onClick={isEditable ? startEdit : undefined}
          title={isEditable ? 'Click to edit, press Enter to save' : undefined}
          className={`mt-0.5 flex items-center justify-between gap-1.5 rounded px-1 -mx-1 py-0.5 transition-colors ${
            isEditable ? 'cursor-pointer hover:bg-gray-50' : ''
          }`}
        >
          <span
            className={`text-xs break-words min-w-0 ${
              isUnavailable ? 'text-gray-400 italic font-normal' : 'text-gray-800 font-semibold'
            } ${mono ? 'font-mono' : ''}`}
          >
            {displayValue}
          </span>
          {isEditable && (
            <Pencil
              size={11}
              className="text-[#31747d] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
            />
          )}
        </div>
      )}
    </div>
  );
};

export default DetailField;
