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

    // StallDrawer is always in view mode (not edit mode)
    // Edit mode is handled by DrawerForm component
    const headerTheme = {
        background:
            'bg-gradient-to-r from-green-100 to-green-200 dark:from-green-900 dark:to-green-800',
        title: 'text-green-700',
        subtitle: 'text-green-800/80',
    };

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
                                ? stall.establishment.replace('_', ' ')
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
                className="flex-1 overflow-y-auto p-4 space-y-6 animate-fadeIn bg-green-50 dark:bg-green-900/20"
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
                    /* Available Stall - Show Available Message */
                    <div className="space-y-4 animate-fadeIn">
                        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6 text-center">
                            <svg
                                className="w-12 h-12 text-green-600 dark:text-green-400 mx-auto mb-3"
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
                            <p className="text-base font-semibold text-green-800 dark:text-green-200">
                                No vendor is currently renting this stall.
                            </p>
                            <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                                This stall is available for assignment.
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 dark:border-gray-700 p-4 space-y-3">
                {/* Edit Stall Button - Always Visible */}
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
