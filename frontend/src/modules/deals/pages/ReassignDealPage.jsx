import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import CRMHeader from '../../crm/shared/components/CRMHeader';
import dealService from '../services/dealService';
import { ReassignDealFormBody } from '../modals/ReassignDealModal';

export const ReassignDealPage = ({ portal = 'admin' }) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const dealId = params.get('dealId');
  const fallbackReturn = portal === 'admin' ? '/admin/deals/search' : '/deals/search';
  const returnTo = params.get('returnTo') || fallbackReturn;

  const [deal, setDeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!dealId) {
      setError('Missing dealId query parameter.');
      setLoading(false);
      return;
    }
    setLoading(true);
    dealService
      .getById(dealId)
      .then((res) => setDeal(res?.deal || res?.data || null))
      .catch(() => setError('Failed to load deal details.'))
      .finally(() => setLoading(false));
  }, [dealId]);

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4 pb-8 font-sans">
      <CRMHeader
        title="Re-Assign Deal"
        subtitle={deal?.dealNumber ? `Deal No: ${deal.dealNumber}` : 'Transfer deal ownership & reminder'}
      />
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80">
        {loading ? (
          <div className="py-10 text-center text-xs text-gray-500">Loading deal...</div>
        ) : error || !deal ? (
          <div className="py-8 text-center text-xs text-red-600">{error || 'Deal not found.'}</div>
        ) : (
          <ReassignDealFormBody
            deal={deal}
            onClose={() => navigate(returnTo)}
            onReassigned={() => navigate(returnTo)}
          />
        )}
      </div>
    </div>
  );
};

export default ReassignDealPage;
