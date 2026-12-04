import { useCallback, useState } from 'react';
import remarkApi from '../services/remarkApi';
import { validateRemarkPayload } from '../utils/remarkValidation';

export const useCreateRemark = () => {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const createRemark = useCallback(async (payload) => {
    const validationErr = validateRemarkPayload(payload);
    if (validationErr) {
      setError(validationErr);
      return null;
    }

    setSaving(true);
    setError('');
    try {
      const created = await remarkApi.create({
        ...payload,
        content: String(payload.content || '').trim()
      });
      return created;
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save remark.');
      return null;
    } finally {
      setSaving(false);
    }
  }, []);

  return { createRemark, saving, error, setError };
};

export default useCreateRemark;
