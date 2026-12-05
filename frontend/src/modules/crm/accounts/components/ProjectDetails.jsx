import React from 'react';
import { Briefcase } from 'lucide-react';
import SearchableSelect from '../../../../components/common/SearchableSelect';
import {
  DEAL_TYPE_OPTIONS,
  PRODUCT_CATEGORY_OPTIONS,
  QUOTATION_STATUS_OPTIONS,
  ORDER_STATUS_OPTIONS
} from '../../shared/constants/crmOptions';

export const ProjectDetails = ({ values, onChange, errors = {}, userOptions = [] }) => {
  const ownerOptions = userOptions.map((u) => ({
    value: u.name,
    label: `${u.name} (${u.role})`
  }));

  const handleDealOwnerChange = (name) => {
    const matched = userOptions.find((u) => u.name === name);
    onChange('dealOwner', name);
    if (matched) {
      onChange('dealOwnerEmail', matched.email);
      if (!values.ownerUserId) onChange('ownerUserId', matched._id);
    }
  };

  return (
    <div className="pt-5 border-t border-gray-100 space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-[#31747d]/10 text-[#31747d] flex items-center justify-center shrink-0">
          <Briefcase size={14} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-gray-900">Project Details</h3>
          <p className="text-[11px] text-gray-500">
            Enter project scope, timelines, and commercial estimates.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
        <div>
          <label className="block font-semibold text-gray-700 mb-1">
            Deal Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={values.dealDate || ''}
            onChange={(e) => onChange('dealDate', e.target.value)}
            className={`w-full px-3 py-2 bg-gray-50 border rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none ${
              errors.dealDate ? 'border-red-500' : 'border-gray-200'
            }`}
          />
          {errors.dealDate && <p className="text-red-500 text-[11px] mt-1">{errors.dealDate}</p>}
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">
            Project Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={values.projectName || ''}
            onChange={(e) => onChange('projectName', e.target.value)}
            placeholder="e.g. Skyline Tower Automation"
            className={`w-full px-3 py-2 bg-gray-50 border rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none ${
              errors.projectName ? 'border-red-500' : 'border-gray-200'
            }`}
          />
          {errors.projectName && <p className="text-red-500 text-[11px] mt-1">{errors.projectName}</p>}
        </div>

        <div>
          <SearchableSelect
            label="Deal Type"
            required
            error={errors.dealType}
            labelClassName="block text-xs font-semibold text-gray-700 mb-1"
            options={DEAL_TYPE_OPTIONS}
            value={values.dealType}
            onChange={(v) => onChange('dealType', v)}
            placeholder="Select deal type..."
          />
        </div>

        <div>
          <SearchableSelect
            label="Deal Owner"
            required
            error={errors.dealOwner}
            labelClassName="block text-xs font-semibold text-gray-700 mb-1"
            options={ownerOptions}
            value={values.dealOwner}
            onChange={handleDealOwnerChange}
            placeholder="Select deal owner..."
          />
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">
            Expected Closure Date
          </label>
          <input
            type="date"
            value={values.expectedClosureDate || ''}
            onChange={(e) => onChange('expectedClosureDate', e.target.value)}
            className={`w-full px-3 py-2 bg-gray-50 border rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none ${
              errors.expectedClosureDate ? 'border-red-500' : 'border-gray-200'
            }`}
          />
          {errors.expectedClosureDate && (
            <p className="text-red-500 text-[11px] mt-1">{errors.expectedClosureDate}</p>
          )}
        </div>

        <div>
          <SearchableSelect
            label="Product Category"
            required
            error={errors.productCategory}
            labelClassName="block text-xs font-semibold text-gray-700 mb-1"
            options={PRODUCT_CATEGORY_OPTIONS}
            value={values.productCategory}
            onChange={(v) => onChange('productCategory', v)}
            placeholder="Select category..."
          />
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">Deal Value (₹)</label>
          <input
            type="number"
            min={0}
            value={values.dealValue || ''}
            onChange={(e) => onChange('dealValue', e.target.value)}
            placeholder="0"
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">PO Value (₹)</label>
          <input
            type="number"
            min={0}
            value={values.poValue || ''}
            onChange={(e) => onChange('poValue', e.target.value)}
            placeholder="0"
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block font-semibold text-gray-700">Probability (%)</label>
            <span className="text-[11px] font-mono font-bold text-[#31747d] bg-[#31747d]/10 px-2 py-0.5 rounded-full">
              {Math.max(0, Math.min(100, Number(values.probability) || 0))}%
            </span>
          </div>
          <div className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl">
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={Math.max(0, Math.min(100, Number(values.probability) || 0))}
              onChange={(e) => onChange('probability', Number(e.target.value))}
              aria-label="Probability (%)"
              className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-[#31747d]"
              style={{
                background: `linear-gradient(to right, #31747d 0%, #31747d ${Math.max(
                  0,
                  Math.min(100, Number(values.probability) || 0)
                )}%, #E5E7EB ${Math.max(0, Math.min(100, Number(values.probability) || 0))}%, #E5E7EB 100%)`
              }}
            />
            <div className="flex justify-between text-[10px] font-mono text-gray-400 mt-1">
              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">PMC Name</label>
          <input
            type="text"
            value={values.pmcName || ''}
            onChange={(e) => onChange('pmcName', e.target.value)}
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">City</label>
          <input
            type="text"
            value={values.city || ''}
            onChange={(e) => onChange('city', e.target.value)}
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">GSTIN</label>
          <input
            type="text"
            value={values.gstin || ''}
            onChange={(e) => onChange('gstin', e.target.value)}
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">Customer Ref. No.</label>
          <input
            type="text"
            value={values.customerRefNo || ''}
            onChange={(e) => onChange('customerRefNo', e.target.value)}
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">Customer Ref. Date</label>
          <input
            type="date"
            value={values.customerRefDate || ''}
            onChange={(e) => onChange('customerRefDate', e.target.value)}
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">Job No.</label>
          <input
            type="text"
            value={values.jobNo || ''}
            onChange={(e) => onChange('jobNo', e.target.value)}
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <div>
          <SearchableSelect
            label="Status (Quotation Given)"
            labelClassName="block text-xs font-semibold text-gray-700 mb-1"
            options={QUOTATION_STATUS_OPTIONS}
            value={values.quotationStatus}
            onChange={(v) => onChange('quotationStatus', v)}
            placeholder="Select quotation status..."
          />
        </div>

        <div>
          <SearchableSelect
            label="Status (Order Received)"
            labelClassName="block text-xs font-semibold text-gray-700 mb-1"
            options={ORDER_STATUS_OPTIONS}
            value={values.orderStatus}
            onChange={(v) => onChange('orderStatus', v)}
            placeholder="Select order status..."
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <label className="block font-semibold text-gray-700 mb-1">Project Description</label>
          <textarea
            rows={2}
            value={values.description || ''}
            onChange={(e) => onChange('description', e.target.value)}
            placeholder="Scope of automation, remarks..."
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
};

export default ProjectDetails;
