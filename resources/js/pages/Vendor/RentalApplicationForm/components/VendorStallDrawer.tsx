import {
    getStallDrawerContentPanelClasses,
    getStallDrawerVendorTheme,
    getStallSvgColors,
} from '@/consts/color';
import { ArrowRight, Clock, Info, Sparkles, Store } from 'lucide-react';

import { getStallSelectionButtonProps } from '../handlers/isStallSelected';
import '../style.css';
import type { Stall } from '../types';
import { getStallStatusSvg } from '../types';

interface VendorStallDrawerProps {
    stall: Stall;
    onClose: () => void;
    onStallSelect?: (stallNumber: string) => void;
    onStallsChange?: (stallIds: string[]) => void;
    currentEstablishment?: string;
    onUpdateStallVisuals?: (target: string | string[] | null) => void;
    selectedStall?: string; // Add selectedStall prop from form
    selectedStalls?: string[];
    isMultiSelectMode?: boolean;
    availableAlternatives?: Stall[];
    onSelectAlternative?: (stall: Stall) => void;
}

export default function VendorStallDrawer({
    stall,
    onClose,
    onStallSelect,
    onStallsChange,
    currentEstablishment,
    onUpdateStallVisuals,
    selectedStall,
    selectedStalls,
    isMultiSelectMode = false,
    availableAlternatives,
    onSelectAlternative,
}: VendorStallDrawerProps) {
    // Check if this stall is actually selected in form data
    const isThisStallSelected = Boolean(
        (selectedStall &&
            (selectedStall === stall.stall_number ||
                selectedStall === stall.svg_cell_id ||
                selectedStall === stall.id.toString() ||
                selectedStall === `GYM-${stall.stall_number}` ||
                `GYM-${selectedStall}` === stall.stall_number)) ||
        (selectedStalls &&
            selectedStalls.some(
                (id) =>
                    id === stall.stall_number ||
                    id === stall.svg_cell_id ||
                    id === stall.id.toString() ||
                    id === `GYM-${stall.stall_number}` ||
                    `GYM-${id}` === stall.stall_number,
            )),
    );

    // Use selected theme ONLY if stall is actually selected in form data
    // This prevents auto-selection on drawer open but shows selected theme when appropriate
    const effectiveStatus = isThisStallSelected ? 'selected' : stall.status;

    // Use original stall status for availability checks, not effective status
    const isAvailable = stall.status === 'available';
    const isOccupied = stall.status === 'occupied';
    const isReserved = stall.status === 'reserved';
    const isMaintenance = stall.status === 'maintenance';
    const hasStallData = !!stall?.id; // Show SVG for all stalls with database data

    const headerTheme = getStallDrawerVendorTheme(effectiveStatus);
    const statusColors = getStallSvgColors(effectiveStatus);

    return (
        <>
            <div className="flex flex-col h-full min-h-0 overflow-hidden">
                {/* Header */}
                <div
                    className={`flex items-center justify-between p-3.5 sm:p-4 border-b shadow-xs animate-fadeInDown transition-all duration-300 ${headerTheme.background}`}
                >
                    <div className="flex items-center gap-2.5 sm:gap-3">
                        {/* Status Icon */}
                        <div
                            className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-white/80 dark:bg-black/20 backdrop-blur-sm border-2 transition-all duration-300"
                            style={{
                                borderColor:
                                    getStallSvgColors(stall.status)?.stroke ||
                                    getStallSvgColors('available').stroke,
                            }}
                        >
                            <span className="text-base sm:text-lg">
                                {headerTheme.icon}
                            </span>
                        </div>

                        <div>
                            <h3
                                className={`font-bold text-base sm:text-lg ${headerTheme.title}`}
                            >
                                Stall {stall.stall_number}
                            </h3>
                            <p
                                className={`text-xs sm:text-sm ${headerTheme.subtitle} capitalize`}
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
                        className="p-1.5 sm:p-2 rounded-lg hover:bg-white/20 dark:hover:bg-black/20 text-gray-600 dark:text-gray-300 transition-colors duration-200 cursor-pointer"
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
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6 animate-fadeIn">
                    {/* Stall Information */}
                    <div className="space-y-3 sm:space-y-4">
                        <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-base sm:text-lg border-b border-gray-200 dark:border-gray-800 pb-2">
                            Stall Information
                        </h4>

                        {/* Display SVG stall image based on status */}
                        {hasStallData && (
                            <div className="mb-3 sm:mb-4 p-3 sm:p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                                <div className="flex justify-center">
                                    <img
                                        src={getStallStatusSvg(
                                            stall.status,
                                            isOccupied,
                                        )}
                                        alt={`${stall.status} Stall`}
                                        className="w-full max-h-16 sm:max-h-24 lg:max-h-32 object-contain"
                                    />
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2 capitalize">
                                    {stall.status.replace('_', ' ')} Stall
                                </p>
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-2.5 sm:gap-3">
                            {/* Stall Number */}
                            <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/80 rounded-xl border border-slate-200/70 dark:border-slate-800/70">
                                <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
                                    Stall Number
                                </span>
                                <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                                    Stall {stall.stall_number}
                                </span>
                            </div>

                            {/* Status */}
                            <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/80 rounded-xl border border-slate-200/70 dark:border-slate-800/70">
                                <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
                                    Status
                                </span>
                                <div className="flex items-center gap-2">
                                    <div
                                        className="w-2.5 h-2.5 rounded-full"
                                        style={{
                                            background: statusColors.fill,
                                            border: `1px solid ${statusColors.stroke}`,
                                        }}
                                    />
                                    <span className="text-xs sm:text-sm font-black capitalize text-slate-900 dark:text-white">
                                        {stall.status}
                                    </span>
                                </div>
                            </div>

                            {/* Rental Rate */}
                            <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/80 rounded-xl border border-slate-200/70 dark:border-slate-800/70">
                                <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
                                    Monthly Rental Rate
                                </span>
                                <span className="text-xs sm:text-sm font-black text-emerald-600 dark:text-emerald-400">
                                    ₱
                                    {stall.rental_rate?.toLocaleString() || '0'}
                                </span>
                            </div>

                            {/* Establishment */}
                            <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/80 rounded-xl border border-slate-200/70 dark:border-slate-800/70">
                                <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
                                    Establishment
                                </span>
                                <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 capitalize">
                                    {stall.establishment?.replace('_', ' ') ||
                                        'Not specified'}
                                </span>
                            </div>

                            {/* Section */}
                            {stall.section_name && (
                                <div className="flex items-center justify-between p-3 bg-blue-50/70 dark:bg-blue-950/30 rounded-xl border border-blue-200/70 dark:border-blue-800/50">
                                    <span className="text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-300">
                                        Market Section
                                    </span>
                                    <span className="text-xs sm:text-sm font-black text-blue-900 dark:text-blue-100">
                                        {stall.section_name}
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

                        {isReserved ? (
                            <div className="space-y-4">
                                {/* Hold Details Card */}
                                <div className="rounded-xl border border-amber-300/80 bg-gradient-to-br from-amber-50 to-amber-100/40 p-4 shadow-2xs dark:border-amber-800/60 dark:from-amber-950/40 dark:to-amber-900/20">
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 ring-1 ring-amber-500/25 dark:bg-amber-400/10 dark:text-amber-400">
                                            <Clock className="h-5 w-5 animate-pulse" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h5 className="text-sm font-bold text-amber-950 dark:text-amber-100">
                                                    Reserved (Pending Security Deposit)
                                                </h5>
                                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                                                    Payment Hold
                                                </span>
                                            </div>

                                            <p className="mt-1.5 text-xs leading-relaxed text-amber-900/80 dark:text-amber-200/80">
                                                An applicant has been approved for this stall and has an official grace period to settle their security deposit at the MEEDO cashier.
                                            </p>

                                            {/* Terms / Timeline Summary */}
                                            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-amber-200/70 dark:border-amber-800/50">
                                                <div className="flex items-center gap-1.5 text-xs text-amber-900 dark:text-amber-200">
                                                    <span className="font-semibold text-amber-700 dark:text-amber-400">Required Deposit:</span>
                                                    <span className="font-bold">₱{stall.rental_rate?.toLocaleString() || '0'}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-xs text-amber-900 dark:text-amber-200">
                                                    <span className="font-semibold text-amber-700 dark:text-amber-400">Hold Expiry:</span>
                                                    <span className="font-bold">
                                                        {typeof stall.deposit_expiry_days === 'number'
                                                            ? stall.deposit_expiry_days > 0
                                                                ? `~${stall.deposit_expiry_days} day${stall.deposit_expiry_days === 1 ? '' : 's'} left`
                                                                : 'Expiring today'
                                                            : '3 to 5 business days'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* MEEDO Policy Note */}
                                    <div className="mt-3 rounded-lg bg-amber-200/40 p-2.5 text-[11px] text-amber-900 dark:bg-amber-900/30 dark:text-amber-300 leading-normal flex items-start gap-2">
                                        <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                                        <span>
                                            <strong>Automatic Re-opening:</strong> If the security deposit is unpaid before the deadline, MEEDO automatically releases this stall back to <strong>Available</strong>.
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div
                                className={getStallDrawerContentPanelClasses(
                                    headerTheme,
                                )}
                            >
                                <div className="flex items-start gap-3">
                                    <div
                                        className={`mt-0.5 h-5 w-5 ${headerTheme.contentIcon}`}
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
                                            className={`mb-1 font-medium capitalize ${headerTheme.contentHeading}`}
                                        >
                                            {isThisStallSelected
                                                ? 'Selected'
                                                : stall.status.replace('_', ' ')}
                                        </h5>
                                        <p
                                            className={`text-sm ${headerTheme.contentBody}`}
                                        >
                                            {isThisStallSelected &&
                                                'This stall has been successfully selected for your rental application. You can proceed with the next steps.'}
                                            {isAvailable &&
                                                'This stall is available for rental application. Click "Select This Stall" to proceed with your application.'}
                                            {isOccupied &&
                                                'This stall is currently occupied by another vendor. Please check back later or select an available stall nearby.'}
                                            {isMaintenance &&
                                                'This stall is under maintenance. Please check back later for availability.'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Alternative Available Stalls Section (shown when stall is reserved or occupied) */}
                        {(isReserved || isOccupied) &&
                            availableAlternatives &&
                            availableAlternatives.length > 0 && (
                                <div className="space-y-2.5 pt-2">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-1.5">
                                            <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                                Available Stalls Nearby
                                            </h5>
                                        </div>
                                        <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                            {availableAlternatives.length} ready to apply
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 gap-2">
                                        {availableAlternatives.map((alt) => (
                                            <div
                                                key={alt.id}
                                                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-3 shadow-2xs transition-all hover:border-emerald-500 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-emerald-500/80"
                                            >
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-400">
                                                        <Store className="h-4 w-4" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-1.5">
                                                            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                                                Stall {alt.stall_number}
                                                            </p>
                                                            <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                                Available
                                                            </span>
                                                        </div>
                                                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                                            ₱{alt.rental_rate?.toLocaleString() || '0'}/mo
                                                            {alt.section_name && ` · ${alt.section_name}`}
                                                        </p>
                                                    </div>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => onSelectAlternative?.(alt)}
                                                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white px-3 py-1.5 text-xs font-bold shadow-2xs transition-all cursor-pointer shrink-0 ml-2"
                                                >
                                                    <span>Switch</span>
                                                    <ArrowRight className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="border-t p-3.5 sm:p-4 pb-5 sm:pb-4 bg-slate-50/90 dark:bg-slate-900/90 backdrop-blur-md animate-fadeInUp">
                    <div className="flex gap-2.5 sm:gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 px-4 h-11 sm:h-12 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200 font-bold cursor-pointer text-xs sm:text-sm shadow-2xs"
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
                                    selectedStall,
                                    selectedStalls,
                                    onStallSelect,
                                    onStallsChange,
                                    onUpdateStallVisuals,
                                    onClose,
                                    isMultiSelectMode,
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
                                                            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                                            clipRule="evenodd"
                                                        />
                                                    </svg>
                                                    Remove from Selection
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
                                                    Select This Stall
                                                </>
                                            )}
                                        </div>
                                    </button>
                                );
                            })()}
                        {isOccupied && (
                            <>
                                {availableAlternatives && availableAlternatives.length > 0 ? (
                                    <button
                                        type="button"
                                        onClick={() => onSelectAlternative?.(availableAlternatives[0])}
                                        className="flex-1 px-4 h-11 sm:h-12 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs sm:text-sm shadow-sm shadow-emerald-600/20 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                    >
                                        <span>Switch to Stall {availableAlternatives[0].stall_number}</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </button>
                                ) : (
                                    <button
                                        disabled
                                        className="flex-1 px-4 h-11 sm:h-12 bg-slate-300 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-xl cursor-not-allowed opacity-70 font-bold text-xs sm:text-sm"
                                    >
                                        Occupied
                                    </button>
                                )}
                            </>
                        )}
                        {isReserved && (
                            <>
                                {availableAlternatives && availableAlternatives.length > 0 ? (
                                    <button
                                        type="button"
                                        onClick={() => onSelectAlternative?.(availableAlternatives[0])}
                                        className="flex-1 px-4 h-11 sm:h-12 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs sm:text-sm shadow-sm shadow-emerald-600/20 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                    >
                                        <span>Switch to Stall {availableAlternatives[0].stall_number}</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </button>
                                ) : (
                                    <button
                                        disabled
                                        className="flex-1 px-4 h-11 sm:h-12 bg-amber-500 text-white rounded-xl cursor-not-allowed opacity-80 font-bold text-xs sm:text-sm shadow-sm shadow-amber-500/20"
                                    >
                                        Reserved (Hold Active)
                                    </button>
                                )}
                            </>
                        )}
                        {isMaintenance && (
                            <button
                                disabled
                                className="flex-1 px-4 h-11 sm:h-12 bg-slate-500 text-white rounded-xl cursor-not-allowed opacity-70 font-bold text-xs sm:text-sm"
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
