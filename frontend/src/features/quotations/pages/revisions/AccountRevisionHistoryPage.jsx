import React, { useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import useAccountRevisionHistory from '../../hooks/useAccountRevisionHistory';
import quotationApi from '../../../../modules/crm/shared/services/quotationApi';
import RevisionSummary from '../../components/revisions/RevisionSummary';
import RevisionHistoryTable from '../../components/revisions/RevisionHistoryTable';

export const AccountRevisionHistoryPage = () => {
  const { quotationId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [busyId, setBusyId] = useState('');
  const [actionError, setActionError] = useState('');
  const { history, loading, error, reload } = useAccountRevisionHistory(quotationId);

  const baseRoute = location.pathname.startsWith('/admin')
    ? '/admin/sales/quotations'
    : '/sales/quotations';

  const handleBack = () => {
    const params = new URLSearchParams(searchParams);
    params.set('tab', 'account');
    navigate(`${baseRoute}?${params.toString()}`);
  };

  const handleApprove = async (rev) => {
    setBusyId(rev.id);
    setActionError('');
    try {
      await quotationApi.approveRevision(rev.quotationId, rev.id, 'Approved');
      await reload();
    } catch (err) {
      setActionError(err?.response?.data?.message || 'Failed to approve revision.');
    } finally {
      setBusyId('');
    }
  };

  const handleReject = async (rev) => {
    setBusyId(rev.id);
    setActionError('');
    try {
      await quotationApi.rejectRevision(rev.quotationId, rev.id, 'Rejected');
      await reload();
    } catch (err) {
      setActionError(err?.response?.data?.message || 'Failed to reject revision.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="w-full space-y-5 pb-10 font-sans">
      <button
        type="button"
        onClick={handleBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#31747d] hover:underline cursor-pointer"
      >
        <ArrowLeft size={14} />
        <span>Back to Quotations</span>
      </button>

      {actionError && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-xs text-gray-400">
          Loading Account revision history...
        </div>
      ) : error ? (
        <div className="bg-white border border-rose-200 rounded-2xl p-6 text-center text-xs text-rose-600">
          {error}
        </div>
      ) : (
        <>
          <RevisionSummary history={history} />
          <RevisionHistoryTable
            revisions={history?.revisions || []}
            currency={history?.currency || 'INR'}
            busyId={busyId}
            onApprove={handleApprove}
            onReject={handleReject}
          />
        </>
      )}
    </div>
  );
};

export default AccountRevisionHistoryPage;
