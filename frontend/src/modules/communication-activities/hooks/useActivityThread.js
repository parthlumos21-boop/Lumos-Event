import { useCallback, useEffect, useState } from 'react';
import communicationActivityApi from '../services/communicationActivityApi';

export function useActivityThread(activityId) {
  const [root, setRoot] = useState(null);
  const [replies, setReplies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const loadThread = useCallback(async () => {
    if (!activityId) return;
    try {
      setLoading(true);
      setError('');
      const res = await communicationActivityApi.getThread(activityId);
      setRoot(res?.root || null);
      setReplies(res?.replies || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load thread.');
    } finally {
      setLoading(false);
    }
  }, [activityId]);

  useEffect(() => {
    if (activityId) loadThread();
    else {
      setRoot(null);
      setReplies([]);
    }
  }, [activityId, loadThread]);

  const sendReply = async (content) => {
    const trimmed = content.trim();
    if (!trimmed || !activityId || sending) return false;
    try {
      setSending(true);
      setError('');
      const res = await communicationActivityApi.reply(activityId, trimmed);
      if (res?.item) {
        setReplies((prev) => [...prev, res.item]);
      }
      return true;
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to send reply.');
      return false;
    } finally {
      setSending(false);
    }
  };

  return { root, replies, loading, sending, error, sendReply };
}
