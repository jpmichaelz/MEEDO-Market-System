import { router } from '@inertiajs/react';
import { route } from 'ziggy-js';

import type { Stall, StallColors } from '../types';
import { STATUS_COLORS } from '../types';

interface StallDrawerProps {
    stall: Stall;
    onEditStall: () => void;
    onClose: () => void;
}

export default function StallDrawer({
    stall,
    onEditStall,
    onClose,
}: StallDrawerProps) {
    const getStallColors = (status: string): StallColors =>
        STATUS_COLORS[status] ?? STATUS_COLORS.available;

    const isOccupied = stall.status === 'occupied';
    const vendorDetails = stall.vendor_details;
    const canEditStall = stall.status === 'available';

    // Status-specific header themes
    const getStatusTheme = (status: string) => {
        switch (status) {
            case 'available':
                return {
                    background:
                        'bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900 dark:to-emerald-800',
                    title: 'text-green-700 dark:text-green-300',
                    subtitle: 'text-green-800/80 dark:text-green-200/80',
                    content: 'bg-green-50 dark:bg-green-900/20',
                };
            case 'occupied':
                return {
                    background:
                        'bg-gradient-to-r from-red-100 to-rose-100 dark:from-red-900 dark:to-rose-800',
                    title: 'text-red-700 dark:text-red-300',
                    subtitle: 'text-red-800/80 dark:text-red-200/80',
                    content: 'bg-red-50 dark:bg-red-900/20',
                };
            case 'reserved':
                return {
                    background:
                        'bg-gradient-to-r from-amber-100 to-yellow-100 dark:from-amber-900 dark:to-yellow-800',
                    title: 'text-amber-700 dark:text-amber-300',
                    subtitle: 'text-amber-800/80 dark:text-amber-200/80',
                    content: 'bg-amber-50 dark:bg-amber-900/20',
                };
            case 'maintenance':
                return {
                    background:
                        'bg-gradient-to-r from-gray-100 to-slate-100 dark:from-gray-900 dark:to-slate-800',
                    title: 'text-gray-700 dark:text-gray-300',
                    subtitle: 'text-gray-800/80 dark:text-gray-200/80',
                    content: 'bg-gray-50 dark:bg-gray-900/20',
                };
            default:
                return {
                    background:
                        'bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-800',
                    title: 'text-gray-700',
                    subtitle: 'text-gray-800/80',
                    content: 'bg-gray-50 dark:bg-gray-900/20',
                };
        }
    };

    const headerTheme = getStatusTheme(stall.status);

    return (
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

                    {/* Title + Info */}
                    <div>
                        <h2
                            className={`text-lg font-bold ${headerTheme.title} flex items-center gap-2`}
                        >
                            {stall?.id
                                ? `Stall ${stall.stall_number}`
                                : 'New Stall'}

                            {/* Status Badge */}
                            <span
                                className={`text-xs bg-blue-500 font-semibold px-2 py-1 rounded-full shadow-sm
                    ${
                        !stall?.id
                            ? 'bg-gray-400 text-white'
                            : stall.status === 'occupied'
                              ? 'bg-red-500 text-white'
                              : stall.status === 'reserved'
                                ? 'bg-yellow-500 text-white'
                                : 'bg-green-500 text-white'
                    }`}
                            >
                                {!stall?.id
                                    ? 'Not Assigned'
                                    : stall.status === 'occupied'
                                      ? 'Occupied'
                                      : stall.status === 'reserved'
                                        ? 'Reserved'
                                        : 'Available'}
                            </span>
                        </h2>

                        <p
                            className={`text-sm ${headerTheme.subtitle} uppercase tracking-wider`}
                        >
                            {stall?.id
                                ? stall.establishment
                                    ? stall.establishment.replace('_', ' ')
                                    : 'No establishment assigned'
                                : 'No establishment assigned'}
                        </p>
                    </div>
                </div>

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="p-2 rounded-lg hover:bg-white text-gray-700 hover:text-gray-900 hover:shadow-xl transition-all duration-200 cursor-pointer"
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
            <div
                className={`flex-1 overflow-y-auto p-4 space-y-6 animate-fadeIn ${headerTheme.content}`}
                style={{ animationDelay: '0.1s' }}
            >
                {/* Status Section */}
                <div
                    className="flex items-center justify-between animate-fadeIn"
                    style={{ animationDelay: '0.2s' }}
                >
                    <div className="flex items-center gap-2">
                        <span
                            className={`inline-flex px-3 py-2 rounded-full text-sm font-bold uppercase transition-all duration-300 ${
                                stall.status === 'available'
                                    ? 'bg-green-100 text-green-700 border border-green-300'
                                    : stall.status === 'occupied'
                                      ? 'bg-red-100 text-red-700 border border-red-300'
                                      : stall.status === 'reserved'
                                        ? 'bg-amber-100 text-amber-700 border border-amber-300'
                                        : 'bg-gray-200 text-gray-700 border border-gray-300'
                            }`}
                        >
                            {stall.status === 'available' && 'Available'}
                            {stall.status === 'occupied' && 'Occupied'}
                            {stall.status === 'reserved' && 'Reserved'}
                            {stall.status === 'maintenance' && 'Maintenance'}
                        </span>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-gray-500 font-bold uppercase">
                            Rate
                        </p>
                        <p className="text-lg font-bold text-gray-900 dark:text-white">
                            ${Number(stall.rental_rate || 0).toLocaleString()}
                        </p>
                    </div>
                </div>

                {/* Dynamic Content Based on Status */}
                {isOccupied && vendorDetails ? (
                    /* Occupied Stall - Show Vendor Details */
                    <div className="space-y-4 animate-fadeIn">
                        <div className="bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 p-4">
                            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
                                <svg
                                    className="w-5 h-5 text-blue-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                    />
                                </svg>
                                Vendor Information
                            </h3>
                            <div className="space-y-3">
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">
                                        Name
                                    </p>
                                    <p className="text-base font-semibold text-gray-900 dark:text-white">
                                        {vendorDetails.name}
                                    </p>
                                </div>
                                {vendorDetails.business_name !== 'N/A' && (
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">
                                            Business
                                        </p>
                                        <p className="text-sm text-gray-900 dark:text-white">
                                            {vendorDetails.business_name}
                                        </p>
                                    </div>
                                )}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">
                                            Contact
                                        </p>
                                        <p className="text-sm text-gray-900 dark:text-white">
                                            {vendorDetails.contact}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">
                                            Email
                                        </p>
                                        <p className="text-sm text-gray-900 dark:text-white truncate">
                                            {vendorDetails.email}
                                        </p>
                                    </div>
                                </div>
                                {vendorDetails.rental_start_date && (
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">
                                                Start Date
                                            </p>
                                            <p className="text-sm text-gray-900 dark:text-white">
                                                {
                                                    vendorDetails.rental_start_date
                                                }
                                            </p>
                                        </div>
                                        {vendorDetails.rental_end_date && (
                                            <div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">
                                                    End Date
                                                </p>
                                                <p className="text-sm text-gray-900 dark:text-white">
                                                    {
                                                        vendorDetails.rental_end_date
                                                    }
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Action Buttons for Occupied Stall */}
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() =>
                                    router.visit(
                                        route(
                                            'market-supervisor.manage-vendors.index',
                                        ),
                                        {
                                            data: {
                                                viewVendorId:
                                                    stall.vendor_user_id,
                                            },
                                        },
                                    )
                                }
                                className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-semibold flex items-center justify-center gap-2"
                            >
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
                                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                    />
                                </svg>
                                View Vendor
                            </button>
                            <button
                                onClick={() =>
                                    router.visit(
                                        route(
                                            'market-supervisor.payment.index',
                                        ),
                                        {
                                            data: {
                                                viewVendorId:
                                                    stall.vendor_user_id,
                                            },
                                        },
                                    )
                                }
                                className="px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-semibold flex items-center justify-center gap-2"
                            >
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
                                        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                                    />
                                </svg>
                                Payment
                            </button>
                        </div>
                    </div>
                ) : (
                    /* Available/Non-occupied Stall - Show Status-specific Message */
                    <div className="space-y-4 animate-fadeIn">
                        <div
                            className={`${stall.status === 'available' ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' : stall.status === 'reserved' ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800' : 'bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800'} border rounded-lg p-6 text-center`}
                        >
                            <div
                                className={`w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center ${
                                    stall.status === 'available'
                                        ? 'bg-green-100 text-green-600 dark:bg-green-800 dark:text-green-400'
                                        : stall.status === 'reserved'
                                          ? 'bg-amber-100 text-amber-600 dark:bg-amber-800 dark:text-amber-400'
                                          : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                                }`}
                            >
                                {stall.status === 'available' && (
                                    <svg
                                        className="w-6 h-6"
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
                                {stall.status === 'reserved' && (
                                    <svg
                                        className="w-6 h-6"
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
                                {stall.status === 'maintenance' && (
                                    <svg
                                        className="w-6 h-6"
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
                            <p
                                className={`text-base font-semibold ${
                                    stall.status === 'available'
                                        ? 'text-green-800 dark:text-green-200'
                                        : stall.status === 'reserved'
                                          ? 'text-amber-800 dark:text-amber-200'
                                          : 'text-gray-800 dark:text-gray-200'
                                }`}
                            >
                                {stall.status === 'available' &&
                                    'No vendor is currently renting this stall.'}
                                {stall.status === 'reserved' &&
                                    'This stall is currently reserved.'}
                                {stall.status === 'maintenance' &&
                                    'This stall is under maintenance.'}
                            </p>
                            <p
                                className={`text-sm mt-1 ${
                                    stall.status === 'available'
                                        ? 'text-green-600 dark:text-green-400'
                                        : stall.status === 'reserved'
                                          ? 'text-amber-600 dark:text-amber-400'
                                          : 'text-gray-600 dark:text-gray-400'
                                }`}
                            >
                                {stall.status === 'available' &&
                                    'This stall is available for assignment.'}
                                {stall.status === 'reserved' &&
                                    'It may become available soon.'}
                                {stall.status === 'maintenance' &&
                                    'Please check back later for availability.'}
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 dark:border-gray-700 p-4 space-y-3">
                {/* Edit Stall Button - Only show for available stalls */}
                {canEditStall && (
                    <button
                        onClick={onEditStall}
                        className="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition text-sm font-semibold flex items-center justify-center gap-2"
                    >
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
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                        </svg>
                        Edit Stall
                    </button>
                )}

                {/* Show disabled button for non-available stalls */}
                {!canEditStall && (
                    <div className="w-full px-4 py-3 bg-gray-400 text-gray-200 rounded-lg cursor-not-allowed opacity-60 text-sm font-semibold flex items-center justify-center gap-2">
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
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                        </svg>
                        Edit Disabled -{' '}
                        {stall.status === 'occupied'
                            ? 'Occupied'
                            : stall.status === 'reserved'
                              ? 'Reserved'
                              : 'Under Maintenance'}
                    </div>
                )}

                {/* Stall Info */}
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>ID: {stall.id}</span>
                    <span className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                        {stall.svg_cell_id}
                    </span>
                </div>
            </div>
        </div>
    );
}
