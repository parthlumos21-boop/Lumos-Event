import { useCallback, useEffect, useState } from 'react';
import quotationApi from '../services/quotationApi';

const EMPTY_FORM = {
  quotationDate: '',
  accountName: '',
  projectName: '',
  contactPerson: '',
  productGroup: '',
  productName: '',
  hsnCode: '',
  currentRevision: 'R0',
  quotationNo: '',
  validUntil: '',
  organizationName: '',
  organizationAddress: '',
  organizationEmail: '',
  organizationPhone: '',
  orgGstin: '',
  orgStateCode: '',
  currency: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  clientContactPerson: '',
  clientEmail: '',
  clientPhone: '',
  clientGstin: '',
  clientStateCode: '',
  revisionReason: ''
};

export const useQuotation = ({ isOpen, mode, entityType, entityId, customerName, projectName }) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [revisionAmounts, setRevisionAmounts] = useState({});
  const [contextData, setContextData] = useState(null);
  const [loadingContext, setLoadingContext] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadContext = useCallback(async () => {
    if (!isOpen || !entityId) return;
    setLoadingContext(true);
    setError('');
    try {
      const ctx = await quotationApi.resolveContext({
        accountId: entityType === 'account' ? entityId : '',
        dealId: entityType === 'deal' ? entityId : '',
        quotationContext: entityType === 'deal' ? 'deal' : 'account'
      });
      setContextData(ctx);

      const saved = ctx?.savedRevisionAmounts || {};
      const nextAmounts = {};
      Object.keys(saved).forEach((k) => {
        nextAmounts[k] = String(saved[k]);
      });
      setRevisionAmounts(nextAmounts);

      if (mode === 'create') {
        const a = ctx?.autofill || {};
        const revCode = ctx?.currentRevisionCode || 'R0';
        const today = new Date().toISOString().slice(0, 10);
        setForm({
          ...EMPTY_FORM,
          quotationDate: today,
          accountName: a.companyName || customerName || '',
          projectName: a.projectName || projectName || '',
          contactPerson: a.contactPerson || '',
          productGroup: a.productGroup || '',
          productName: a.productName || '',
          hsnCode: a.hsn || '',
          currentRevision: revCode,
          quotationNo: ctx?.latestQuotationNumber || '',
          organizationName: a.ttaOrg || '',
          addressLine1: a.address || '',
          city: a.city || '',
          state: a.state || '',
          clientContactPerson: a.contactPerson || '',
          clientEmail: a.email || '',
          clientPhone: a.telephone || '',
          clientGstin: a.gstin || ''
        });
      }
    } catch {
      if (mode === 'create') {
        setForm((prev) => ({
          ...prev,
          quotationDate: prev.quotationDate || new Date().toISOString().slice(0, 10),
          accountName: customerName || '',
          projectName: projectName || ''
        }));
      }
    } finally {
      setLoadingContext(false);
    }
  }, [isOpen, mode, entityType, entityId, customerName, projectName]);

  useEffect(() => {
    loadContext();
  }, [loadContext]);

  const updateField = useCallback((key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  }, []);

  const updateRevisionAmount = useCallback((code, val) => {
    setRevisionAmounts((prev) => ({ ...prev, [code]: val }));
  }, []);

  const submitQuotation = useCallback(async () => {
    const hasExisting = Boolean(contextData?.latestQuotationId);
    if (hasExisting && !contextData?.nextRevisionAllowed) {
      setError('This quotation is Approved and permanently locked. No further revisions are allowed.');
      return null;
    }

    const activeCode = hasExisting ? contextData.nextRevisionCode : 'R0';
    const rawAmt = revisionAmounts[activeCode];
    const hasNumericAmt = rawAmt !== undefined && rawAmt !== null && String(rawAmt).trim() !== '';
    const numericAmount = hasNumericAmt ? Number(rawAmt) : undefined;

    if (hasNumericAmt && (Number.isNaN(numericAmount) || numericAmount < 0)) {
      setError('Revision amount must be a valid non-negative number.');
      return null;
    }

    setSaving(true);
    setError('');
    try {
      if (hasExisting && contextData?.latestQuotationId) {
        const created = await quotationApi.createRevision(contextData.latestQuotationId, {
          revisionCode: activeCode,
          revisionAmount: numericAmount,
          revisionReason: form.revisionReason || undefined,
          validUntil: form.validUntil || undefined,
          metadata: form
        });
        await loadContext();
        return created;
      }

      const created = await quotationApi.create({
        entityType,
        entityId,
        accountId: entityType === 'account' ? entityId : undefined,
        dealId: entityType === 'deal' ? entityId : undefined,
        quotationContext: entityType === 'deal' ? 'deal' : 'account',
        quotationDate: form.quotationDate || undefined,
        validUntil: form.validUntil || undefined,
        customerName: form.accountName || customerName,
        projectName: form.projectName || projectName,
        contactPerson: form.contactPerson || undefined,
        productGroup: form.productGroup || undefined,
        productName: form.productName || undefined,
        hsnCode: form.hsnCode || undefined,
        ttaOrg: form.organizationName || undefined,
        currency: form.currency || undefined,
        revisionCode: 'R0',
        r0Amount: numericAmount,
        totalAmount: numericAmount,
        metadata: form
      });
      await loadContext();
      return created;
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save quotation.');
      return null;
    } finally {
      setSaving(false);
    }
  }, [
    contextData,
    revisionAmounts,
    form,
    entityType,
    entityId,
    customerName,
    projectName,
    loadContext
  ]);

  return {
    form,
    revisionAmounts,
    contextData,
    loadingContext,
    saving,
    error,
    updateField,
    updateRevisionAmount,
    submitQuotation,
    reloadContext: loadContext
  };
};

export default useQuotation;
