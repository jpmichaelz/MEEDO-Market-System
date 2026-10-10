import React, { useEffect } from 'react';

import { getEstablishmentDisplayName } from '@/consts/establishments';
import { useScrollbarCompensation } from '@/hooks/use-scrollbar-compensation';
import type { BulkEditFormData } from '../types';

interface BulkEditDrawerProps {
    isOpen: boolean;
    selectedCount: number;
    formData: BulkEditFormData;
    isSubmitting: boolean;
    submitError: string | null;
    submitSuccess: boolean;
    establishments: string[];
    onClose: () => void;
    onFormChange: (
        field: keyof BulkEditFormData,
        value: string | number | undefined,
    ) => void;
    onSubmit: () => void;
}

export default function BulkEditDrawer({
    isOpen,
    selectedCount,
    formData,
    isSubmitting,
    submitError,
    submitSuccess,
    establishments,
    onClose,
    onFormChange,
    onSubmit,
}: BulkEditDrawerProps) {
    // Use proper scrollbar compensation instead of manual overflow handling
    useScrollbarCompensation(isOpen);

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };

        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen, onClose]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit();
    };

    return (
        <>
            {/* Overlay */}
            <div
                className={`fixed inset-0 bg-black/50 z-[9998] transition-opacity duration-300 ${
                    isOpen
                        ? 'opacity-100 pointer-events-auto'
                        : 'opacity-0 pointer-events-none'
                }`}
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Drawer */}
            <div
                className={`
                fixed z-[9999] bg-white dark:bg-gray-800 shadow-2xl
                transition-transform duration-400 ease-out
                transform-gpu
                w-full sm:w-[400px] md:w-[450px]
                max-h-full
                flex flex-col
                bottom-0 right-0
                sm:top-0 sm:bottom-0
                rounded-t-2xl sm:rounded-t-none sm:rounded-l-2xl
                will-change-transform
                ${isOpen ? 'translate-x-0' : 'translate-x-full'}
            `}
                style={{
                    transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
                    transition:
                        'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                }}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-blue-200 dark:border-blue-800 bg-gradient-to-r from-blue-500 to-blue-600 dark:from-blue-900 dark:to-blue-800 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/20 dark:bg-white/10 backdrop-blur-sm rounded-lg flex items-center justify-center border border-white/30 dark:border-white/20">
                            <svg
                                className="w-5 h-5 text-white"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                />
                            </svg>
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-white">
                                Bulk Edit Stalls
                            </h2>
                            <p className="text-sm text-blue-100 dark:text-blue-200">
                                Editing {selectedCount} selected stall
                                {selectedCount !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg bg-white/10 hover:bg-white/20 dark:bg-white/5 dark:hover:bg-white/10 transition-all duration-200 backdrop-blur-sm border border-white/20"
                        aria-label="Close drawer"
                    >
                        <svg
                            className="w-5 h-5 text-white/80 hover:text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    {/* Rental Rate */}
                    <div>
                        <label
                            htmlFor="bulk-rental-rate"
                            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                        >
                            Monthly Rental Rate (₱)
                        </label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-bold">
                                ₱
                            </span>
                            <input
                                id="bulk-rental-rate"
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="Leave unchanged"
                                value={formData.rental_rate || ''}
                                onChange={(e) =>
                                    onFormChange(
                                        'rental_rate',
                                        e.target.value
                                            ? parseFloat(e.target.value)
                                            : undefined,
                                    )
                                }
                                className="w-full pl-8 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white font-mono"
                            />
                        </div>
                        {/* Quick Presets */}
                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Presets:
                            </span>
                            {[600, 800, 1200, 1500, 1800, 2000, 2500, 3000].map(
                                (preset) => {
                                    const isActive =
                                        formData.rental_rate === preset;
                                    return (
                                        <button
                                            key={preset}
                                            type="button"
                                            onClick={() =>
                                                onFormChange(
                                                    'rental_rate',
                                                    preset,
                                                )
                                            }
                                            className={`px-2 py-0.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                                                isActive
                                                    ? 'bg-blue-600 text-white border-blue-600 shadow-2xs scale-102'
                                                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:border-blue-300 hover:text-blue-600'
                                            }`}
                                        >
                                            ₱{preset.toLocaleString()}
                                        </button>
                                    );
                                },
                            )}
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                            Leave empty to keep current rates unchanged.
                        </p>
                    </div>

                    {/* Status */}
                    <div>
                        <label
                            htmlFor="bulk-status"
                            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                        >
                            Status
                        </label>
                        <select
                            id="bulk-status"
                            value={formData.status}
                            onChange={(e) =>
                                onFormChange('status', e.target.value)
                            }
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="available">Available</option>
                            <option value="occupied">Occupied</option>
                            <option value="maintenance">
                                Under Maintenance
                            </option>
                        </select>
                    </div>

                    {/* Establishment */}
                    <div>
                        <label
                            htmlFor="bulk-establishment"
                            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                        >
                            Establishment
                        </label>
                        <select
                            id="bulk-establishment"
                            value={formData.establishment}
                            onChange={(e) =>
                                onFormChange('establishment', e.target.value)
                            }
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="">Select establishment...</option>
                            {establishments.map((establishment) => (
                                <option
                                    key={establishment}
                                    value={establishment}
                                >
                                    {getEstablishmentDisplayName(establishment)}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Success Message */}
                    {submitSuccess && (
                        <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                            <div className="flex items-center gap-2">
                                <svg
                                    className="w-5 h-5 text-green-600 dark:text-green-400"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                                <p className="text-sm font-medium text-green-800 dark:text-green-200">
                                    Successfully updated {selectedCount} stall
                                    {selectedCount !== 1 ? 's' : ''}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Error Message */}
                    {submitError && (
                        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                            <div className="flex items-center gap-2">
                                <svg
                                    className="w-5 h-5 text-red-600 dark:text-red-400"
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
                                <p className="text-sm font-medium text-red-800 dark:text-red-200">
                                    {submitError}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting || selectedCount === 0}
                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isSubmitting ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    Updating...
                                </>
                            ) : (
                                <>
                                    <svg
                                        className="w-4 h-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M5 13l4 4L19 7"
                                        />
                                    </svg>
                                    Update {selectedCount} Stall
                                    {selectedCount !== 1 ? 's' : ''}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}
