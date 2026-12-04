import React from 'react';
import { Briefcase } from 'lucide-react';
import DetailCard from '../../shared/components/DetailCard';
import DetailField from '../../shared/components/DetailField';
import { formatCRMDate, formatCurrencyINR } from '../../shared/constants/crmOptions';
import { formatDateTime, calculateAgeing } from './utils/dealDetailsHelpers';

export const DealInformation = ({ deal, onSaveField }) => {
  if (!deal) return null;
  const primary = deal.contacts?.[0] || {};

  return (
    <DetailCard title="Deal Information" icon={Briefcase}>
      <div className="crm-deal-combined-grid">
        <div className="space-y-3">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#31747d] border-b border-gray-100 pb-1">
            Customer & Deal Information
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <DetailField
              label="Customer"
              value={deal.customerName || deal.linkedAccountName}
              rawValue={deal.customerName || deal.linkedAccountName}
              fieldKey="customerName"
              onSave={onSaveField}
            />
            <DetailField
              label="Project Name"
              value={deal.projectName || deal.dealName}
              rawValue={deal.projectName || deal.dealName}
              fieldKey="projectName"
              onSave={onSaveField}
            />
            <DetailField
              label="Deal Type"
              value={deal.dealType || deal.sourceType}
              rawValue={deal.dealType}
              fieldKey="dealType"
              onSave={onSaveField}
            />
            <DetailField
              label="Product Category"
              value={deal.productCategory}
              fieldKey="productCategory"
              onSave={onSaveField}
            />
            <DetailField
              label="Job No."
              value={deal.jobNo}
              fieldKey="jobNo"
              onSave={onSaveField}
              mono
            />
            <DetailField
              label="Deal Value"
              value={formatCurrencyINR(deal.dealValue)}
              rawValue={deal.dealValue ?? 0}
              fieldKey="dealValue"
              inputType="number"
              onSave={onSaveField}
              mono
            />
          </div>
          <DetailField
            label="Description"
            value={deal.description}
            fieldKey="description"
            onSave={onSaveField}
          />
        </div>

        <div className="space-y-3">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#31747d] border-b border-gray-100 pb-1">
            Contact & Tracking Information
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <DetailField
              label="Contact Name"
              value={deal.contactPerson || primary.name}
              rawValue={deal.contactPerson || primary.name}
              fieldKey="contactPerson"
              onSave={onSaveField}
            />
            <DetailField
              label="Phone"
              value={deal.contactMobile || primary.mobile}
              rawValue={deal.contactMobile || primary.mobile}
              fieldKey="contactMobile"
              onSave={onSaveField}
              mono
            />
            <DetailField
              label="Secondary Phone"
              value={deal.secondaryPhone || primary.secondaryPhone}
              rawValue={deal.secondaryPhone || primary.secondaryPhone}
              fieldKey="secondaryPhone"
              onSave={onSaveField}
              mono
            />
            <DetailField
              label="Email"
              value={deal.contactEmail || primary.email}
              rawValue={deal.contactEmail || primary.email}
              fieldKey="contactEmail"
              inputType="email"
              onSave={onSaveField}
            />
            <DetailField
              label="Deal Date"
              value={formatCRMDate(deal.dealDate)}
              rawValue={deal.dealDate}
              fieldKey="dealDate"
              inputType="date"
              onSave={onSaveField}
            />
            <DetailField
              label="Expected Closure"
              value={formatCRMDate(deal.expectedClosureDate)}
              rawValue={deal.expectedClosureDate}
              fieldKey="expectedClosureDate"
              inputType="date"
              onSave={onSaveField}
            />
            <DetailField label="Added By" value={deal.createdByName} />
            <DetailField label="Aging" value={calculateAgeing(deal.createdAt)} />
          </div>
          <DetailField label="Last Updated" value={formatDateTime(deal.updatedAt)} />
          <DetailField
            label="Address"
            value={deal.address || [deal.city, deal.state].filter(Boolean).join(', ')}
            rawValue={deal.address}
            fieldKey="address"
            onSave={onSaveField}
          />
        </div>
      </div>
    </DetailCard>
  );
};

export default DealInformation;
