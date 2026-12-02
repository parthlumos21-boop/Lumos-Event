import React from 'react';
import { Layers } from 'lucide-react';
import DetailCard from '../../shared/components/DetailCard';
import DetailField from '../../shared/components/DetailField';
import { STAGE_META } from '../../shared/constants/crmOptions';
import { formatCurrencyDisplay, formatDateOnly } from './utils/dealDetailsHelpers';

export const OtherDetails = ({ deal }) => {
  if (!deal) return null;
  const stageKey = deal.stage || deal.status || 'new';
  const customerStatusLabel = STAGE_META[stageKey]?.label || stageKey;

  return (
    <DetailCard title="Other Details" icon={Layers}>
      <div className="deal-other-fields-grid">
        <DetailField label="PO Value" value={formatCurrencyDisplay(deal.poValue)} />
        <DetailField label="Customer Ref. Date" value={formatDateOnly(deal.customerRefDate)} />
        <DetailField label="Project Name" value={deal.projectName || deal.dealName} />
        <DetailField label="Status of Customer as per Order Received" value={deal.orderStatus} />
        <DetailField label="Product Category" value={deal.productCategory} />
        <DetailField label="Customer Ref. No." value={deal.customerRefNo} mono />
        <DetailField label="Job No." value={deal.jobNo} mono />
        <DetailField label="Status of Customer as per Quotation Given" value={deal.quotationStatus} />
        <DetailField label="Consultant Name" value={deal.consultantName} />
        <DetailField label="GSTIN" value={deal.gstin} mono />
        <DetailField label="Customer Status" value={customerStatusLabel} />
      </div>
    </DetailCard>
  );
};

export default OtherDetails;
