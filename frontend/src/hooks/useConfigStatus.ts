import { useState, useEffect, useCallback } from 'react';
import type { ConfigStatus } from '../types';
import { draftroomApi } from '../services/api';

export function useConfigStatus() {
  const [status, setStatus] = useState<ConfigStatus | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await draftroomApi.getConfigStatus();
      setStatus(data);
    } catch (err: any) {
      setError(err.message || 'Failed to check backend configuration status.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  return { status, loading, error, refresh: fetchStatus };
}
