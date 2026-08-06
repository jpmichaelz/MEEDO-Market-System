import SystemLogo from '@/pages/Landing-Page/SystemLogo';

export interface LoadingStateProps {
    isLoading: boolean;
    message?: string;
    className?: string;
    size?: 'small' | 'medium' | 'large';
}

/**
 * Reusable Loading State Component matching Login loading style
 */
export const LoadingState: React.FC<LoadingStateProps> = ({
    isLoading,
    message = 'Loading...',
    className = '',
}) => {
    if (!isLoading) return null;

    return (
        <div
            className={`fixed inset-0 z-[100] flex items-center justify-center bg-white/95 dark:bg-gray-900/95 backdrop-blur-md animate-in fade-in duration-200 ${className}`}
        >
            <div className="flex flex-col items-center gap-6 animate-in zoom-in-95 duration-300 max-w-sm px-6 text-center">
                {/* Logo */}
                <div className="relative z-10 scale-110 mb-2">
                    <SystemLogo />
                </div>

                {/* Modern Circle Loader (3-dot bounce) */}
                <div className="flex items-center gap-2 my-2">
                    <div
                        className="h-3 w-3 rounded-full bg-blue-600 animate-bounce"
                        style={{ animationDelay: '0ms' }}
                    />
                    <div
                        className="h-3 w-3 rounded-full bg-blue-600 animate-bounce"
                        style={{ animationDelay: '150ms' }}
                    />
                    <div
                        className="h-3 w-3 rounded-full bg-blue-600 animate-bounce"
                        style={{ animationDelay: '300ms' }}
                    />
                </div>

                {/* Loading Text */}
                <div className="space-y-1">
                    <p className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                        {message}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Please wait a moment
                    </p>
                </div>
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
