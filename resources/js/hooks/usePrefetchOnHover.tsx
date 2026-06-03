import { usePrefetchQuery } from './useApiData';
import { useEffect, useRef } from 'react';

export function usePrefetchOnHover<T>(
  queryKey: readonly unknown[],
  fetcher: () => Promise<T>
) {
  const { prefetch } = usePrefetchQuery();
  const ref = useRef<HTMLElement>(null);
  const hasPrefetched = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handlePrefetch = () => {
      if (!hasPrefetched.current) {
        prefetch(queryKey, fetcher);
        hasPrefetched.current = true;
      }
    };

    el.addEventListener('mouseenter', handlePrefetch);
    el.addEventListener('focus', handlePrefetch);

    return () => {
      el.removeEventListener('mouseenter', handlePrefetch);
      el.removeEventListener('focus', handlePrefetch);
    };
  }, [queryKey, fetcher, prefetch]);

  return ref;
}
