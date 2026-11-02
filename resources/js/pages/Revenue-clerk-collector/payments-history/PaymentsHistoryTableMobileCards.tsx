import { Eye, Phone, Store, Users } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    avatarRatingStyles,
    medals,
    payerCardBg,
    ratingConfig,
} from '@/consts/color';
import type { VendorPaymentRow } from './types';

interface PaymentsHistoryTableMobileCardsProps {
    vendors: VendorPaymentRow[];
    loading?: boolean;
    onSelectVendor: (vendor: VendorPaymentRow) => void;
    top3Ids?: Map<number, number>;
}

function getPayerCardTheme(rating: string) {
    if (rating === 'good') {
        return {
            border: 'border border-emerald-200/80 dark:border-emerald-900/60',
            bg: 'bg-gradient-to-br from-emerald-50/60 via-teal-50/20 to-slate-50/60 dark:from-emerald-950/30 dark:via-[#131622] dark:to-[#11141F]',
            headerBg: 'bg-emerald-50/40 dark:bg-emerald-950/20',
        };
    }
    if (rating === 'bad') {
        return {
            border: 'border border-rose-200/80 dark:border-rose-900/60',
            bg: 'bg-gradient-to-br from-rose-50/60 via-rose-50/15 to-slate-50/60 dark:from-rose-950/30 dark:via-[#131622] dark:to-[#11141F]',
            headerBg: 'bg-rose-50/40 dark:bg-rose-950/20',
        };
    }
    // Neutral
    return {
        border: 'border border-amber-200/80 dark:border-amber-900/60',
        bg: 'bg-gradient-to-br from-amber-50/60 via-orange-50/15 to-slate-50/60 dark:from-amber-950/30 dark:via-[#131622] dark:to-[#11141F]',
        headerBg: 'bg-amber-50/40 dark:bg-amber-950/20',
    };
}

export function PaymentsHistoryTableMobileCards({
    vendors,
    loading = false,
    onSelectVendor,
    top3Ids,
}: PaymentsHistoryTableMobileCardsProps) {
    return (
        <div className="lg:hidden space-y-3 pt-2">
            {loading ? (
                <div className="rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-800 p-4 shadow-xs">
                    <div className="animate-pulse space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-700" />
                            <div className="h-4 w-40 rounded bg-slate-200 dark:bg-slate-700" />
                        </div>
                        <div className="h-3 w-56 rounded bg-slate-200 dark:bg-slate-700" />
                        <div className="h-9 w-full rounded bg-slate-200 dark:bg-slate-700" />
                    </div>
                </div>
            ) : vendors.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 px-4 text-center rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 bg-white/70 dark:bg-gray-800/40">
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-full mb-3 shadow-xs">
                        <Users className="h-6 w-6 text-gray-400" />
                    </div>
                    <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                        No vendors found
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        Only vendors with active stalls are listed
                    </p>
                </div>
            ) : (
                vendors.map((vendor) => {
                    const cfg =
                        ratingConfig[vendor.payer_rating] ??
                        ratingConfig.neutral;
                    const medalIndex = top3Ids?.get(vendor.id);
                    const theme = getPayerCardTheme(vendor.payer_rating);
                    const stalls = vendor.active_stalls || [];
                    const totalBalanceDue = stalls.reduce(
                        (sum, s) => sum + (s.current_balance ?? s.balance ?? 0),
                        0,
                    );
                    const overdueStalls = stalls.filter(
                        (s) => s.payment_status === 'overdue' || s.status === 'overdue',
                    );
                    const hasOverdue = overdueStalls.length > 0;
                    const maxOverdueMonths = Math.max(
                        0,
                        ...overdueStalls.map((s) => s.overdue_months || 1),
                    );

                    return (
                        <div
                            key={vendor.id}
                            onClick={() => onSelectVendor(vendor)}
                            className={`relative rounded-2xl ${theme.border} ${theme.bg} shadow-xs hover:shadow-md overflow-hidden transition-all duration-150 cursor-pointer`}
                        >
                            {/* Corner Status Badge sticking directly to Top-Right Corner */}
                            <div className="absolute top-0 right-0 z-10">
                                <span
                                    className={`inline-flex items-center px-3 py-1 rounded-bl-xl text-xs font-bold border-b border-l shadow-2xs ${cfg.bg} ${cfg.text}`}
                                >
                                    {cfg.label}
                                </span>
                            </div>

                            {/* Layer 1: Tinted Header */}
                            <div className={`${theme.headerBg} px-3.5 py-2.5 border-b border-gray-200/60 dark:border-gray-800/80 flex items-center justify-between gap-3 pr-24`}>
                                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                    <Avatar className="h-8 w-8 border border-gray-200 dark:border-gray-700 shrink-0 shadow-2xs">
                                        <AvatarFallback
                                            className={`text-xs font-bold ${
                                                avatarRatingStyles[
                                                    vendor.payer_rating
                                                ] ?? avatarRatingStyles.neutral
                                            }`}
                                        >
                                            {vendor.first_name?.[0] ?? ''}
                                            {vendor.last_name?.[0] ?? ''}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="min-w-0">
                                        <h3 className="font-bold text-sm text-gray-900 dark:text-gray-100 flex items-center gap-1 truncate">
                                            {medalIndex !== undefined && (
                                                <span
                                                    className="text-sm shrink-0"
                                                    title={`Top ${medalIndex + 1} Payer`}
                                                >
                                                    {medals[medalIndex]}
                                                </span>
                                            )}
                                            <span>
                                                {vendor.first_name}{' '}
                                                {vendor.last_name}
                                            </span>
                                        </h3>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                            {vendor.email}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Layer 2: Details Body */}
                            <div className="p-3.5 space-y-2.5 text-xs">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <span className="text-[10px] text-gray-500 dark:text-gray-400 block uppercase tracking-wider font-semibold">
                                            Active Stalls
                                        </span>
                                        <p className="font-bold text-gray-800 dark:text-gray-200 inline-flex items-center gap-1.5 truncate mt-0.5">
                                            <Store className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                                            {stalls.length === 0 ? (
                                                '—'
                                            ) : stalls.length === 1 ? (
                                                stalls[0].stall.stall_number
                                            ) : (
                                                <>
                                                    <span>{stalls[0].stall.stall_number}</span>
                                                    <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                                        +{stalls.length - 1}
                                                    </span>
                                                </>
                                            )}
                                        </p>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <span className="text-[10px] text-gray-500 dark:text-gray-400 block uppercase tracking-wider font-semibold">
                                            Balance Due
                                        </span>
                                        <span
                                            className={`font-bold text-xs block ${
                                                totalBalanceDue > 0
                                                    ? hasOverdue
                                                        ? 'text-rose-600 dark:text-rose-400'
                                                        : 'text-blue-600 dark:text-blue-400'
                                                    : 'text-emerald-600 dark:text-emerald-400'
                                            }`}
                                        >
                                            {totalBalanceDue > 0
                                                ? `₱${totalBalanceDue.toLocaleString('en-PH', {
                                                      minimumFractionDigits: 2,
                                                  })}`
                                                : '₱0.00 Due'}
                                        </span>
                                        <span className="text-[9px] text-gray-400 dark:text-gray-500 block leading-tight">
                                            {totalBalanceDue > 0
                                                ? hasOverdue
                                                    ? maxOverdueMonths > 1
                                                        ? `Overdue by ${maxOverdueMonths} months`
                                                        : 'Overdue by 1 month'
                                                    : 'Due this month'
                                                : 'Paid for this month'}
                                        </span>
                                    </div>
                                </div>
                                {vendor.contact_number && (
                                    <div className="pt-2 border-t border-gray-100 dark:border-gray-800/60 flex items-center gap-1 text-[11px] text-gray-600 dark:text-gray-400">
                                        <Phone className="h-3 w-3 text-gray-400 shrink-0" />
                                        <span>{vendor.contact_number}</span>
                                    </div>
                                )}
                            </div>

                            {/* Layer 3: Card Footer */}
                            <div className="px-3.5 py-2 border-t border-gray-200/60 dark:border-gray-800/80 flex items-center justify-between">
                                <span className="text-[11px] text-gray-500 dark:text-gray-400">
                                    Tap to view ledger & dues
                                </span>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onSelectVendor(vendor);
                                    }}
                                    className="h-7.5 px-3 text-xs font-bold rounded-xl bg-white/90 dark:bg-gray-800 text-gray-800 dark:text-gray-200 border-gray-200 dark:border-gray-700 cursor-pointer shadow-2xs inline-flex items-center gap-1.5"
                                >
                                    <Eye className="h-3.5 w-3.5 text-gray-500" />
                                    View History
                                </Button>
                            </div>
                        </div>
                    );
                })
            )}
        </div>
    );
}
