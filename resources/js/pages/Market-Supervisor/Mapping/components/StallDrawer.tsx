import { router } from '@inertiajs/react';
import { route } from 'ziggy-js';

import {
    getAccountStatusClasses,
    getStallDrawerStatusTheme,
    getStallSvgColors,
} from '@/consts/color';

import type { Section, Stall } from '../types';

interface StallDrawerProps {
    stall: Stall;
    isFetchingStall?: boolean;
    sections?: Section[];
    onEditStall: () => void;
    onClose: () => void;
}

function formatStatusLabel(status: string): string {
    return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function StallDrawer({
    stall,
    isFetchingStall = false,
    sections = [],
    onEditStall,
    onClose,
}: StallDrawerProps) {
    if (isFetchingStall) {
        return (
            <div className="flex flex-col h-full">
                {/* Header Skeleton */}
                <div className="flex items-center justify-between p-4 border-b bg-gray-50 dark:bg-gray-800/40">
                    <div className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse" />
                        <div>
                            <div className="h-5 w-24 bg-gray-200 dark:bg-gray-700 animate-pulse rounded-md" />
                            <div className="h-3.5 w-36 bg-gray-200 dark:bg-gray-700 animate-pulse rounded-md mt-2" />
                        </div>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-gray-200 dark:bg-gray-700 animate-pulse" />
                </div>

                {/* Content Skeleton */}
                <div className="flex-1 p-4 space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="h-9 w-28 bg-gray-200 dark:bg-gray-700 animate-pulse rounded-full" />
                        <div className="space-y-1">
                            <div className="h-3 w-10 bg-gray-200 dark:bg-gray-700 animate-pulse rounded ml-auto" />
                            <div className="h-6 w-20 bg-gray-200 dark:bg-gray-700 animate-pulse rounded" />
                        </div>
                    </div>

                    {/* Occupier Skeleton Card */}
                    <div className="space-y-3">
                        <div className="overflow-hidden rounded-lg border border-gray-100 bg-white dark:border-gray-800 dark:bg-gray-900/50">
                            <div className="border-b border-gray-100 bg-gray-50 px-3 py-2.5 dark:border-gray-800">
                                <div className="h-3.5 w-28 bg-gray-200 dark:bg-gray-700 animate-pulse rounded" />
                            </div>
                            <div className="flex items-start gap-3 p-3">
                                <div className="h-14 w-14 bg-gray-200 dark:bg-gray-700 animate-pulse rounded-lg shrink-0" />
                                <div className="min-w-0 flex-1 space-y-3">
                                    <div className="space-y-1.5">
                                        <div className="h-4 w-36 bg-gray-200 dark:bg-gray-700 animate-pulse rounded" />
                                        <div className="h-3 w-24 bg-gray-200 dark:bg-gray-700 animate-pulse rounded" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <div className="h-3 w-10 bg-gray-200 dark:bg-gray-700 animate-pulse rounded" />
                                            <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 animate-pulse rounded" />
                                        </div>
                                        <div className="space-y-1">
                                            <div className="h-3 w-10 bg-gray-200 dark:bg-gray-700 animate-pulse rounded" />
                                            <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 animate-pulse rounded" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div className="h-10 bg-gray-200 dark:bg-gray-700 animate-pulse rounded-lg" />
                            <div className="h-10 bg-gray-200 dark:bg-gray-700 animate-pulse rounded-lg" />
                        </div>
                    </div>
                </div>

                {/* Footer Skeleton */}
                <div className="border-t p-4 space-y-3 bg-gray-50/50 dark:bg-gray-800/10">
                    <div className="h-11 w-full bg-gray-200 dark:bg-gray-700 animate-pulse rounded-lg" />
                    <div className="flex justify-between">
                        <div className="h-3 w-16 bg-gray-200 dark:bg-gray-700 animate-pulse rounded" />
                        <div className="h-5 w-12 bg-gray-200 dark:bg-gray-700 animate-pulse rounded" />
                    </div>
                </div>
            </div>
        );
    }

    const isOccupied =
        stall.status === 'occupied' ||
        stall.status === 'missed_payments' ||
        (stall as any).raw_status === 'occupied';
    const vendorDetails = stall.vendor ?? null;
    const vendorUserId = stall.vendor_user_id || (vendorDetails as any)?.id;
    const qrCodeUrl = vendorDetails?.qr_code
        ? `/storage/qrcodes/${vendorDetails.qr_code}`
        : (vendorUserId ? `/staff/vendors/${vendorUserId}/qr-image` : null);
    const canEditStall = stall.status === 'available';

    // Resolve section name
    const sectionName =
        stall?.section_name ||
        stall?.section?.name ||
        stall?.section?.section_name ||
        (stall?.section_id
            ? sections.find((s) => s.section_id === stall.section_id)?.section_name
            : null);

    const headerTheme = getStallDrawerStatusTheme(stall.status);

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div
                className={`flex items-center justify-between p-4 border-b shadow-xs transition-colors duration-200 ${headerTheme.background}`}
            >
                <div className="flex items-center gap-3">
                    {/* Status Icon */}
                    <div
                        className="w-5 h-5 rounded-full relative shrink-0 shadow-xs"
                        style={{
                            background: getStallSvgColors(stall.status).fill,
                            border: `2px solid ${getStallSvgColors(stall.status).stroke}`,
                        }}
                    />

                    {/* Title + Info */}
                    <div>
                        <h2
                            className={`text-lg font-bold ${headerTheme.title} flex items-center gap-2`}
                        >
                            {stall?.id
                                ? stall.title
                                    ? stall.title
                                    : `Stall ${stall.stall_number}`
                                : 'New Stall'}

                            {/* Status Badge */}
                            <span
                                className={`text-xs font-semibold px-2 py-1 rounded-full shadow-xs
                    ${
                        !stall?.id
                            ? 'bg-gray-400 text-white'
                            : stall.status === 'missed_payments'
                              ? 'bg-amber-600 text-white'
                              : stall.status === 'occupied'
                                ? 'bg-red-500 text-white'
                                : stall.status === 'reserved'
                                  ? 'bg-yellow-500 text-white'
                                  : 'bg-green-500 text-white'
                    }`}
                            >
                                {!stall?.id
                                    ? 'Not Assigned'
                                    : stall.status === 'missed_payments'
                                      ? 'Missed Payments'
                                      : stall.status === 'occupied'
                                        ? 'Occupied'
                                        : stall.status === 'reserved'
                                          ? 'Reserved'
                                          : 'Available'}
                            </span>
                        </h2>

                        <p
                            className={`text-sm ${headerTheme.subtitle} uppercase tracking-wider flex items-center gap-1.5 flex-wrap`}
                        >
                            {stall?.title && (
                                <>
                                    <span className="font-semibold text-blue-600 dark:text-blue-400">
                                        {stall.stall_number}
                                    </span>
                                    <span className="opacity-40">•</span>
                                </>
                            )}
                            <span>
                                {stall?.id
                                    ? stall.establishment
                                        ? stall.establishment.replace(/_/g, ' ')
                                        : 'No establishment assigned'
                                    : 'No establishment assigned'}
                            </span>
                            {sectionName && (
                                <>
                                    <span className="opacity-40">•</span>
                                    <span className="font-semibold text-blue-600 dark:text-blue-400">
                                        {sectionName}
                                    </span>
                                </>
                            )}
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
                className={`flex-1 overflow-y-auto p-4 space-y-6 ${headerTheme.content}`}
            >
                {/* Status Section */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span
                            className={`inline-flex px-3 py-2 rounded-full text-sm font-bold uppercase transition-colors duration-200 ${
                                stall.status === 'available'
                                    ? 'bg-green-100 text-green-700 border border-green-300'
                                    : stall.status === 'occupied'
                                      ? 'bg-red-100 text-red-700 border border-red-300'
                                      : stall.status === 'missed_payments'
                                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                        : stall.status === 'reserved'
                                          ? 'bg-amber-100 text-amber-700 border border-amber-300'
                                          : 'bg-gray-200 text-gray-700 border border-gray-300'
                            }`}
                        >
                            {stall.status === 'available' && 'Available'}
                            {stall.status === 'occupied' && 'Occupied (Good Standing)'}
                            {stall.status === 'missed_payments' && 'Delinquent / Missed Payments'}
                            {stall.status === 'reserved' && 'Reserved (Pending Deposit)'}
                            {stall.status === 'maintenance' && 'Maintenance'}
                        </span>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-gray-500 font-bold uppercase">
                            Rate
                        </p>
                        <p className="text-lg font-bold text-gray-900 dark:text-white">
                            ₱{Number(stall.rental_rate || 0).toLocaleString()}
                        </p>
                    </div>
                </div>

                {/* Section Information Banner */}
                {sectionName && (
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-800/60 shadow-xs">
                        <div className="w-8 h-8 rounded-lg bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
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
                                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                                />
                            </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                                Market Section
                            </p>
                            <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                                {sectionName}
                            </p>
                        </div>
                    </div>
                )}

                {/* Dynamic Content Based on Status */}
                {isOccupied && vendorDetails ? (
                    <div className="space-y-3">
                        <div className="overflow-hidden rounded-lg border border-red-200 bg-white dark:border-red-800/60 dark:bg-gray-800">
                            <div className="border-b border-red-100 bg-red-50 px-3 py-2 dark:border-red-900/40 dark:bg-red-950/40">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-red-700 dark:text-red-300">
                                    Occupied Vendor
                                </p>
                            </div>

                            <div className="flex items-start gap-3 p-3">
                                <div className="shrink-0 rounded-lg border border-gray-200 bg-white p-1.5 dark:border-gray-600 dark:bg-gray-900">
                                    {qrCodeUrl ? (
                                        <img
                                            src={qrCodeUrl}
                                            alt={`QR code for ${vendorDetails.name}`}
                                            className="h-14 w-14 object-contain"
                                            onError={(e) => {
                                                if (vendorUserId) {
                                                    const target = e.currentTarget;
                                                    const fallback = `/staff/vendors/${vendorUserId}/qr-image`;
                                                    if (!target.src.includes('/staff/vendors/')) {
                                                        target.src = fallback;
                                                    }
                                                }
                                            }}
                                        />
                                    ) : (
                                        <div className="flex h-14 w-14 items-center justify-center rounded-md bg-gray-50 dark:bg-gray-800">
                                            <p className="px-1 text-center text-[10px] leading-tight text-gray-400">
                                                No QR
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="min-w-0 flex-1 space-y-2">
                                    <div>
                                        <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                                            {vendorDetails.name}
                                        </p>
                                        {vendorDetails.business_name !==
                                            'N/A' && (
                                            <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                                                {vendorDetails.business_name}
                                            </p>
                                        )}
                                    </div>

                                    <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                                        <div>
                                            <dt className="font-semibold uppercase tracking-wide text-gray-400">
                                                Stall
                                            </dt>
                                            <dd className="font-medium text-gray-800 dark:text-gray-200">
                                                {stall.stall_number}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="font-semibold uppercase tracking-wide text-gray-400">
                                                Status
                                            </dt>
                                            <dd>
                                                <span
                                                    className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${getAccountStatusClasses(vendorDetails.account_status)}`}
                                                >
                                                    {formatStatusLabel(
                                                        vendorDetails.account_status ??
                                                            'unknown',
                                                    )}
                                                </span>
                                            </dd>
                                        </div>
                                    </dl>
                                </div>
                            </div>
                        </div>

                        {/* Payment Health & Dues Card */}
                        <div
                            className={`overflow-hidden rounded-lg border ${
                                stall.status === 'missed_payments' || stall.payment_status === 'overdue'
                                    ? 'border-amber-300 bg-amber-50/50 dark:border-amber-700/60 dark:bg-amber-950/20'
                                    : stall.status === 'reserved' || stall.payment_status === 'pending_deposit'
                                      ? 'border-yellow-300 bg-yellow-50/50 dark:border-yellow-700/60 dark:bg-yellow-950/20'
                                      : 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-800/60 dark:bg-emerald-950/20'
                            }`}
                        >
                            <div
                                className={`flex items-center justify-between border-b px-3 py-2 ${
                                    stall.status === 'missed_payments' || stall.payment_status === 'overdue'
                                        ? 'border-amber-200 bg-amber-100/60 dark:border-amber-900/40 dark:bg-amber-900/30 text-amber-900 dark:text-amber-200'
                                        : stall.status === 'reserved' || stall.payment_status === 'pending_deposit'
                                          ? 'border-yellow-200 bg-yellow-100/60 dark:border-yellow-900/40 dark:bg-yellow-900/30 text-yellow-900 dark:text-yellow-200'
                                          : 'border-emerald-100 bg-emerald-100/60 dark:border-emerald-900/40 dark:bg-emerald-900/30 text-emerald-900 dark:text-emerald-200'
                                }`}
                            >
                                <p className="text-[11px] font-bold uppercase tracking-wider">
                                    Rental Payment Health
                                </p>
                                <span
                                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                        stall.status === 'missed_payments' || stall.payment_status === 'overdue'
                                            ? 'bg-amber-600 text-white shadow-xs'
                                            : stall.status === 'reserved' || stall.payment_status === 'pending_deposit'
                                              ? 'bg-amber-500 text-white'
                                              : 'bg-emerald-600 text-white'
                                    }`}
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                                    {stall.status === 'missed_payments' || stall.payment_status === 'overdue'
                                        ? 'Delinquent / Overdue'
                                        : stall.status === 'reserved' || stall.payment_status === 'pending_deposit'
                                          ? 'Pending Deposit'
                                          : 'Good Standing / Paid'}
                                </span>
                            </div>

                            <div className="p-3 space-y-2.5">
                                {stall.status === 'missed_payments' || stall.payment_status === 'overdue' ? (
                                    <>
                                        <div className="flex items-baseline justify-between">
                                            <span className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                                                Overdue Balance:
                                            </span>
                                            <span className="text-base font-extrabold text-red-600 dark:text-red-400">
                                                ₱
                                                {Number(
                                                    stall.overdue_balance || 0,
                                                ).toLocaleString('en-PH', {
                                                    minimumFractionDigits: 2,
                                                })}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-300">
                                            <span>Elapsed Time:</span>
                                            <span className="font-semibold text-amber-800 dark:text-amber-300">
                                                {stall.days_overdue || 0} days past due
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-1 border-t border-amber-200/60 dark:border-amber-800/40">
                                            <span>Total Outstanding Dues:</span>
                                            <span className="font-medium">
                                                ₱
                                                {Number(
                                                    stall.outstanding_balance || 0,
                                                ).toLocaleString('en-PH', {
                                                    minimumFractionDigits: 2,
                                                })}
                                            </span>
                                        </div>
                                    </>
                                ) : stall.status === 'reserved' || stall.payment_status === 'pending_deposit' ? (
                                    <>
                                        <div className="flex items-baseline justify-between">
                                            <span className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                                                Security Deposit Due:
                                            </span>
                                            <span className="text-base font-extrabold text-amber-600 dark:text-amber-400">
                                                ₱
                                                {Number(
                                                    stall.rental_rate || 0,
                                                ).toLocaleString('en-PH', {
                                                    minimumFractionDigits: 2,
                                                })}
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-gray-500 dark:text-gray-400">
                                            Requires 1-month advance deposit payment prior to contract activation.
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <div className="flex items-baseline justify-between">
                                            <span className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                                                Current Balance:
                                            </span>
                                            <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                                                ₱0.00
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-gray-500 dark:text-gray-400">
                                            All billed rent installments for this stall are settled and in good standing.
                                        </p>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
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
                                className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 cursor-pointer shadow-xs"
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
                                onClick={() => {
                                    if (stall.rental_id) {
                                        router.visit(
                                            route(
                                                'market-supervisor.payment.ledger',
                                                stall.rental_id,
                                            ),
                                        );
                                    } else {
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
                                        );
                                    }
                                }}
                                className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 cursor-pointer shadow-xs"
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
                                {stall.rental_id ? 'View Ledger' : 'Payment'}
                            </button>
                        </div>
                    </div>
                ) : (
                    /* Available/Non-occupied Stall - Show Status-specific Message */
                    <div className="space-y-4">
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
            <div className="border-t border-gray-200 dark:border-gray-700 p-4 space-y-2.5">
                {/* Actions for Available Stalls */}
                {canEditStall && (
                    <div className="flex flex-col gap-2">
                        <button
                            onClick={onEditStall}
                            className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-xs"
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
                            Edit Stall Settings
                        </button>
                    </div>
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
                            : stall.status === 'missed_payments'
                              ? 'Missed Payments'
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
