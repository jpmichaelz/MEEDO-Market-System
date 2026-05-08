import { useCallback, useEffect, useMemo, useState } from 'react';

export interface LoadingStateHandlerProps {
    onDataLoadStart?: () => void;
    onDataLoadComplete?: () => void;
    onSvgLoadStart?: () => void;
    onSvgLoadComplete?: () => void;
    onSvgProcessingStart?: () => void;
    onSvgProcessingComplete?: () => void;
}

export interface LoadingState {
    isLoading: boolean;
    isSvgLoaded: boolean;
    isSvgProcessed: boolean;
    isFullyLoaded: boolean;
    error: string | null;
}

export interface LoadingStateActions {
    startDataLoading: () => void;
    completeDataLoading: () => void;
    startSvgLoading: () => void;
    completeSvgLoading: () => void;
    startSvgProcessing: () => void;
    completeSvgProcessing: () => void;
    setError: (error: string | null) => void;
    clearError: () => void;
    resetLoadingStates: () => void;
}

/**
 * Custom hook to manage all loading states for complex operations
 * Handles data fetching, SVG loading, and SVG processing states
 */
export function useLoadingState(props: LoadingStateHandlerProps = {}): LoadingState & LoadingStateActions {
    // Destructure props to avoid useCallback dependency issues
    const {
        onDataLoadStart,
        onDataLoadComplete,
        onSvgLoadStart,
        onSvgLoadComplete,
        onSvgProcessingStart,
        onSvgProcessingComplete,
    } = props;

    // Individual loading states
    const [isLoading, setIsLoading] = useState(false);
    const [isSvgLoaded, setIsSvgLoaded] = useState(false);
    const [isSvgProcessed, setIsSvgProcessed] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Global loading timeout to prevent infinite loading
    useEffect(() => {
        const timeout = setTimeout(() => {
            // Check if SVG is actually rendered before forcing completion
            const svgObject = document.querySelector('object[data*="Public_Gymnasium_Floor_Plan.svg"]') as HTMLObjectElement;
            const svgDoc = svgObject?.contentDocument;
            const hasElements = svgDoc?.querySelectorAll('[data-cell-id]').length || 0;
            
            // Only force completion if SVG is rendered and has elements, or if no SVG is found
            if (svgDoc && hasElements > 0) {
                setIsSvgLoaded(true);
                setIsSvgProcessed(true);
            } else if (!svgDoc) {
                // If SVG document is not accessible, force completion anyway
                setIsSvgLoaded(true);
                setIsSvgProcessed(true);
            }
            // If SVG exists but has no elements, wait for normal processing
        }, 3000); // 3 second global timeout
        
        return () => clearTimeout(timeout);
    }, []); // Empty dependency array - run only once

    // Combined loading state - waits for all processes to complete
    const isFullyLoaded = useMemo(() => {
        return !isLoading && isSvgLoaded && isSvgProcessed;
    }, [isLoading, isSvgLoaded, isSvgProcessed]);

    // Data loading actions
    const startDataLoading = useCallback(() => {
        setIsLoading(true);
        setError(null);
        onDataLoadStart?.();
    }, [onDataLoadStart]);

    const completeDataLoading = useCallback(() => {
        setIsLoading(false);
        onDataLoadComplete?.();
    }, [onDataLoadComplete]);

    // SVG loading actions
    const startSvgLoading = useCallback(() => {
        setIsSvgLoaded(false);
        onSvgLoadStart?.();
    }, [onSvgLoadStart]);

    const completeSvgLoading = useCallback(() => {
        setIsSvgLoaded(true);
        onSvgLoadComplete?.();
    }, [onSvgLoadComplete]);

    // SVG processing actions
    const startSvgProcessing = useCallback(() => {
        setIsSvgProcessed(false);
        onSvgProcessingStart?.();
    }, [onSvgProcessingStart]);

    const completeSvgProcessing = useCallback(() => {
        setIsSvgProcessed(true);
        onSvgProcessingComplete?.();
    }, [onSvgProcessingComplete]);

    // Error handling
    const setErrorState = useCallback((newError: string | null) => {
        setError(newError);
    }, []);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    // Reset all loading states
    const resetLoadingStates = useCallback(() => {
        setIsLoading(false);
        setIsSvgLoaded(false);
        setIsSvgProcessed(false);
        setError(null);
    }, []);

    return {
        // State
        isLoading,
        isSvgLoaded,
        isSvgProcessed,
        isFullyLoaded,
        error,
        
        // Actions
        startDataLoading,
        completeDataLoading,
        startSvgLoading,
        completeSvgLoading,
        startSvgProcessing,
        completeSvgProcessing,
        setError: setErrorState,
        clearError,
        resetLoadingStates,
    };
}
