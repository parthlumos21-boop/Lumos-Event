import React from 'react';
import { User } from 'lucide-react';
import DetailCard from '../../shared/components/DetailCard';
import DetailField from '../../shared/components/DetailField';

export const ContactInformation = ({ deal }) => {
  if (!deal) return null;
  const primary = deal.contacts?.[0] || {};

  return (
    <DetailCard title="Contact Information" icon={User}>
      <div className="space-y-3">
        <DetailField label="Contact Name" value={deal.contactPerson || primary.name} />
        <DetailField label="Phone" value={deal.contactMobile || primary.mobile} mono />
        <DetailField label="Secondary Phone" value={deal.secondaryPhone || primary.secondaryPhone} mono />
        <DetailField label="Email" value={deal.contactEmail || primary.email} />
        <DetailField
          label="Address"
          value={deal.address || [deal.city, deal.state].filter(Boolean).join(', ')}
        />
      </div>
    </DetailCard>
  );
};

export default ContactInformation;
