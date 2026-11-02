import { History, Phone, Store, Users } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    avatarRatingStyles,
    medals,
    payerCardBg,
    ratingConfig,
} from '@/consts/color';
import type { VendorPaymentRow } from './payment_types';

interface PaymentTableMobileCardsProps {
    vendors: VendorPaymentRow[];
    loading?: boolean;
    onSelectVendor: (vendor: VendorPaymentRow) => void;
    top3Ids: Map<number, number>;
}

export function PaymentTableMobileCards({
    vendors,
    loading = false,
    onSelectVendor,
    top3Ids,
}: PaymentTableMobileCardsProps) {
    return (
        <div className="md:hidden space-y-2 px-3 pb-3">
            {loading ? (
                <div className="rounded-lg border p-3 shadow-xs">
                    <div className="animate-pulse space-y-2">
                        <div className="flex items-center gap-2.5">
                            <div className="h-7 w-7 rounded-full bg-slate-200 dark:bg-slate-700" />
                            <div className="h-3.5 w-36 rounded bg-slate-200 dark:bg-slate-700" />
                        </div>
                        <div className="h-3 w-48 rounded bg-slate-200 dark:bg-slate-700" />
                        <div className="h-8 w-full rounded bg-slate-200 dark:bg-slate-700" />
                    </div>
                </div>
            ) : vendors.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 opacity-60">
                    <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-full mb-2">
                        <Users className="h-5 w-5 text-gray-400" />
                    </div>
                    <p className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                        No vendors found
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        Only vendors with active stalls are listed
                    </p>
                </div>
            ) : (
                vendors.map((vendor) => {
                    const medalIndex = top3Ids.get(vendor.id);
                    const cfg =
                        ratingConfig[vendor.payer_rating] ??
                        ratingConfig.neutral;
                    const avatarClass =
                        avatarRatingStyles[vendor.payer_rating] ??
                        'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
                    const cardBgClass =
                        payerCardBg[vendor.payer_rating] ??
                        'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800';

                    const stalls = vendor.active_stalls;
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
                    const stallPreview = stalls
                        .map((s) => s.stall.stall_number)
                        .join(', ');

                    return (
                        <div
                            key={vendor.id}
                            className={`rounded-xl border-2 border-blue-300 dark:border-blue-700/80 border-l-[4px] border-l-blue-600 dark:border-l-blue-400 p-3.5 shadow-xs hover:shadow-md transition-all duration-200 space-y-2.5 bg-white dark:bg-slate-900 ${cardBgClass}`}
                        >
                            {/* Top row: Avatar + Name + Medal + Payer Rating */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    {medalIndex !== undefined && (
                                        <span
                                            className="text-xl leading-none shrink-0"
                                            title={`Top ${medalIndex + 1} Payer`}
                                        >
                                            {medals[medalIndex]}
                                        </span>
                                    )}
                                    <Avatar className="h-7 w-7 border border-slate-200 dark:border-slate-700">
                                        <AvatarFallback
                                            className={`${avatarClass} text-xs font-bold`}
                                        >
                                            {vendor.first_name[0]}
                                            {vendor.last_name[0]}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <h3 className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                                            {vendor.first_name}{' '}
                                            {vendor.last_name}
                                        </h3>
                                        <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                            {vendor.email}
                                        </p>
                                    </div>
                                </div>
                                <span
                                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${cfg.bg} ${cfg.text}`}
                                >
                                    <span
                                        className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`}
                                    />
                                    {cfg.label}
                                </span>
                            </div>

                            {/* Middle details grid */}
                            <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-100 dark:border-slate-800">
                                <div>
                                    <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-medium block">
                                        Stalls ({stalls.length})
                                    </span>
                                    <div className="flex items-center gap-1 mt-0.5">
                                        <Store className="h-3 w-3 text-slate-400 shrink-0" />
                                        <span className="font-medium text-xs text-slate-800 dark:text-slate-200 truncate">
                                            {stallPreview || '—'}
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-medium block">
                                        Balance Due
                                    </span>
                                    <span
                                        className={`font-bold text-xs ${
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
                                    <span className="text-[9px] text-slate-400 dark:text-slate-500 block leading-tight">
                                        {totalBalanceDue > 0
                                            ? hasOverdue
                                                ? maxOverdueMonths > 1
                                                    ? `Overdue by ${maxOverdueMonths} months`
                                                    : 'Overdue by 1 month'
                                                : 'Due this month'
                                            : 'Paid for this month'}
                                    </span>
                                </div>

                                {vendor.contact_number && (
                                    <div className="col-span-2 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                                        <Phone className="h-3 w-3 shrink-0 text-slate-400" />
                                        <span>{vendor.contact_number}</span>
                                    </div>
                                )}
                            </div>

                            {/* Bottom action button */}
                            <div className="pt-1">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="w-full h-7 text-xs flex items-center justify-center gap-1.5 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950"
                                    onClick={() => onSelectVendor(vendor)}
                                    aria-label={`View history for ${vendor.first_name} ${vendor.last_name}`}
                                >
                                    <History className="h-3.5 w-3.5" />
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
