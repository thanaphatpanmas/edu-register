import { useCallback, useEffect, useState } from 'react';

import logger from '@/lib/logger';

type FetchFunction<T> = () => Promise<T>;

const useAx = <T>(fn: FetchFunction<T>) => {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fn();
      setData(response);
    } catch (err) {
      setError(
        err instanceof Error ? err : new Error('An unknown error occurred'),
      );
      logger({ object: err }, '[USE-AX] useAx');
    } finally {
      setIsLoading(false);
    }
  }, [fn]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch: fetchData };
};

export default useAx;
