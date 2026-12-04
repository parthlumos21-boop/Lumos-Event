import React from 'react';
import { Layers } from 'lucide-react';
import DetailCard from '../../shared/components/DetailCard';
import DetailField from '../../shared/components/DetailField';
import { getDealStatusLabel } from '../../../deals/constants/dealStatusOptions';
import { formatCurrencyDisplay, formatDateOnly } from './utils/dealDetailsHelpers';

export const OtherDetails = ({ deal, onSaveField }) => {
  if (!deal) return null;
  const customerStatusLabel = getDealStatusLabel(deal.status || 'new');

  return (
    <DetailCard title="Other Details" icon={Layers}>
      <div className="deal-other-fields-grid">
        <DetailField
          label="PO Value"
          value={formatCurrencyDisplay(deal.poValue)}
          rawValue={deal.poValue ?? 0}
          fieldKey="poValue"
          inputType="number"
          onSave={onSaveField}
        />
        <DetailField
          label="Customer Ref. Date"
          value={formatDateOnly(deal.customerRefDate)}
          rawValue={deal.customerRefDate}
          fieldKey="customerRefDate"
          inputType="date"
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
          label="Status of Customer as per Order Received"
          value={deal.orderStatus}
          fieldKey="orderStatus"
          onSave={onSaveField}
        />
        <DetailField
          label="Product Category"
          value={deal.productCategory}
          fieldKey="productCategory"
          onSave={onSaveField}
        />
        <DetailField
          label="Customer Ref. No."
          value={deal.customerRefNo}
          fieldKey="customerRefNo"
          onSave={onSaveField}
          mono
        />
        <DetailField
          label="Job No."
          value={deal.jobNo}
          fieldKey="jobNo"
          onSave={onSaveField}
          mono
        />
        <DetailField
          label="Status of Customer as per Quotation Given"
          value={deal.quotationStatus}
          fieldKey="quotationStatus"
          onSave={onSaveField}
        />
        <DetailField
          label="Consultant Name"
          value={deal.consultantName}
          fieldKey="consultantName"
          onSave={onSaveField}
        />
        <DetailField
          label="GSTIN"
          value={deal.gstin}
          fieldKey="gstin"
          onSave={onSaveField}
          mono
        />
        <DetailField label="Customer Status" value={customerStatusLabel} />
      </div>
    </DetailCard>
  );
};

export default OtherDetails;
