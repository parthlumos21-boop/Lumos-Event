import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Check, Loader2, AlertCircle } from 'lucide-react';
import CRMHeader from '../../shared/components/CRMHeader';
import StepWizard from '../../shared/components/StepWizard';
import ExistingCustomerSearch from '../../shared/components/ExistingCustomerSearch';
import CustomerPreview from '../../shared/components/CustomerPreview';
import ContactForm from '../../shared/components/ContactForm';
import AccountBasicDetails from '../components/AccountBasicDetails';
import ProjectDetails from '../components/ProjectDetails';
import useAccountForm from '../hooks/useAccountForm';
import useCRMSourceSearch from '../../shared/hooks/useCRMSourceSearch';
import crmSharedApi from '../../shared/services/crmSharedApi';

export const AccountCreate = ({ portal = 'admin' }) => {
  const navigate = useNavigate();
  const base = portal === 'admin' ? '/admin/crm' : '/user/crm';

  const [userOptions, setUserOptions] = useState([]);

  useEffect(() => {
    crmSharedApi
      .getUserOptions()
      .then(setUserOptions)
      .catch(() => setUserOptions([]));
  }, []);

  const {
    isExistingCustomer,
    selectedCustomer,
    step,
    setStep,
    formData,
    errors,
    submitting,
    submitError,
    updateField,
    handleToggleExistingCustomer,
    handleSelectCustomer,
    validateStep1,
    submitWizard
  } = useAccountForm();

  const {
    query: searchQuery,
    setQuery: setSearchQuery,
    results: searchResults,
    loading: searchLoading
  } = useCRMSourceSearch(isExistingCustomer);

  const handleNext = () => {
    if (validateStep1()) {
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await submitWizard();
    if (!res) return;
    if (res.type === 'deal') {
      navigate(`${base}/deals/${res.record._id}`);
    } else {
      navigate(`${base}/accounts/${res.record._id}`);
    }
  };

  const steps = isExistingCustomer
    ? [{ label: 'Existing Customer & Project' }, { label: 'Contacts' }]
    : [{ label: 'Account Basic Details' }, { label: 'Contacts' }];

  return (
    <div className="w-full space-y-5 pb-10 font-sans">
      <CRMHeader
        title={isExistingCustomer ? 'Create Deal (Existing Customer)' : 'Add Account'}
        subtitle={
          isExistingCustomer
            ? 'Link a new Deal/Project to an existing Account.'
            : 'Create a new Sales CRM Account.'
        }
        onBack={() => navigate(`${base}/accounts/my`)}
      />

      {submitError && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-2">
          <AlertCircle size={15} className="shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {errors.selectedCustomer && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-2">
          <AlertCircle size={15} className="shrink-0" />
          <span>{errors.selectedCustomer}</span>
        </div>
      )}

      {/* Plain White Container matching /admin/form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-7 shadow-xs space-y-6"
      >
        {/* Top Section Header + Step Pill */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-gray-100">
          <div className="border-l-4 border-[#31747d] pl-3">
            <h2 className="text-base font-bold text-gray-900">
              {step === 1 ? 'Account Basic Details' : 'Contacts'}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {step === 1
                ? 'Enter the key details about the account. Fields marked with an asterisk (*) are mandatory.'
                : 'Provide primary point-of-contact details for this record.'}
            </p>
          </div>
          <StepWizard steps={steps} currentStep={step} />
        </div>

        {step === 1 ? (
          <>
            {/* Existing Customer Checkbox */}
            <div>
              <label className="inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isExistingCustomer}
                  onChange={(e) => handleToggleExistingCustomer(e.target.checked)}
                  className="w-4 h-4 accent-[#31747d] rounded cursor-pointer"
                />
                <span className="text-xs sm:text-sm font-semibold text-gray-800">
                  Are your current Account is existing customer?
                </span>
              </label>
            </div>

            {isExistingCustomer ? (
              <>
                <ExistingCustomerSearch
                  query={searchQuery}
                  onQueryChange={setSearchQuery}
                  results={searchResults}
                  loading={searchLoading}
                  selectedCustomer={selectedCustomer}
                  onSelectCustomer={handleSelectCustomer}
                />
                <CustomerPreview selectedCustomer={selectedCustomer} />
              </>
            ) : (
              <AccountBasicDetails
                values={formData}
                onChange={updateField}
                errors={errors}
                userOptions={userOptions}
              />
            )}

            <ProjectDetails
              values={formData}
              onChange={updateField}
              errors={errors}
              userOptions={userOptions}
            />

            <div className="pt-4 border-t border-gray-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={() => navigate(`${base}/accounts/my`)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#31747d] text-white text-xs font-bold hover:bg-[#275e65] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Next: Contact Details</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </>
        ) : (
          <>
            <ContactForm values={formData} onChange={updateField} errors={errors} />

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>Previous</span>
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#31747d] text-white text-xs font-bold hover:bg-[#275e65] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {submitting ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                <span>{isExistingCustomer ? 'Submit Deal' : 'Submit Account'}</span>
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
};

export default AccountCreate;
