import React, { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import useAccountQuotations from '../hooks/useAccountQuotations';
import quotationApi from '../../../modules/crm/shared/services/quotationApi';
import QuotationTable from '../components/QuotationTable';

export const AccountQuotationsPage = ({ search, status, sortBy, sortDir, page }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [busyId, setBusyId] = useState('');
  const [actionError, setActionError] = useState('');

  const isAdminRoute = location.pathname.startsWith('/admin');
  const baseRoute = isAdminRoute ? '/admin/sales/quotations' : '/sales/quotations';

  const { items, loading, error, reload } = useAccountQuotations({
    enabled: true,
    search,
    status,
    sortBy,
    sortDir,
    page,
    limit: 200
  });

  const handleOpenRevisions = (row) => {
    const qs = searchParams.toString();
    navigate(`${baseRoute}/account/${row.id}/revisions${qs ? `?${qs}` : ''}`);
  };

  const handleApprove = async (row) => {
    setBusyId(row.id);
    setActionError('');
    try {
      await quotationApi.approveRevision(row.id, row.id, 'Approved');
      await reload();
    } catch (err) {
      setActionError(err?.response?.data?.message || 'Failed to approve quotation.');
    } finally {
      setBusyId('');
    }
  };

  const handleReject = async (row) => {
    setBusyId(row.id);
    setActionError('');
    try {
      await quotationApi.rejectRevision(row.id, row.id, 'Rejected');
      await reload();
    } catch (err) {
      setActionError(err?.response?.data?.message || 'Failed to reject quotation.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <QuotationTable
      items={items}
      loading={loading}
      error={actionError || error}
      role={isAdminRoute ? 'admin' : 'user'}
      busyId={busyId}
      onApprove={handleApprove}
      onReject={handleReject}
      onOpenRevisions={handleOpenRevisions}
    />
  );
};

export default AccountQuotationsPage;
