import { useCallback, useEffect, useState } from 'react';
import { listMyFiles } from '../api/transfers';

export default function useTransferHistory({ interval = 3000, onUnauthorized } = {}) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setFiles(await listMyFiles());
    } catch (error) {
      if (error?.response?.status === 401) onUnauthorized?.();
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, interval);
    return () => clearInterval(id);
  }, [refresh, interval]);

  return { files, loading, refresh };
}
