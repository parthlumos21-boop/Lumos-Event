import React from 'react';
import { Briefcase } from 'lucide-react';
import DetailCard from '../../shared/components/DetailCard';
import DetailField from '../../shared/components/DetailField';
import {
  formatDateOnly,
  formatCurrencyDisplay
} from '../../shared/utils/crmDisplayHelpers';

export const CustomerProjectInformation = ({ account, onSaveField }) => {
  if (!account) return null;

  return (
    <DetailCard title="Customer & Project Information" icon={Briefcase}>
      <div className="space-y-4">
        <div className="account-customer-project-grid">
          <div className="space-y-3 min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#31747d]">
              Customer Information
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <DetailField
                label="Customer Type"
                value={account.customerType}
                fieldKey="customerType"
                onSave={onSaveField}
              />
              <DetailField
                label="Customer Name"
                value={account.customerName || account.accountName}
                rawValue={account.customerName || account.accountName}
                fieldKey="customerName"
                onSave={onSaveField}
              />
              <DetailField
                label="Customer Ref. No."
                value={account.customerRefNo}
                fieldKey="customerRefNo"
                onSave={onSaveField}
                mono
              />
              <DetailField
                label="Customer Ref. Date"
                value={formatDateOnly(account.customerRefDate)}
                rawValue={account.customerRefDate}
                fieldKey="customerRefDate"
                inputType="date"
                onSave={onSaveField}
              />
            </div>
          </div>

          <div className="space-y-3 min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#31747d]">
              Project / Product Information
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <DetailField
                label="Project Name"
                value={account.projectName}
                fieldKey="projectName"
                onSave={onSaveField}
              />
              <DetailField
                label="Product Category"
                value={account.productCategory || account.projectType}
                rawValue={account.productCategory || account.projectType}
                fieldKey="productCategory"
                onSave={onSaveField}
              />
              <DetailField
                label="Industry Type"
                value={account.industryType}
                fieldKey="industryType"
                onSave={onSaveField}
              />
              <DetailField
                label="PO Value"
                value={formatCurrencyDisplay(account.poValue)}
                rawValue={account.poValue ?? 0}
                fieldKey="poValue"
                inputType="number"
                onSave={onSaveField}
              />
              <DetailField
                label="Job No."
                value={account.jobNo}
                fieldKey="jobNo"
                onSave={onSaveField}
                mono
              />
            </div>
          </div>
        </div>

        <div className="pt-3.5 border-t border-gray-100">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#31747d] mb-2.5">
            Order / Commercial Information
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <DetailField
              label="Order Status"
              value={account.orderStatus}
              fieldKey="orderStatus"
              onSave={onSaveField}
            />
            <DetailField
              label="Quotation Status"
              value={account.quotationStatus}
              fieldKey="quotationStatus"
              onSave={onSaveField}
            />
            <DetailField
              label="Reason For Lost"
              value={account.reasonForLost}
              fieldKey="reasonForLost"
              onSave={onSaveField}
            />
            <DetailField label="Account Owner" value={account.accountOwner} />
          </div>
        </div>
      </div>
    </DetailCard>
  );
};

export default CustomerProjectInformation;
