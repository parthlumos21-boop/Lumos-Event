import { useState, useCallback } from 'react';
import accountApi from '../services/accountApi';
import dealApi from '../../deals/services/dealApi';

const todayStr = () => new Date().toISOString().split('T')[0];

export const INITIAL_CRM_FORM = {
  // Account Basic Details
  accountName: '',
  verticalName: '',
  accountOwner: '',
  accountOwnerEmail: '',
  ownerUserId: '',
  state: '',
  remark: '',
  address: '',
  accountDate: todayStr(),
  accountSource: '',
  customerName: '',
  consultantName: '',
  customerType: '',
  inquiryRefNo: '',
  inquiryRefDate: '',
  industryType: '',

  // Project Details
  dealDate: todayStr(),
  projectName: '',
  description: '',
  poValue: '',
  dealValue: '',
  customerRefNo: '',
  quotationStatus: '',
  dealType: '',
  dealOwner: '',
  dealOwnerEmail: '',
  pmcName: '',
  city: '',
  expectedClosureDate: '',
  probability: '',
  productCategory: '',
  customerRefDate: '',
  gstin: '',
  jobNo: '',
  orderStatus: '',

  // Contacts (Step 2)
  contactPerson: '',
  designation: '',
  contactEmail: '',
  contactMobile: '',
  secondaryPhone: ''
};

export const useAccountForm = () => {
  const [isExistingCustomer, setIsExistingCustomer] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(INITIAL_CRM_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const updateField = useCallback((key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: '' } : prev));
  }, []);

  const handleToggleExistingCustomer = useCallback((checked) => {
    setIsExistingCustomer(checked);
    setSelectedCustomer(null);
    setStep(1);
    setErrors({});
    setSubmitError('');
  }, []);

  const handleSelectCustomer = useCallback((customerItem) => {
    setSelectedCustomer(customerItem);
    const p = customerItem?.prefill || {};
    setFormData((prev) => ({
      ...prev,
      address: p.address || prev.address,
      city: p.city || prev.city,
      state: p.state || prev.state,
      productCategory: p.productCategory || prev.productCategory,
      consultantName: p.consultantName || prev.consultantName,
      pmcName: p.pmcName || prev.pmcName,
      gstin: p.gstin || prev.gstin,
      projectName: p.projectName || prev.projectName,
      dealType: p.dealType || prev.dealType,
      dealOwner: p.dealOwner || prev.dealOwner,
      contactPerson: p.contactPerson || prev.contactPerson,
      designation: p.designation || prev.designation,
      contactEmail: p.contactEmail || prev.contactEmail,
      contactMobile: p.contactMobile || prev.contactMobile,
      secondaryPhone: p.secondaryPhone || prev.secondaryPhone
    }));
    setErrors({});
  }, []);

  const validateStep1 = useCallback(() => {
    const nextErrors = {};
    const requireField = (key, label) => {
      if (!formData[key] || String(formData[key]).trim() === '') {
        nextErrors[key] = `${label} is required.`;
      }
    };

    if (isExistingCustomer) {
      if (!selectedCustomer) {
        nextErrors.selectedCustomer = 'Please select an existing customer.';
      }
    } else {
      requireField('accountName', 'Account Name');
      requireField('verticalName', 'Vertical Name');
      requireField('accountOwner', 'Account Owner');
      requireField('state', 'State');
      requireField('accountDate', 'Account Date');
      requireField('accountSource', 'Account Source');
      requireField('customerType', 'Customer Type');
      requireField('industryType', 'Industry Type');
    }

    // Project Details mandatory fields for both workflows
    requireField('dealDate', 'Deal Date');
    requireField('projectName', 'Project Name');
    requireField('dealType', 'Deal Type');
    requireField('dealOwner', 'Deal Owner');
    requireField('expectedClosureDate', 'Expected Closure Date');
    requireField('productCategory', 'Product Category');

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }, [formData, isExistingCustomer, selectedCustomer]);

  const validateStep2 = useCallback(() => {
    const nextErrors = {};
    const digits = String(formData.contactMobile || '').replace(/\D/g, '');
    if (!digits) {
      nextErrors.contactMobile = 'Contact Mobile is required.';
    } else if (digits.length < 10) {
      nextErrors.contactMobile = 'Contact Mobile must be at least 10 digits.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }, [formData.contactMobile]);

  const submitWizard = useCallback(async () => {
    if (!validateStep2()) return null;
    setSubmitting(true);
    setSubmitError('');

    try {
      if (isExistingCustomer) {
        // Save ONLY to MongoDB `deals` collection
        const createdDeal = await dealApi.create({
          ...formData,
          sourceType: selectedCustomer.sourceType,
          sourceId: selectedCustomer.sourceId
        });
        return { type: 'deal', record: createdDeal };
      }
      // Save ONLY to MongoDB `leads` collection
      const createdAccount = await accountApi.create(formData);
      return { type: 'account', record: createdAccount };
    } catch (err) {
      setSubmitError(err?.response?.data?.message || 'Submission failed. Please try again.');
      return null;
    } finally {
      setSubmitting(false);
    }
  }, [formData, isExistingCustomer, selectedCustomer, validateStep2]);

  return {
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
  };
};

export default useAccountForm;
