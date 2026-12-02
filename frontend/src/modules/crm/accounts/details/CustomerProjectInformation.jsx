import React from 'react';
import { Briefcase } from 'lucide-react';
import DetailCard from '../../shared/components/DetailCard';
import DetailField from '../../shared/components/DetailField';
import {
  formatDateOnly,
  formatCurrencyDisplay
} from '../../shared/utils/crmDisplayHelpers';

export const CustomerProjectInformation = ({ account }) => {
  if (!account) return null;

  return (
    <DetailCard title="Customer & Project Information" icon={Briefcase}>
      <div className="space-y-4">
        {/* Top Sub-Row: 2 Equal Columns Side by Side on Desktop */}
        <div className="account-customer-project-grid">
          {/* Column 1: Customer Information */}
          <div className="space-y-3 min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#31747d]">
              Customer Information
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <DetailField label="Customer Type" value={account.customerType} />
              <DetailField
                label="Customer Name"
                value={account.customerName || account.accountName}
              />
              <DetailField label="Customer Ref. No." value={account.customerRefNo} mono />
              <DetailField
                label="Customer Ref. Date"
                value={formatDateOnly(account.customerRefDate)}
              />
            </div>
          </div>

          {/* Column 2: Project / Product Information */}
          <div className="space-y-3 min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#31747d]">
              Project / Product Information
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <DetailField label="Project Name" value={account.projectName} />
              <DetailField
                label="Product Category"
                value={account.productCategory || account.projectType}
              />
              <DetailField label="Industry Type" value={account.industryType} />
              <DetailField label="PO Value" value={formatCurrencyDisplay(account.poValue)} />
              <DetailField label="Job No." value={account.jobNo} mono />
            </div>
          </div>
        </div>

        {/* Bottom Sub-Row: Full-Width Order / Commercial Information */}
        <div className="pt-3.5 border-t border-gray-100">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#31747d] mb-2.5">
            Order / Commercial Information
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <DetailField label="Order Status" value={account.orderStatus} />
            <DetailField label="Quotation Status" value={account.quotationStatus} />
            <DetailField label="Reason For Lost" value={account.reasonForLost} />
            <DetailField label="Account Owner" value={account.accountOwner} />
          </div>
        </div>
      </div>
    </DetailCard>
  );
};

export default CustomerProjectInformation;
