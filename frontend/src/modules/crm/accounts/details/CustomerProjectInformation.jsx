import React from 'react';
import { Briefcase } from 'lucide-react';
import DetailCard from '../../shared/components/DetailCard';
import DetailField from '../../shared/components/DetailField';
import {
  formatDateOnly,
  formatCurrencyDisplay
} from '../../shared/utils/crmDisplayHelpers';

export const CustomerProjectInformation = ({
  account,
  linkedDeals = [],
  onViewDeal,
  onSaveField
}) => {
  if (!account) return null;

  return (
    <DetailCard title="Customer & Project Information" icon={Briefcase}>
      <div className="account-customer-project-grid">
        {/* Left Column: Customer Information */}
        <div className="space-y-2 min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#32838C]">
            Customer Information
          </p>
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
        </div>

        {/* Right Column: Project / Product Information */}
        <div className="space-y-2 min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#32838C]">
            Project / Product Information
          </p>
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
          <DetailField label="Account Owner" value={account.accountOwner} />

          <div className="min-w-0 pt-0.5">
            <span className="text-[10.5px] text-gray-400 font-semibold uppercase tracking-wider block">
              Linked Deals ({linkedDeals.length})
            </span>
            {linkedDeals.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 mt-1">
                {linkedDeals.map((d) => (
                  <button
                    key={d._id}
                    type="button"
                    onClick={() => onViewDeal?.(d._id)}
                    className="px-2 py-1 rounded-md border border-[#E1E7EF] bg-[#F7F8FA] hover:border-[#32838C] text-[11px] font-semibold text-[#172033] cursor-pointer transition-colors"
                  >
                    {d.dealName || d.projectName}{' '}
                    <span className="font-mono text-[#32838C] ml-1">· {d.dealNumber}</span>
                  </button>
                ))}
              </div>
            ) : (
              <span className="text-xs text-gray-400 italic block mt-0.5">None</span>
            )}
          </div>
        </div>
      </div>
    </DetailCard>
  );
};

export default CustomerProjectInformation;
