import React from 'react';
import { User, MapPin } from 'lucide-react';
import DetailCard from '../../shared/components/DetailCard';
import DetailField from '../../shared/components/DetailField';

export const ContactAddress = ({ account, onSaveField }) => {
  if (!account) return null;
  const primary = account.contacts?.[0] || {};

  return (
    <DetailCard title="Contact & Address" icon={User}>
      <div className="space-y-4">
        <div className="account-contact-inner-grid">
          <div className="space-y-3 min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#31747d]">
              Contact Details
            </p>
            <DetailField
              label="Contact Person"
              value={account.contactPerson || primary.name}
              rawValue={account.contactPerson || primary.name}
              fieldKey="contactPerson"
              onSave={onSaveField}
            />
            <DetailField
              label="Email"
              value={account.contactEmail || primary.email}
              rawValue={account.contactEmail || primary.email}
              fieldKey="contactEmail"
              inputType="email"
              onSave={onSaveField}
            />
            <DetailField
              label="Mobile Phone"
              value={account.contactMobile || primary.mobile}
              rawValue={account.contactMobile || primary.mobile}
              fieldKey="contactMobile"
              onSave={onSaveField}
              mono
            />
            <DetailField
              label="Secondary Phone"
              value={account.secondaryPhone || primary.secondaryPhone}
              rawValue={account.secondaryPhone || primary.secondaryPhone}
              fieldKey="secondaryPhone"
              onSave={onSaveField}
              mono
            />
            <DetailField
              label="Designation"
              value={account.designation || primary.designation}
              rawValue={account.designation || primary.designation}
              fieldKey="designation"
              onSave={onSaveField}
            />
          </div>

          <div className="space-y-3 min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#31747d] flex items-center gap-1">
              <MapPin size={11} />
              <span>Address & Location</span>
            </p>
            <DetailField
              label="Address"
              value={account.address}
              fieldKey="address"
              onSave={onSaveField}
            />
            <DetailField
              label="City"
              value={account.city}
              fieldKey="city"
              onSave={onSaveField}
            />
            <DetailField
              label="State"
              value={account.state}
              fieldKey="state"
              onSave={onSaveField}
            />
            <DetailField
              label="Pincode"
              value={account.pincode}
              fieldKey="pincode"
              onSave={onSaveField}
              mono
            />
          </div>
        </div>

        <div className="pt-3 border-t border-gray-100">
          <DetailField
            label="Description"
            value={account.description || account.remark}
            rawValue={account.description || account.remark}
            fieldKey="remark"
            onSave={onSaveField}
          />
        </div>
      </div>
    </DetailCard>
  );
};

export default ContactAddress;
