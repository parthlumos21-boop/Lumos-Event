import React from 'react';
import { Info } from 'lucide-react';
import DetailCard from '../../shared/components/DetailCard';
import DetailField from '../../shared/components/DetailField';

export const AdditionalInformation = ({ account, linkedDeals = [], onViewDeal, onSaveField }) => {
  if (!account) return null;
  const primary = account.contacts?.[0] || {};

  return (
    <DetailCard title="Additional Information" icon={Info}>
      <div className="account-additional-grid">
        <DetailField
          label="Project Location"
          value={account.projectLocation || [account.city, account.state].filter(Boolean).join(', ')}
        />
        <DetailField
          label="Consultant Name"
          value={account.consultantName}
          fieldKey="consultantName"
          onSave={onSaveField}
        />
        <DetailField
          label="PMC Name"
          value={account.pmcName}
          fieldKey="pmcName"
          onSave={onSaveField}
        />
        <DetailField
          label="GSTIN"
          value={account.gstin}
          fieldKey="gstin"
          onSave={onSaveField}
          mono
        />
        <DetailField
          label="Alternate Phone"
          value={account.alternatePhone || account.secondaryPhone || primary.secondaryPhone}
          rawValue={account.secondaryPhone || primary.secondaryPhone}
          fieldKey="secondaryPhone"
          onSave={onSaveField}
          mono
        />
        <DetailField
          label="Alternate Email"
          value={account.alternateEmail || account.contactEmail || primary.email}
          rawValue={account.contactEmail || primary.email}
          fieldKey="contactEmail"
          inputType="email"
          onSave={onSaveField}
        />
      </div>

      {linkedDeals.length > 0 && (
        <div className="mt-4 pt-3.5 border-t border-gray-100">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-gray-400 mb-2">
            Linked Deals ({linkedDeals.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {linkedDeals.map((d) => (
              <button
                key={d._id}
                type="button"
                onClick={() => onViewDeal?.(d._id)}
                className="px-3 py-1.5 rounded-xl border border-gray-200 bg-gray-50 hover:border-[#31747d] text-xs font-semibold text-gray-800 cursor-pointer transition-colors"
              >
                {d.dealName || d.projectName}{' '}
                <span className="font-mono text-[#31747d] ml-1">{d.dealNumber}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </DetailCard>
  );
};

export default AdditionalInformation;
