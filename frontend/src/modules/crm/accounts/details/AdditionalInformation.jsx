import React from 'react';
import { Info } from 'lucide-react';
import DetailCard from '../../shared/components/DetailCard';
import DetailField from '../../shared/components/DetailField';

export const AdditionalInformation = ({ account, onSaveField }) => {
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
    </DetailCard>
  );
};

export default AdditionalInformation;
