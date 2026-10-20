import { useState } from 'react';

import {
    getStallFormHeaderTheme,
    getStallFormStatusTheme,
    getStallSvgColors,
} from '@/consts/color';
import { formatEstablishment, hasContent } from '../../../../utils/stringUtils';
import type { StallFormData } from '../Handler/StallActionsHandler';
import type { Section, Stall } from '../types';
import UpdateConfirmation from './dialogs/UpdateConfirmation';

interface DrawerFormProps {
    stall: Stall | null;
    formData: StallFormData;
    isFetchingStall: boolean;
    isSubmitting: boolean;
    submitError: string | null;
    submitSuccess: boolean;
    occupiedStalls: string[];
    availableEstablishments: string[];
    currentEstablishment: string;
    sections: Section[];
    onClose: () => void;
    onFormChange: (
        field: keyof StallFormData,
        value: string | number | undefined,
    ) => void;
    onSubmit: () => void;
}

export default function DrawerForm({
    stall,
    formData,
    isFetchingStall,
    isSubmitting,
    submitError,
    submitSuccess,
    occupiedStalls,
    availableEstablishments,
    currentEstablishment,
    sections,
    onClose,
    onFormChange,
    onSubmit,
}: DrawerFormProps) {
    const [showUpdateConfirmation, setShowUpdateConfirmation] = useState(false);

    const isOccupied = occupiedStalls.includes(stall?.svg_cell_id || '');
    const isEditMode = !!stall;
    const resolvedStatus = isOccupied ? 'occupied' : formData.status;
    const stallStatus = getStallFormStatusTheme(resolvedStatus, {
        notAssigned: !stall,
    });
    const headerTheme = getStallFormHeaderTheme(isEditMode, stallStatus);
    const indicatorColors = !stall
        ? getStallSvgColors('unassigned')
        : getStallSvgColors(resolvedStatus);

    // Simplified form validation
    const isFormValid = (() => {
        // Check required fields
        if (!hasContent(formData.stall_number)) return false;
        if (!hasContent(formData.establishment)) return false;

        // Check section requirement for public_market
        const isPublicMarket =
            formData.establishment === 'public_market' ||
            currentEstablishment === 'public_market';
        if (isPublicMarket && !formData.section_id) return false;

        // Check rental rate - allow 0, undefined, or positive numbers
        const rate = formData.rental_rate;
        if (rate !== undefined && rate !== null && rate !== 0) {
            const numRate = Number(rate);
            if (isNaN(numRate) || numRate < 0) return false;
        }

        return true;
    })();

    // Enable button if form is valid (for both create and edit modes)
    const canSubmit = isFormValid;

    return (
        <div className="flex flex-col h-full animate-slideIn">
            {/* Header */}
            <div
                className={`flex items-center justify-between p-4 border-b ${headerTheme.borderClass} ${headerTheme.background} animate-fadeInDown transition-all duration-300`}
            >
                <div className="flex items-center gap-3">
                    {/* Status Indicator */}
                    <div className="relative">
                        <div
                            className="w-4 h-4 rounded-full animate-pulse"
                            style={{
                                background: indicatorColors.fill,
                                border: `2px solid ${indicatorColors.stroke}`,
                            }}
                        />
                        <span
                            className={`absolute inset-0 rounded-full opacity-30 animate-ping ${stallStatus.pingClass}`}
                        />
                    </div>

                    {/* Title + Subtitle */}
                    <div>
                        <h2
                            className={`text-lg font-bold ${headerTheme.title}`}
                        >
                            {!stall
                                ? 'Stall Not Assigned Yet'
                                : isEditMode
                                  ? 'Edit Stall'
                                  : 'Assign Stall'}
                        </h2>

                        <p
                            className={`text-sm uppercase tracking-wider ${headerTheme.subtitle}`}
                        >
                            {hasContent(formData.establishment)
                                ? formatEstablishment(formData.establishment)
                                : currentEstablishment !== 'all'
                                  ? formatEstablishment(currentEstablishment)
                                  : 'Select establishment'}
                        </p>
                    </div>
                </div>

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className={`p-2 rounded-lg transition-colors ${stallStatus.hoverCloseClass}`}
                    aria-label="Close drawer"
                >
                    <svg
                        className={`w-5 h-5 ${stallStatus.subtitle}`}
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

            {/* Content */}
            <div
                className={`flex-1 overflow-y-auto p-4 space-y-6 ${!isEditMode ? 'animate-fadeIn' : ''}`}
                style={{ animationDelay: !isEditMode ? '0.1s' : undefined }}
            >
                {/* Loading state */}
                {isFetchingStall && (
                    <div className="flex flex-1 items-center justify-center">
                        <div className="text-center">
                            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Loading stall data...
                            </p>
                        </div>
                    </div>
                )}

                {/* Success message */}
                {submitSuccess && (
                    <div className="rounded border border-green-400 bg-green-100 dark:bg-green-900/20 p-3 text-sm text-green-700 dark:text-green-300">
                        Stall {isEditMode ? 'updated' : 'assigned'}{' '}
                        successfully!
                    </div>
                )}

                {/* Error message */}
                {submitError && (
                    <div className="rounded border border-red-400 bg-red-100 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-300">
                        {submitError}
                    </div>
                )}

                {/* Form */}
                {!isFetchingStall && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label
                                    htmlFor="drawer_stall_number"
                                    className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-300"
                                >
                                    Stall Number{' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                <input
                                    id="drawer_stall_number"
                                    type="text"
                                    value={formData.stall_number}
                                    onChange={(e) =>
                                        onFormChange(
                                            'stall_number',
                                            e.target.value,
                                        )
                                    }
                                    className="w-full rounded border border-gray-500 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-400 dark:bg-gray-700 dark:text-white"
                                    placeholder={
                                        formData.establishment ===
                                        'public_gymnasium'
                                            ? 'e.g., GYM-001'
                                            : formData.establishment ===
                                                    'lambago_cafe' ||
                                                formData.establishment ===
                                                    'lambago_cafe_barangay_6' ||
                                                formData.establishment ===
                                                    'lambago_cafe_barangay_3'
                                              ? 'e.g., Lambago-001'
                                              : formData.establishment ===
                                                  'public_market'
                                                ? 'e.g., PM-001'
                                                : formData.establishment ===
                                                    'bus_terminal'
                                                  ? 'e.g., BT-001'
                                                  : formData.establishment ===
                                                      'memory_square'
                                                    ? 'e.g., MS-001'
                                                    : 'e.g., GYM-001'
                                    }
                                    title="Enter stall number with prefix (e.g., Lambago-001)"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="drawer_stall_title"
                                    className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-300"
                                >
                                    Title / Label{' '}
                                    <span className="text-xs font-normal text-gray-500 dark:text-gray-400">
                                        (Optional)
                                    </span>
                                </label>
                                <input
                                    id="drawer_stall_title"
                                    type="text"
                                    value={formData.title ?? ''}
                                    onChange={(e) =>
                                        onFormChange(
                                            'title',
                                            e.target.value,
                                        )
                                    }
                                    className="w-full rounded border border-gray-500 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-400 dark:bg-gray-700 dark:text-white"
                                    placeholder="e.g., Sub Office, Storage"
                                    title="Custom display title for this stall or room"
                                    maxLength={150}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="drawer_stall_status"
                                    className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-300"
                                >
                                    Status
                                </label>
                                <select
                                    id="drawer_stall_status"
                                    value={formData.status}
                                    onChange={(e) =>
                                        onFormChange('status', e.target.value)
                                    }
                                    className="w-full rounded border border-gray-500 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-400 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="available">Available</option>
                                    <option value="occupied">Occupied</option>
                                    <option value="reserved">Reserved</option>
                                    <option value="maintenance">
                                        Maintenance
                                    </option>
                                </select>
                            </div>

                            <div>
                                <label
                                    htmlFor="drawer_stall_rental_rate"
                                    className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-300"
                                >
                                    Monthly Rate (PHP)
                                </label>
                                <input
                                    id="drawer_stall_rental_rate"
                                    type="number"
                                    value={
                                        formData.rental_rate === 0
                                            ? '0'
                                            : (formData.rental_rate ?? '')
                                    }
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        if (value === '') {
                                            onFormChange('rental_rate', 0);
                                        } else {
                                            const parsed = parseFloat(value);
                                            onFormChange(
                                                'rental_rate',
                                                isNaN(parsed) ? 0 : parsed,
                                            );
                                        }
                                    }}
                                    className="w-full rounded border border-gray-500 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-400 dark:bg-gray-700 dark:text-white font-mono"
                                    placeholder="0.01"
                                    min="0.01"
                                    step="0.01"
                                />
                                {/* Quick Preset Chips */}
                                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                        Presets:
                                    </span>
                                    {[600, 800, 1200, 1500, 1800, 2000, 2500, 3000].map((preset) => {
                                        const isActive = formData.rental_rate === preset;
                                        return (
                                            <button
                                                key={preset}
                                                type="button"
                                                onClick={() => onFormChange('rental_rate', preset)}
                                                className={`px-2 py-0.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                                                    isActive
                                                        ? 'bg-blue-600 text-white border-blue-600 shadow-2xs scale-102'
                                                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:border-blue-300 hover:text-blue-600'
                                                }`}
                                            >
                                                ₱{preset.toLocaleString()}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="drawer_stall_establishment"
                                    className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-300"
                                >
                                    Establishment{' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                {isEditMode ? (
                                    // Read-only display in edit mode
                                    <div
                                        id="drawer_stall_establishment"
                                        className="w-full rounded border border-gray-300 px-3 py-2 text-sm bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300 cursor-not-allowed"
                                    >
                                        {hasContent(formData.establishment)
                                            ? formatEstablishment(
                                                  formData.establishment,
                                              ).replace(/\b\w/g, (l: string) =>
                                                  l.toUpperCase(),
                                              )
                                            : 'Loading...'}
                                    </div>
                                ) : (
                                    // Editable select in create mode
                                    <select
                                        id="drawer_stall_establishment"
                                        value={formData.establishment}
                                        onChange={(e) =>
                                            onFormChange(
                                                'establishment',
                                                e.target.value,
                                            )
                                        }
                                        className="w-full rounded border border-gray-500 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-400 dark:bg-gray-700 dark:text-white"
                                    >
                                        <option value="">Select</option>
                                        {currentEstablishment === 'all' ? (
                                            // Show all establishments when filter is "all"
                                            availableEstablishments.map(
                                                (establishment: string) => (
                                                    <option
                                                        key={establishment}
                                                        value={establishment}
                                                    >
                                                        {formatEstablishment(
                                                            establishment,
                                                        ).replace(
                                                            /\b\w/g,
                                                            (l: string) =>
                                                                l.toUpperCase(),
                                                        )}
                                                    </option>
                                                ),
                                            )
                                        ) : (
                                            // Show only the current establishment when filter is specific
                                            <option
                                                value={currentEstablishment}
                                            >
                                                {formatEstablishment(
                                                    currentEstablishment,
                                                ).replace(
                                                    /\b\w/g,
                                                    (l: string) =>
                                                        l.toUpperCase(),
                                                )}
                                            </option>
                                        )}
                                    </select>
                                )}
                            </div>

                            {(formData.establishment === 'public_market' ||
                                currentEstablishment === 'public_market') && (
                                <div className="col-span-2">
                                    <label
                                        htmlFor="drawer_stall_section_id"
                                        className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-300"
                                    >
                                        Section{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        id="drawer_stall_section_id"
                                        value={formData.section_id || ''}
                                        onChange={(e) =>
                                            onFormChange(
                                                'section_id',
                                                e.target.value
                                                    ? parseInt(e.target.value)
                                                    : undefined,
                                            )
                                        }
                                        className="w-full rounded border border-gray-500 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-400 dark:bg-gray-700 dark:text-white"
                                    >
                                        <option value="">Select Section</option>
                                        {sections.map((section) => (
                                            <option
                                                key={section.section_id}
                                                value={section.section_id}
                                            >
                                                {section.section_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>

                        {/* Existing stall info if in edit mode */}
                        {isEditMode && stall && (
                            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                                <h3 className="mb-3 text-sm font-bold text-gray-700 dark:text-gray-300">
                                    Current Information
                                </h3>
                                <div className="space-y-2">
                                    {stall.vendor && (
                                        <div className="rounded border border-gray-200 bg-white dark:border-gray-600 dark:bg-gray-700 p-3">
                                            <p className="text-xs font-bold uppercase text-gray-500 dark:text-gray-400">
                                                Vendor
                                            </p>
                                            <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                                {stall.vendor.name}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-800">
                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 px-8 py-2 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-all duration-200 text-base font-semibold shadow-md hover:shadow-lg transform hover:scale-103 hover:cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => {
                            if (isEditMode) {
                                setShowUpdateConfirmation(true);
                            } else {
                                onSubmit();
                            }
                        }}
                        disabled={!canSubmit || isSubmitting || isFetchingStall}
                        className="flex-1 px-8 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 text-base font-semibold shadow-md hover:shadow-lg transform hover:scale-103 hover:cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 disabled:transform-none disabled:shadow-none"
                    >
                        {isSubmitting
                            ? 'Saving...'
                            : isEditMode
                              ? 'Update'
                              : 'Assign'}
                    </button>
                </div>
            </div>

            {/* Update Confirmation Dialog */}
            <UpdateConfirmation
                open={showUpdateConfirmation}
                onOpenChange={setShowUpdateConfirmation}
                onConfirm={onSubmit}
                formData={formData}
                originalData={
                    stall
                        ? {
                              stall_number: stall.stall_number,
                              status:
                                  stall.status === 'missed_payments'
                                      ? 'occupied'
                                      : stall.status,
                              rental_rate: stall.rental_rate || 0,
                              establishment: stall.establishment,
                              section_id: stall.section_id,
                          }
                        : formData
                }
                isLoading={isSubmitting}
            />
        </div>
    );
}
