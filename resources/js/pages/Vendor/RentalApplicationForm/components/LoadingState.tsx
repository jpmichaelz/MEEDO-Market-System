import React from 'react';

export interface LoadingStateProps {
    isLoading: boolean;
    message?: string;
    className?: string;
    size?: 'small' | 'medium' | 'large';
}

/**
 * Reusable Loading State Component
 * Displays a loading spinner with optional message
 */
export const LoadingState: React.FC<LoadingStateProps> = ({
    isLoading,
    message = 'Loading...',
    className = '',
    size = 'medium',
}) => {
    if (!isLoading) return null;

    const sizeClasses = {
        small: 'h-6 w-6',
        medium: 'h-10 w-10',
        large: 'h-12 w-12',
    };

    const spinnerSize = {
        small: 'border-2',
        medium: 'border-3',
        large: 'border-4',
    };

    return (
        <div
            className={`absolute inset-0 z-50 flex items-center justify-center bg-white/90 backdrop-blur-sm ${className}`}
        >
            <div className="text-center p-6 bg-white rounded-xl shadow-lg">
                <div
                    className={`animate-spin rounded-full ${sizeClasses[size]} ${spinnerSize[size]} border-blue-600 border-t-transparent mx-auto mb-3`}
                ></div>
                <p className="text-sm text-gray-600 font-medium">{message}</p>
            </div>
        </div>
    );
};

export interface LoadingStateOverlayProps {
    isLoading: boolean;
    message?: string;
    className?: string;
    children: React.ReactNode;
}

/**
 * Loading State Overlay Component
 * Wraps children with loading overlay when loading
 */
export const LoadingStateOverlay: React.FC<LoadingStateOverlayProps> = ({
    isLoading,
    message = 'Loading...',
    className = '',
    children,
}) => {
    return (
        <div className={`relative ${className}`}>
            {children}
            <LoadingState isLoading={isLoading} message={message} />
        </div>
    );
};

export interface ErrorStateProps {
    error: string | null;
    onRetry?: () => void;
    className?: string;
}

/**
 * Error State Component
 * Displays error message with optional retry button
 */
export const ErrorState: React.FC<ErrorStateProps> = ({
    error,
    onRetry,
    className = '',
}) => {
    if (!error) return null;

    return (
        <div
            className={`absolute inset-0 z-50 flex items-center justify-center bg-white/90 backdrop-blur-sm ${className}`}
        >
            <div className="text-center p-6 bg-white rounded-xl shadow-lg max-w-sm mx-4">
                <div className="text-red-600 mb-3">
                    <svg
                        className="w-10 h-10 mx-auto"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                </div>
                <p className="text-sm text-gray-600 font-medium mb-4">
                    {error}
                </p>
                {onRetry && (
                    <button
                        onClick={onRetry}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Retry
                    </button>
                )}
            </div>
        </div>
    );
};

export interface LoadingAndErrorStateProps {
    isLoading: boolean;
    error: string | null;
    loadingMessage?: string;
    onRetry?: () => void;
    className?: string;
    children: React.ReactNode;
}

/**
 * Combined Loading and Error State Component
 * Handles both loading and error states in one component
 */
export const LoadingAndErrorState: React.FC<LoadingAndErrorStateProps> = ({
    isLoading,
    error,
    loadingMessage = 'Loading...',
    onRetry,
    className = '',
    children,
}) => {
    return (
        <div className={`relative ${className}`}>
            {children}
            <LoadingState isLoading={isLoading} message={loadingMessage} />
            <ErrorState error={error} onRetry={onRetry} />
        </div>
    );
};
