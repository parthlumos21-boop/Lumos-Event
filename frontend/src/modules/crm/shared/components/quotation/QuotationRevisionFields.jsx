import React from 'react';
import { Lock } from 'lucide-react';
import FormField from './FormField';

const parseRevNo = (code) => {
  const m = /^R(\d+)$/i.exec(String(code || '').trim());
  return m ? Number(m[1]) : 0;
};

export const QuotationRevisionFields = ({
  revisionContext,
  revisionAmounts = {},
  onRevisionAmountChange,
  disabled = false,
  loading = false
}) => {
  const savedAmounts = revisionContext?.savedRevisionAmounts || {};
  const locks = revisionContext?.revisionLocks || {};
  const nextCode = revisionContext?.nextRevisionCode || null;
  const nextAllowed = revisionContext ? Boolean(revisionContext.nextRevisionAllowed) : true;

  // Build ordered list of visible revisions from DB (saved) + next eligible revision (if allowed)
  const codesSet = new Set(Object.keys(savedAmounts));
  if (codesSet.size === 0) {
    codesSet.add('R0');
  } else if (nextAllowed && nextCode) {
    codesSet.add(nextCode);
  }

  const orderedCodes = Array.from(codesSet).sort((a, b) => parseRevNo(a) - parseRevNo(b));

  return (
    <div className="space-y-2.5">
      {orderedCodes.map((code) => {
        const isSavedInDb = Object.prototype.hasOwnProperty.call(savedAmounts, code);
        const isLocked = disabled || loading || isSavedInDb || Boolean(locks[code]);
        const value = isSavedInDb
          ? String(savedAmounts[code])
          : revisionAmounts[code] ?? '';

        return (
          <div key={code} className="relative">
            <FormField
              label={
                <span className="inline-flex items-center gap-1">
                  <span>{code === 'R0' ? 'R0 Amount' : `${code} Amount`}</span>
                  {isSavedInDb && <Lock size={10} className="text-[#70798B]" title="Saved & Locked" />}
                </span>
              }
              type="number"
              min={0}
              value={value}
              onChange={(val) => !isLocked && onRevisionAmountChange?.(code, val)}
              placeholder={isLocked ? '-' : `Enter ${code} amount`}
              readOnly={isLocked}
            />
          </div>
        );
      })}
    </div>
  );
};

export default QuotationRevisionFields;
