import React from 'react';
import { User, MapPin } from 'lucide-react';
import DetailCard from '../../shared/components/DetailCard';
import DetailField from '../../shared/components/DetailField';

export const ContactAddress = ({ account }) => {
  if (!account) return null;
  const primary = account.contacts?.[0] || {};

  return (
    <DetailCard title="Contact & Address" icon={User}>
      <div className="space-y-4">
        <div className="account-contact-inner-grid">
          {/* Column 1: Contact Details */}
          <div className="space-y-3 min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#31747d]">
              Contact Details
            </p>
            <DetailField label="Contact Person" value={account.contactPerson || primary.name} />
            <DetailField label="Email" value={account.contactEmail || primary.email} />
            <DetailField label="Mobile Phone" value={account.contactMobile || primary.mobile} mono />
            <DetailField
              label="Secondary Phone"
              value={account.secondaryPhone || primary.secondaryPhone}
              mono
            />
            <DetailField
              label="Alternate Phone"
              value={account.alternatePhone || account.secondaryPhone || primary.secondaryPhone}
              mono
            />
            <DetailField label="Designation" value={account.designation || primary.designation} />
          </div>

          {/* Column 2: Address & Location */}
          <div className="space-y-3 min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#31747d] flex items-center gap-1">
              <MapPin size={11} />
              <span>Address & Location</span>
            </p>
            <DetailField label="Address" value={account.address} />
            <DetailField label="City" value={account.city} />
            <DetailField label="State" value={account.state} />
            <DetailField label="Pincode" value={account.pincode} mono />
          </div>
        </div>

        {/* Full-Width Description below the two columns */}
        <div className="pt-3 border-t border-gray-100">
          <DetailField
            label="Description"
            value={account.description || account.remark}
          />
        </div>
      </div>
    </DetailCard>
  );
};

export default ContactAddress;
