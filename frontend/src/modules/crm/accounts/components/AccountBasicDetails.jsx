import React from 'react';
import { Building2 } from 'lucide-react';
import SearchableSelect from '../../../../components/common/SearchableSelect';
import {
  VERTICAL_OPTIONS,
  STATE_OPTIONS,
  ACCOUNT_SOURCE_OPTIONS,
  CUSTOMER_TYPE_OPTIONS,
  INDUSTRY_TYPE_OPTIONS
} from '../../shared/constants/crmOptions';

export const AccountBasicDetails = ({ values, onChange, errors = {}, userOptions = [] }) => {
  const ownerOptions = userOptions.map((u) => ({
    value: u.name,
    label: `${u.name} (${u.role})`
  }));

  const handleOwnerChange = (name) => {
    const matched = userOptions.find((u) => u.name === name);
    onChange('accountOwner', name);
    if (matched) {
      onChange('accountOwnerEmail', matched.email);
      onChange('ownerUserId', matched._id);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
        <div>
          <label className="block font-semibold text-gray-700 mb-1">
            Account Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={values.accountName || ''}
            onChange={(e) => onChange('accountName', e.target.value)}
            placeholder="e.g. Horizon Realty Pvt. Ltd."
            className={`w-full px-3 py-2 bg-gray-50 border rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none ${
              errors.accountName ? 'border-red-500' : 'border-gray-200'
            }`}
          />
          {errors.accountName && <p className="text-red-500 text-[11px] mt-1">{errors.accountName}</p>}
        </div>

        <div>
          <SearchableSelect
            label="Vertical Name"
            required
            error={errors.verticalName}
            labelClassName="block text-xs font-semibold text-gray-700 mb-1"
            options={VERTICAL_OPTIONS}
            value={values.verticalName}
            onChange={(v) => onChange('verticalName', v)}
            placeholder="Select vertical..."
          />
        </div>

        <div>
          <SearchableSelect
            label="Account Owner"
            required
            error={errors.accountOwner}
            labelClassName="block text-xs font-semibold text-gray-700 mb-1"
            options={ownerOptions}
            value={values.accountOwner}
            onChange={handleOwnerChange}
            placeholder="Select owner..."
          />
        </div>

        <div>
          <SearchableSelect
            label="State"
            required
            error={errors.state}
            labelClassName="block text-xs font-semibold text-gray-700 mb-1"
            options={STATE_OPTIONS}
            value={values.state}
            onChange={(v) => onChange('state', v)}
            placeholder="Select state..."
          />
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">
            Account Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={values.accountDate || ''}
            onChange={(e) => onChange('accountDate', e.target.value)}
            className={`w-full px-3 py-2 bg-gray-50 border rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none ${
              errors.accountDate ? 'border-red-500' : 'border-gray-200'
            }`}
          />
          {errors.accountDate && <p className="text-red-500 text-[11px] mt-1">{errors.accountDate}</p>}
        </div>

        <div>
          <SearchableSelect
            label="Account Source"
            required
            error={errors.accountSource}
            labelClassName="block text-xs font-semibold text-gray-700 mb-1"
            options={ACCOUNT_SOURCE_OPTIONS}
            value={values.accountSource}
            onChange={(v) => onChange('accountSource', v)}
            placeholder="Select source..."
          />
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">Customer Name</label>
          <input
            type="text"
            value={values.customerName || ''}
            onChange={(e) => onChange('customerName', e.target.value)}
            placeholder="Optional display name"
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">
            {(() => {
              const src = values.accountSource || '';
              if (src === 'Architect Reference') return 'Architect Name';
              if (src === 'Interior Designer') return 'Interior Designer Name';
              if (src === 'Builder / Developer') return 'Builder / Developer Name';
              if (src === 'PMC Consultant') return 'PMC Consultant Name';
              return 'Consultant / AR Name';
            })()}
          </label>
          <input
            type="text"
            value={values.consultantName || ''}
            onChange={(e) => onChange('consultantName', e.target.value)}
            placeholder="Enter name..."
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <div>
          <SearchableSelect
            label="Customer Type"
            required
            error={errors.customerType}
            labelClassName="block text-xs font-semibold text-gray-700 mb-1"
            options={CUSTOMER_TYPE_OPTIONS}
            value={values.customerType}
            onChange={(v) => onChange('customerType', v)}
            placeholder="Select customer type..."
          />
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">Inquiry Ref No.</label>
          <input
            type="text"
            value={values.inquiryRefNo || ''}
            onChange={(e) => onChange('inquiryRefNo', e.target.value)}
            placeholder="Optional reference number"
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">Inquiry Ref Date</label>
          <input
            type="date"
            value={values.inquiryRefDate || ''}
            onChange={(e) => onChange('inquiryRefDate', e.target.value)}
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <div>
          <SearchableSelect
            label="Industry Type"
            required
            error={errors.industryType}
            labelClassName="block text-xs font-semibold text-gray-700 mb-1"
            options={INDUSTRY_TYPE_OPTIONS}
            value={values.industryType}
            onChange={(v) => onChange('industryType', v)}
            placeholder="Select industry..."
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-2">
          <label className="block font-semibold text-gray-700 mb-1">Address</label>
          <textarea
            rows={2}
            value={values.address || ''}
            onChange={(e) => onChange('address', e.target.value)}
            placeholder="Street, area, landmark..."
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">Remark</label>
          <textarea
            rows={2}
            value={values.remark || ''}
            onChange={(e) => onChange('remark', e.target.value)}
            placeholder="Initial notes..."
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
};

export default AccountBasicDetails;
