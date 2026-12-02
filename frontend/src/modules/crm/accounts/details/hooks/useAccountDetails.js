import { useState, useEffect, useCallback } from 'react';
import accountApi from '../../services/accountApi';
import crmSharedApi from '../../../shared/services/crmSharedApi';

export const useAccountDetails = (accountId) => {
  const [account, setAccount] = useState(null);
  const [linkedDeals, setLinkedDeals] = useState([]);
  const [activities, setActivities] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [userOptions, setUserOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingStage, setUpdatingStage] = useState(false);
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    if (!accountId) return;
    setLoading(true);
    setError('');
    try {
      const [acctRes, acts, quotes, rems, users] = await Promise.all([
        accountApi.getById(accountId),
        crmSharedApi.getActivities('account', accountId),
        crmSharedApi.getQuotations('account', accountId),
        crmSharedApi.getReminders({ entityType: 'account', entityId: accountId }),
        crmSharedApi.getUserOptions()
      ]);
      setAccount(acctRes.account);
      setLinkedDeals(acctRes.linkedDeals || []);
      setActivities(acts);
      setQuotations(quotes);
      setReminders(rems);
      setUserOptions(users);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load account details.');
    } finally {
      setLoading(false);
    }
  }, [accountId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const updateAccountStage = useCallback(
    async (nextStatus) => {
      if (!accountId || !nextStatus) return;
      setUpdatingStage(true);
      setError('');
      try {
        const updated = await accountApi.update(accountId, {
          status: nextStatus
        });
        setAccount(updated);
        const acts = await crmSharedApi.getActivities('account', accountId);
        setActivities(acts);
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to update account status.');
      } finally {
        setUpdatingStage(false);
      }
    },
    [accountId]
  );

  return {
    account,
    linkedDeals,
    activities,
    quotations,
    reminders,
    userOptions,
    loading,
    updatingStage,
    error,
    setError,
    reload: loadAll,
    updateAccountStage
  };
};

export default useAccountDetails;
