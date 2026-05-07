import { getStallSelectionButtonProps } from '../handlers/isStallSelected';
import '../style.css';
import type { Stall } from '../types';
import { STATUS_COLORS, getStallStatusSvg } from '../types';

interface VendorStallDrawerProps {
    stall: Stall;
    onClose: () => void;
    onStallSelect?: (stallNumber: string) => void;
    currentEstablishment?: string;
    onUpdateStallVisuals?: (svgCellId: string | null) => void;
    selectedStall?: string; // Add selectedStall prop from form
}

export default function VendorStallDrawer({
    stall,
    onClose,
    onStallSelect,
    currentEstablishment,
    onUpdateStallVisuals,
    selectedStall,
}: VendorStallDrawerProps) {
    // Check if this stall is actually selected in form data
    const isThisStallSelected = selectedStall === stall.stall_number;

    // Use selected theme ONLY if stall is actually selected in form data
    // This prevents auto-selection on drawer open but shows selected theme when appropriate
    const effectiveStatus = isThisStallSelected ? 'selected' : stall.status;

    // Use original stall status for availability checks, not effective status
    const isAvailable = stall.status === 'available';
    const isOccupied = stall.status === 'occupied';
    const isReserved = stall.status === 'reserved';
    const isMaintenance = stall.status === 'maintenance';
    const hasStallData = !!stall?.id; // Show SVG for all stalls with database data

    // Status-specific header themes
    const getStatusTheme = (status: string) => {
        switch (status) {
            case 'available':
                return {
                    background:
                        'bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900 dark:to-emerald-800',
                    title: 'text-green-700 dark:text-green-300',
                    subtitle: 'text-green-800/80 dark:text-green-200/80',
                    icon: '✓',
                };
            case 'occupied':
                return {
                    background:
                        'bg-gradient-to-r from-red-100 to-rose-100 dark:from-red-900 dark:to-rose-800',
                    title: 'text-red-700 dark:text-red-300',
                    subtitle: 'text-red-800/80 dark:text-red-200/80',
                    icon: '👤',
                };
            case 'reserved':
                return {
                    background:
                        'bg-gradient-to-r from-amber-100 to-yellow-100 dark:from-amber-900 dark:to-yellow-800',
                    title: 'text-amber-700 dark:text-amber-300',
                    subtitle: 'text-amber-800/80 dark:text-amber-200/80',
                    icon: '📋',
                };
            case 'maintenance':
                return {
                    background:
                        'bg-gradient-to-r from-gray-100 to-slate-100 dark:from-gray-900 dark:to-slate-800',
                    title: 'text-gray-700 dark:text-gray-300',
                    subtitle: 'text-gray-800/80 dark:text-gray-200/80',
                    icon: '🔧',
                };
            case 'selected':
                return {
                    background:
                        'bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900 dark:to-indigo-800',
                    title: 'text-blue-700 dark:text-blue-300',
                    subtitle: 'text-blue-800/80 dark:text-blue-200/80',
                    icon: '✅',
                };
            default:
                return {
                    background:
                        'bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-800',
                    title: 'text-gray-700',
                    subtitle: 'text-gray-800/80',
                    icon: 'ℹ️',
                };
        }
    };

    const headerTheme = getStatusTheme(effectiveStatus);

    return (
        <>
            <div className="flex flex-col h-full animate-slideIn">
                {/* Header */}
                <div
                    className={`flex items-center justify-between p-4 border-b shadow-sm animate-fadeInDown transition-all duration-300 ${headerTheme.background}`}
                >
                    <div className="flex items-center gap-3">
                        {/* Status Icon */}
                        <div
                            className="flex items-center justify-center w-10 h-10 rounded-lg bg-white/80 dark:bg-black/20 backdrop-blur-sm border-2 transition-all duration-300"
                            style={{
                                borderColor:
                                    STATUS_COLORS[stall.status]?.stroke ||
                                    STATUS_COLORS.available.stroke,
                            }}
                        >
                            <span className="text-lg">{headerTheme.icon}</span>
                        </div>

                        <div>
                            <h3
                                className={`font-bold text-lg ${headerTheme.title}`}
                            >
                                Stall {stall.stall_number}
                            </h3>
                            <p
                                className={`text-sm ${headerTheme.subtitle} capitalize`}
                            >
                                {isThisStallSelected
                                    ? 'Selected'
                                    : stall.status.replace('_', ' ')}
                            </p>
                        </div>
                    </div>

                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-white/20 dark:hover:bg-black/20 transition-colors duration-200"
                        aria-label="Close drawer"
                    >
                        <svg
                            className="w-5 h-5"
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
                <div className="flex-1 overflow-y-auto p-6 space-y-6 animate-fadeIn">
                    {/* Stall Information */}
                    <div className="space-y-4">
                        <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-lg border-b pb-2">
                            Stall Information
                        </h4>

                        {/* Display SVG stall image based on status */}
                        {hasStallData && (
                            <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                                <div className="flex justify-center">
                                    <img
                                        src={getStallStatusSvg(
                                            stall.status,
                                            isOccupied,
                                        )}
                                        alt={`${stall.status} Stall`}
                                        className="w-full max-h-20 sm:max-h-24 lg:max-h-32 object-contain"
                                    />
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2 capitalize">
                                    {stall.status.replace('_', ' ')} Stall
                                </p>
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-4">
                            {/* Stall Number */}
                            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                    Stall Number
                                </span>
                                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                    {stall.stall_number}
                                </span>
                            </div>

                            {/* Status */}
                            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                    Status
                                </span>
                                <div className="flex items-center gap-2">
                                    <div
                                        className="w-3 h-3 rounded-full"
                                        style={{
                                            background:
                                                STATUS_COLORS[effectiveStatus]
                                                    ?.fill ||
                                                STATUS_COLORS.available.fill,
                                            border: `1px solid ${STATUS_COLORS[effectiveStatus]?.stroke || STATUS_COLORS.available.stroke}`,
                                        }}
                                    />
                                    <span className="text-sm font-semibold capitalize text-gray-900 dark:text-gray-100">
                                        {stall.status}
                                    </span>
                                </div>
                            </div>

                            {/* Rental Rate */}
                            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                    Monthly Rental Rate
                                </span>
                                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                    ₱
                                    {stall.rental_rate?.toLocaleString() || '0'}
                                </span>
                            </div>

                            {/* Establishment - Only show for public market */}
                            {currentEstablishment === 'public_market' && (
                                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                        Establishment
                                    </span>
                                    <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 capitalize">
                                        {stall.establishment?.replace(
                                            '_',
                                            ' ',
                                        ) || 'Not specified'}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Status Information */}
                    <div className="space-y-4">
                        <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-lg border-b pb-2">
                            Status Information
                        </h4>

                        <div
                            className={`p-4 rounded-lg border ${
                                isThisStallSelected
                                    ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                                    : isAvailable
                                      ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                                      : isOccupied
                                        ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                                        : isReserved
                                          ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800'
                                          : 'bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800'
                            }`}
                        >
                            <div className="flex items-start gap-3">
                                <div
                                    className={`w-5 h-5 mt-0.5 ${
                                        isThisStallSelected
                                            ? 'text-blue-600 dark:text-blue-400'
                                            : isAvailable
                                              ? 'text-green-600 dark:text-green-400'
                                              : isOccupied
                                                ? 'text-red-600 dark:text-red-400'
                                                : isReserved
                                                  ? 'text-amber-600 dark:text-amber-400'
                                                  : 'text-gray-600 dark:text-gray-400'
                                    }`}
                                >
                                    {isAvailable && (
                                        <svg
                                            fill="currentColor"
                                            viewBox="0 0 20 20"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    )}
                                    {isOccupied && (
                                        <svg
                                            fill="currentColor"
                                            viewBox="0 0 20 20"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    )}
                                    {isReserved && (
                                        <svg
                                            fill="currentColor"
                                            viewBox="0 0 20 20"
                                        >
                                            <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                                            <path
                                                fillRule="evenodd"
                                                d="M4 5a2 2 0 012-2 1 1 0 000 2H6a2 2 0 00-2 2v6a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-1a1 1 0 100-2 2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2V5z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    )}
                                    {isThisStallSelected && (
                                        <svg
                                            fill="currentColor"
                                            viewBox="0 0 20 20"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    )}
                                    {isMaintenance && (
                                        <svg
                                            fill="currentColor"
                                            viewBox="0 0 20 20"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    )}
                                </div>
                                <div>
                                    <h5
                                        className={`font-medium mb-1 capitalize ${
                                            isThisStallSelected
                                                ? 'text-blue-900 dark:text-blue-100'
                                                : isAvailable
                                                  ? 'text-green-900 dark:text-green-100'
                                                  : isOccupied
                                                    ? 'text-red-900 dark:text-red-100'
                                                    : isReserved
                                                      ? 'text-amber-900 dark:text-amber-100'
                                                      : 'text-gray-900 dark:text-gray-100'
                                        }`}
                                    >
                                        {isThisStallSelected
                                            ? 'Selected'
                                            : stall.status.replace('_', ' ')}
                                    </h5>
                                    <p
                                        className={`text-sm ${
                                            isThisStallSelected
                                                ? 'text-blue-800 dark:text-blue-200'
                                                : isAvailable
                                                  ? 'text-green-800 dark:text-green-200'
                                                  : isOccupied
                                                    ? 'text-red-800 dark:text-red-200'
                                                    : isReserved
                                                      ? 'text-amber-800 dark:text-amber-200'
                                                      : 'text-gray-800 dark:text-gray-200'
                                        }`}
                                    >
                                        {isThisStallSelected &&
                                            'This stall has been successfully selected for your rental application. You can proceed with the next steps.'}
                                        {isAvailable &&
                                            'This stall is available for rental application. Click "Select This Stall" to proceed with your application.'}
                                        {isOccupied &&
                                            'This stall is currently occupied by another vendor. Please check back later or select a different stall.'}
                                        {isReserved &&
                                            'This stall is currently reserved. It may become available soon.'}
                                        {isMaintenance &&
                                            'This stall is under maintenance. Please check back later for availability.'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="border-t p-4 bg-gray-50 dark:bg-gray-900 animate-fadeInUp">
                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
                        >
                            Close
                        </button>
                        {isAvailable &&
                            (() => {
                                const {
                                    handleClick,
                                    buttonClassName,
                                    showAsSelected,
                                } = getStallSelectionButtonProps(
                                    stall,
                                    selectedStall, // Use direct selectedStall from form
                                    onStallSelect,
                                    onUpdateStallVisuals,
                                    onClose,
                                );

                                return (
                                    <button
                                        onClick={handleClick}
                                        className={buttonClassName}
                                    >
                                        <div className="flex items-center justify-center gap-2">
                                            {showAsSelected ? (
                                                <>
                                                    <svg
                                                        className="w-4 h-4"
                                                        fill="currentColor"
                                                        viewBox="0 0 20 20"
                                                    >
                                                        <path
                                                            fillRule="evenodd"
                                                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                                            clipRule="evenodd"
                                                        />
                                                    </svg>
                                                    Selected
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
                                                            d="M12 4v16m8-8H4"
                                                        />
                                                    </svg>
                                                    Select Stall
                                                </>
                                            )}
                                        </div>
                                    </button>
                                );
                            })()}
                        {isOccupied && (
                            <button
                                disabled
                                className="flex-1 px-4 py-2 bg-gray-400 text-white rounded-lg cursor-not-allowed opacity-60 font-medium"
                            >
                                Occupied
                            </button>
                        )}
                        {isReserved && (
                            <button
                                disabled
                                className="flex-1 px-4 py-2 bg-amber-500 text-white rounded-lg cursor-not-allowed opacity-60 font-medium"
                            >
                                Reserved
                            </button>
                        )}
                        {isMaintenance && (
                            <button
                                disabled
                                className="flex-1 px-4 py-2 bg-gray-500 text-white rounded-lg cursor-not-allowed opacity-60 font-medium"
                            >
                                Under Maintenance
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
