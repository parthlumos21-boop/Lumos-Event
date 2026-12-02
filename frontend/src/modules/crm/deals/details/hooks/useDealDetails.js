import { useState, useEffect, useCallback } from 'react';
import dealApi from '../../services/dealApi';
import crmSharedApi from '../../../shared/services/crmSharedApi';

export const useDealDetails = (dealId) => {
  const [deal, setDeal] = useState(null);
  const [linkedAccount, setLinkedAccount] = useState(null);
  const [activities, setActivities] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [userOptions, setUserOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingStage, setUpdatingStage] = useState(false);
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    if (!dealId) return;
    setLoading(true);
    setError('');
    try {
      const [dealRes, acts, quotes, rems, users] = await Promise.all([
        dealApi.getById(dealId),
        crmSharedApi.getActivities('deal', dealId),
        crmSharedApi.getQuotations('deal', dealId),
        crmSharedApi.getReminders({ entityType: 'deal', entityId: dealId }),
        crmSharedApi.getUserOptions()
      ]);
      setDeal(dealRes.deal);
      setLinkedAccount(dealRes.linkedAccount || null);
      setActivities(acts);
      setQuotations(quotes);
      setReminders(rems);
      setUserOptions(users);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load deal details.');
    } finally {
      setLoading(false);
    }
  }, [dealId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const updateDealStage = useCallback(
    async (nextStatus) => {
      if (!dealId || !nextStatus) return;
      setUpdatingStage(true);
      setError('');
      try {
        const updated = await dealApi.update(dealId, {
          status: nextStatus
        });
        setDeal(updated);
        const acts = await crmSharedApi.getActivities('deal', dealId);
        setActivities(acts);
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to update deal status.');
      } finally {
        setUpdatingStage(false);
      }
    },
    [dealId]
  );

  return {
    deal,
    linkedAccount,
    activities,
    quotations,
    reminders,
    userOptions,
    loading,
    updatingStage,
    error,
    reload: loadAll,
    updateDealStage
  };
};

export default useDealDetails;
