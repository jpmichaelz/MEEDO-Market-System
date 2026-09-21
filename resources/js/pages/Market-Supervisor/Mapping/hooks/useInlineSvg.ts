import { useEffect, useState } from 'react';

interface UseInlineSvgResult {
    svgMarkup: string | null;
    isLoading: boolean;
    error: string | null;
}

/**
 * Fetches an SVG file from a URL and returns its raw markup.
 * Used to render SVG floor plans inline instead of via <object>,
 * eliminating the cross-document event isolation that broke drag/pan.
 */
export function useInlineSvg(url: string | null): UseInlineSvgResult {
    const [svgMarkup, setSvgMarkup] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!url) {
            setSvgMarkup(null);
            return;
        }

        let cancelled = false;
        setIsLoading(true);
        setError(null);
        setSvgMarkup(null);

        fetch(url)
            .then((res) => {
                if (!res.ok) throw new Error(`Failed to load map: ${res.status}`);
                return res.text();
            })
            .then((text) => {
                if (!cancelled) {
                    setSvgMarkup(text);
                    setIsLoading(false);
                }
            })
            .catch((err: unknown) => {
                if (!cancelled) {
                    setError(err instanceof Error ? err.message : 'Failed to load map');
                    setIsLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [url]);

    return { svgMarkup, isLoading, error };
}
