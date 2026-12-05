import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import quotationApi from '../../../modules/crm/shared/services/quotationApi';
import QuotationDocumentViewer from '../components/QuotationDocumentViewer';

export const QuotationViewerPage = ({ contextType = 'account' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const quotationId = searchParams.get('view') || '';
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isUserRoute = location.pathname.startsWith('/user');
  const isAdmin = String(user?.role || '').toLowerCase() === 'admin';

  const [quotation, setQuotation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyAction, setBusyAction] = useState('');

  const backRoute = isAdminRoute
    ? contextType === 'deal'
      ? '/admin/quotations/deals'
      : '/admin/quotations/accounts'
    : isUserRoute
      ? contextType === 'deal'
        ? '/user/quotations/deals'
        : '/user/quotations/accounts'
      : contextType === 'deal'
        ? '/quotations/deals'
        : '/quotations/accounts';

  const loadQuotation = useCallback(async () => {
    if (!quotationId) {
      setError('No quotation selected.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await quotationApi.getById(quotationId);
      setQuotation(data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load quotation details.');
    } finally {
      setLoading(false);
    }
  }, [quotationId]);

  useEffect(() => {
    loadQuotation();
  }, [loadQuotation]);

  const handleBack = () => {
    navigate(backRoute);
  };

  const handleApprove = async () => {
    if (!quotation) return;
    setBusyAction('approve');
    setError('');
    try {
      await quotationApi.approveRevision(quotation.id, quotation.id, 'Approved');
      await loadQuotation();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to approve quotation.');
    } finally {
      setBusyAction('');
    }
  };

  const handleDelete = async () => {
    if (!quotation || !isAdmin) return;
    setBusyAction('delete');
    setError('');
    try {
      await quotationApi.remove(quotation.id);
      navigate(backRoute);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete quotation.');
    } finally {
      setBusyAction('');
    }
  };

  const handleDownloadPdf = async () => {
    if (!quotation) return;
    setBusyAction('pdf');
    setError('');
    try {
      await quotationApi.downloadPdf(quotation.id, quotation.quotationNumber);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to download quotation PDF.');
    } finally {
      setBusyAction('');
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto">
      <div className="bg-white border border-[#E1E7EF] rounded-2xl shadow-xs p-4 sm:p-6 space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-10 text-center text-xs text-gray-500">
            Loading quotation details...
          </div>
        ) : (
          <QuotationDocumentViewer
            quotation={quotation}
            isAdmin={isAdmin}
            busyAction={busyAction}
            onBack={handleBack}
            onApprove={handleApprove}
            onDelete={handleDelete}
            onDownloadPdf={handleDownloadPdf}
          />
        )}
      </div>
    </div>
  );
};

export default QuotationViewerPage;
