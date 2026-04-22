import type { StallFormData } from '../Handler/StallActionsHandler';
import type { Stall, StallColors } from '../types';
import { STATUS_COLORS } from '../types';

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
    onClose,
    onFormChange,
    onSubmit,
}: DrawerFormProps) {
    const getStallColors = (status: string, isOccupied: boolean): StallColors =>
        STATUS_COLORS[isOccupied ? 'occupied' : status] ??
        STATUS_COLORS.available;

    const isOccupied = occupiedStalls.includes(stall?.svg_cell_id || '');
    const isEditMode = !!stall;

    // Form validation
    const isFormValid =
        formData.stall_number.trim() !== '' &&
        formData.establishment.trim() !== '' &&
        (formData.establishment !== 'public_market' ||
            formData.section_id !== undefined) &&
        formData.rental_rate !== undefined &&
        formData.rental_rate >= 0;

    return (
        <div className="flex flex-col h-full animate-slideIn">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 animate-fadeInDown">
                <div className="flex items-center gap-3">
                    <div
                        className="w-4 h-4 rounded-full"
                        style={{
                            background: getStallColors(
                                formData.status,
                                isOccupied,
                            ).fill,
                            border: `2px solid ${getStallColors(formData.status, isOccupied).stroke}`,
                        }}
                    />
                    <div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                            {isEditMode ? 'Edit Stall' : 'Assign Stall'}{' '}
                            {formData.stall_number || ''}
                        </h2>
                        <p className="text-sm uppercase tracking-wider text-gray-500 dark:text-gray-400">
                            {formData.establishment
                                ? formData.establishment.replace(/_/g, ' ')
                                : 'Select establishment'}
                        </p>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    aria-label="Close drawer"
                >
                    <svg
                        className="w-5 h-5 text-gray-500 dark:text-gray-400"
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
                className="flex-1 overflow-y-auto p-4 space-y-6 animate-fadeIn"
                style={{ animationDelay: '0.1s' }}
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
                                <label className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-300">
                                    Stall Number{' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.stall_number}
                                    onChange={(e) =>
                                        onFormChange(
                                            'stall_number',
                                            e.target.value,
                                        )
                                    }
                                    className={`w-full rounded border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white ${
                                        currentEstablishment !== 'all'
                                            ? 'bg-gray-100 dark:bg-gray-600 cursor-not-allowed opacity-75'
                                            : 'border-gray-300'
                                    }`}
                                    placeholder={
                                        formData.establishment ===
                                        'public_gymnasium'
                                            ? 'e.g., GYM-001'
                                            : formData.establishment ===
                                                'lambago_cafe'
                                              ? 'e.g., Lambago-001'
                                              : formData.establishment ===
                                                  'public_market'
                                                ? 'e.g., PM-001'
                                                : formData.establishment ===
                                                    'bus_terminal'
                                                  ? 'e.g., BT-001'
                                                  : 'e.g., GYM-001'
                                    }
                                    disabled={currentEstablishment !== 'all'}
                                    title={
                                        currentEstablishment !== 'all'
                                            ? `Stall number prefix is auto-set based on ${currentEstablishment.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())} filter`
                                            : 'Enter stall number'
                                    }
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-300">
                                    Status
                                </label>
                                <select
                                    value={formData.status}
                                    onChange={(e) =>
                                        onFormChange('status', e.target.value)
                                    }
                                    className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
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
                                <label className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-300">
                                    Monthly Rate (PHP)
                                </label>
                                <input
                                    type="number"
                                    value={formData.rental_rate || ''}
                                    onChange={(e) =>
                                        onFormChange(
                                            'rental_rate',
                                            parseFloat(e.target.value) || 0,
                                        )
                                    }
                                    className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                    placeholder="0.00"
                                    min="0"
                                    step="0.01"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-300">
                                    Establishment{' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={formData.establishment}
                                    onChange={(e) =>
                                        onFormChange(
                                            'establishment',
                                            e.target.value,
                                        )
                                    }
                                    className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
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
                                                    {establishment
                                                        .replace(/_/g, ' ')
                                                        .replace(
                                                            /\b\w/g,
                                                            (l: string) =>
                                                                l.toUpperCase(),
                                                        )}
                                                </option>
                                            ),
                                        )
                                    ) : (
                                        // Show only the current establishment when filter is specific
                                        <option value={currentEstablishment}>
                                            {currentEstablishment
                                                .replace(/_/g, ' ')
                                                .replace(/\b\w/g, (l: string) =>
                                                    l.toUpperCase(),
                                                )}
                                        </option>
                                    )}
                                </select>
                            </div>

                            {formData.establishment === 'public_market' && (
                                <div className="col-span-2">
                                    <label className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-300">
                                        Section{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={formData.section_id || ''}
                                        onChange={(e) =>
                                            onFormChange(
                                                'section_id',
                                                e.target.value
                                                    ? parseInt(e.target.value)
                                                    : undefined,
                                            )
                                        }
                                        className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                    >
                                        <option value="">Select Section</option>
                                        <option value="1">Meat Section</option>
                                        <option value="2">Fish Section</option>
                                        <option value="3">
                                            Vegetable Section
                                        </option>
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
                                                {stall.vendor}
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
            <div className="border-t border-gray-200 dark:border-gray-700 p-4">
                <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                        {stall ? `ID: ${stall.id}` : 'New Stall'}
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition text-sm font-semibold"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onSubmit}
                            disabled={
                                !isFormValid || isSubmitting || isFetchingStall
                            }
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isSubmitting
                                ? 'Saving...'
                                : isEditMode
                                  ? 'Update'
                                  : 'Assign'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
