import React from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';

export interface LoadingStateProps {
    isLoading: boolean;
    message?: string;
    className?: string;
    size?: 'small' | 'medium' | 'large';
}

export interface ImportProgressDialogProps {
    isLoading: boolean;
    title?: string;
    description?: string;
    progress?: number;
    currentItem?: string;
    totalItems?: number;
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
        medium: 'h-12 w-12',
        large: 'h-16 w-16',
    };

    const spinnerSize = {
        small: 'border-2',
        medium: 'border-4',
        large: 'border-5',
    };

    return (
        <div
            className={`fixed inset-0 z-99999 flex items-center justify-center bg-white/95 dark:bg-slate-900/95 backdrop-blur-md ${className}`}
        >
            <div className="text-center p-8 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-700">
                <div
                    className={`animate-spin rounded-full ${sizeClasses[size]} ${spinnerSize[size]} border-blue-600 dark:border-blue-500 border-t-transparent mx-auto mb-4`}
                ></div>
                <p className="text-base font-semibold text-slate-700 dark:text-slate-200">{message}</p>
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

/**
 * Import Progress Dialog Component
 * Displays a centered modal with progress bar for import/validation processes
 */
export const ImportProgressDialog: React.FC<ImportProgressDialogProps> = ({
    isLoading,
    title = 'Importing Data',
    description = "Please don't close the app.",
    progress,
    currentItem,
    totalItems,
}) => {
    if (!isLoading) return null;

    return (
        <Dialog open={isLoading} onOpenChange={() => {}}>
            <DialogContent className="sm:max-w-[400px] p-6 border-none bg-white dark:bg-[#161B22] shadow-2xl ring-1 ring-black/5 dark:ring-white/5">
                <div className="text-center space-y-4">
                    <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 mx-auto mb-2">
                        <svg className="w-6 h-6 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                    </div>
                    <DialogTitle className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                        {title}
                    </DialogTitle>
                    <DialogDescription className="text-sm font-medium text-slate-500">
                        {description}
                    </DialogDescription>
                    
                    {/* Progress Bar */}
                    <div className="space-y-3">
                        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
                            <div 
                                className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-300"
                                style={{ width: `${progress ?? 0}%` }}
                            />
                        </div>
                        
                        <div className="flex items-center justify-between text-sm font-bold text-slate-600 dark:text-slate-400">
                            {progress !== undefined && (
                                <span>{Math.round(progress)}%</span>
                            )}
                            {currentItem && totalItems && (
                                <span>{currentItem} of {totalItems} records</span>
                            )}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};
