import type { Stall } from '../types';
import { STATUS_COLORS } from '../types';

interface VendorStallDrawerProps {
    stall: Stall;
    onClose: () => void;
    onStallSelect?: (stallNumber: string) => void;
    currentEstablishment?: string;
    onUpdateStallVisuals?: (svgCellId: string | null) => void;
    getSelectedStallId?: () => string | null;
}

export default function VendorStallDrawer({
    stall,
    onClose,
    onStallSelect,
    currentEstablishment,
    onUpdateStallVisuals,
    getSelectedStallId,
}: VendorStallDrawerProps) {
    const getStallColors = (status: string) =>
        STATUS_COLORS[status] ?? STATUS_COLORS.available;

    const isAvailable = stall.status === 'available';
    const hasStallData = !!stall?.id && stall.status === 'available'; // Only show SVG for available stalls in database

    // Vendor-specific header theme
    const headerTheme = {
        background: isAvailable
            ? 'bg-gradient-to-r from-green-100 to-green-200 dark:from-green-900 dark:to-green-800'
            : 'bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-800',
        title: isAvailable ? 'text-green-700' : 'text-gray-700',
        subtitle: isAvailable ? 'text-green-800/80' : 'text-gray-800/80',
    };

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
                            className="w-5 h-5 rounded-full transition-all duration-300 animate-pulse relative"
                            style={{
                                background: getStallColors(stall.status).fill,
                                border: `2px solid ${getStallColors(stall.status).stroke}`,
                            }}
                        >
                            {stall?.id && (
                                <span className="absolute inset-0 rounded-full bg-white/20 animate-ping"></span>
                            )}
                        </div>

                        <div>
                            <h3
                                className={`font-bold text-lg ${headerTheme.title}`}
                            >
                                Stall {stall.stall_number}
                            </h3>
                            <p className={`text-sm ${headerTheme.subtitle}`}>
                                {isAvailable
                                    ? 'Available for Rental'
                                    : 'Currently Unavailable'}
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

                        {/* Display SVG stall image if stall has database data */}
                        {hasStallData && (
                            <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                                <img
                                    src="/FloorPlanMaps/StallImages/Vacant_Stall.svg"
                                    alt="Available Stall"
                                    className="w-full h-12 object-contain"
                                />
                                <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
                                    Stall Available in Database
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
                                            background: getStallColors(
                                                stall.status,
                                            ).fill,
                                            border: `1px solid ${getStallColors(stall.status).stroke}`,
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

                    {/* Availability Information */}
                    <div className="space-y-4">
                        <h4 className="font-semibold texphp t-gray-900 dark:text-gray-100 text-lg border-b pb-2">
                            Availability Information
                        </h4>

                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                            <div className="flex items-start gap-3">
                                <div className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5">
                                    <svg
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </div>
                                <div>
                                    <h5 className="font-medium text-blue-900 dark:text-blue-100 mb-1">
                                        {isAvailable
                                            ? 'Available for Application'
                                            : 'Currently Unavailable'}
                                    </h5>
                                    <p className="text-sm text-blue-800 dark:text-blue-200">
                                        {isAvailable
                                            ? 'This stall is available for rental application. Click "Select This Stall" to proceed with your application.'
                                            : 'This stall is currently not available for rental. Please select a different stall.'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Stall Features */}
                    <div className="space-y-4">
                        <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-lg border-b pb-2">
                            Stall Features
                        </h4>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                <div className="w-4 h-4 text-green-600 dark:text-green-400">
                                    <svg
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </div>
                                <span className="text-sm text-gray-700 dark:text-gray-300">
                                    Indoor Location
                                </span>
                            </div>

                            <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                <div className="w-4 h-4 text-green-600 dark:text-green-400">
                                    <svg
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </div>
                                <span className="text-sm text-gray-700 dark:text-gray-300">
                                    24/7 Security
                                </span>
                            </div>

                            <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                <div className="w-4 h-4 text-green-600 dark:text-green-400">
                                    <svg
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </div>
                                <span className="text-sm text-gray-700 dark:text-gray-300">
                                    Water Supply
                                </span>
                            </div>

                            <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                <div className="w-4 h-4 text-green-600 dark:text-green-400">
                                    <svg
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </div>
                                <span className="text-sm text-gray-700 dark:text-gray-300">
                                    Electrical Access
                                </span>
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
                        {isAvailable && (
                            <button
                                onClick={() => {
                                    // Check if there's already a stall selected
                                    const currentSelectedStallId =
                                        getSelectedStallId?.();

                                    // If there's a different stall already selected, clear it first
                                    if (
                                        currentSelectedStallId &&
                                        currentSelectedStallId !==
                                            stall.svg_cell_id
                                    ) {
                                        // Clear the previous selection
                                        onUpdateStallVisuals?.(null);
                                    }

                                    // Handle stall selection
                                    if (onStallSelect) {
                                        onStallSelect(stall.stall_number);
                                    }
                                    // Update SVG visual to show selected stall
                                    if (
                                        onUpdateStallVisuals &&
                                        stall.svg_cell_id
                                    ) {
                                        onUpdateStallVisuals(stall.svg_cell_id);
                                    }
                                    onClose();
                                }}
                                className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors duration-200 font-medium"
                            >
                                Select This Stall
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* CSS Animations - matching Market Supervisor */}
            <style>{`
                @keyframes slideIn {
                    0% { opacity: 0; transform: translateX(20px); }
                    100% { opacity: 1; transform: translateX(0); }
                }
                @keyframes fadeIn {
                    0% { opacity: 0; transform: translateY(10px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                @keyframes fadeInDown {
                    0% { opacity: 0; transform: translateY(-10px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                @keyframes fadeInUp {
                    0% { opacity: 0; transform: translateY(10px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.3s ease-out;
                }
                .animate-slideIn {
                    animation: slideIn 0.4s ease-out;
                }
                .animate-fadeInDown {
                    animation: fadeInDown 0.3s ease-out;
                }
                .animate-fadeInUp {
                    animation: fadeInUp 0.3s ease-out;
                }
            `}</style>
        </>
    );
}
