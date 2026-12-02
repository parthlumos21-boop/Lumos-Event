import React, { useState } from 'react';
import { UserCheck, Plus, Minus } from 'lucide-react';

export const ContactForm = ({ values, onChange, errors = {} }) => {
  const [showSecondaryPhone, setShowSecondaryPhone] = useState(Boolean(values.secondaryPhone));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            Contact Person
          </label>
          <input
            type="text"
            value={values.contactPerson || ''}
            onChange={(e) => onChange('contactPerson', e.target.value)}
            placeholder="e.g. Rajesh Patel"
            className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            Designation
          </label>
          <input
            type="text"
            value={values.designation || ''}
            onChange={(e) => onChange('designation', e.target.value)}
            placeholder="e.g. Project Director"
            className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            Contact Email
          </label>
          <input
            type="email"
            value={values.contactEmail || ''}
            onChange={(e) => onChange('contactEmail', e.target.value)}
            placeholder="name@company.com"
            className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            Contact Mobile <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center gap-2">
            <input
              type="tel"
              value={values.contactMobile || ''}
              onChange={(e) => onChange('contactMobile', e.target.value)}
              placeholder="10-digit mobile number"
              className={`w-full px-3.5 py-2.5 bg-gray-50 border rounded-xl text-xs text-gray-800 focus:bg-white focus:border-[#31747d] focus:outline-none ${
                errors.contactMobile ? 'border-red-500' : 'border-gray-200'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowSecondaryPhone((prev) => !prev)}
              title={showSecondaryPhone ? 'Hide Secondary Phone' : 'Add Secondary Phone'}
              aria-label={showSecondaryPhone ? 'Hide Secondary Phone' : 'Add Secondary Phone'}
              className="p-2.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-[#31747d]/10 hover:border-[#31747d] text-[#31747d] transition-colors shrink-0 cursor-pointer"
            >
              {showSecondaryPhone ? <Minus size={14} /> : <Plus size={14} />}
            </button>
          </div>
          {errors.contactMobile && (
            <p className="text-[11px] text-red-500 mt-1">{errors.contactMobile}</p>
          )}
        </div>

        {(showSecondaryPhone || Boolean(values.secondaryPhone)) && (
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Secondary Phone
            </label>
            <input
              type="tel"
              value={values.secondaryPhone || ''}
              onChange={(e) => onChange('secondaryPhone', e.target.value)}
              placeholder="Optional alternate phone"
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-[#31747d] focus:outline-none"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ContactForm;
