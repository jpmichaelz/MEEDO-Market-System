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
    onSelectVendor: (vendorId: number) => void;
    top3Ids?: Map<number, number>;
}

export function PaymentsHistoryTableMobileCards({
    vendors,
    loading = false,
    onSelectVendor,
    top3Ids,
}: PaymentsHistoryTableMobileCardsProps) {
    return (
        <div className="lg:hidden space-y-2.5 p-2.5 sm:p-3">
            {loading ? (
                <div className="rounded-lg border p-4 shadow-sm">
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
                <div className="flex flex-col items-center justify-center py-8 opacity-60">
                    <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-full mb-3">
                        <Users className="h-6 w-6 text-gray-400" />
                    </div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        No vendors found
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Only vendors with active stalls are listed
                    </p>
                </div>
            ) : (
                vendors.map((vendor) => {
                    const stallPreview = vendor.active_stalls
                        .slice(0, 2)
                        .map((s) => s.stall.stall_number)
                        .join(', ');
                    const cfg =
                        ratingConfig[vendor.payer_rating] ??
                        ratingConfig.neutral;
                    const medalIndex = top3Ids?.get(vendor.id);
                    const bgClass =
                        payerCardBg[vendor.payer_rating] ??
                        'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-700';

                    return (
                        <div
                            key={vendor.id}
                            className={`rounded-xl border-2 border-blue-300 dark:border-blue-700/80 border-l-[4px] border-l-blue-600 dark:border-l-blue-400 p-4 shadow-xs hover:shadow-md transition-all duration-200 bg-white dark:bg-slate-900 ${bgClass}`}
                        >
                            <div className="flex items-start justify-between gap-3 mb-3">
                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                    <Avatar className="h-8 w-8 border border-gray-200 dark:border-gray-700 shrink-0">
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
                                        <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100 flex items-center gap-1 truncate">
                                            {medalIndex !== undefined && (
                                                <span
                                                    className="text-base shrink-0 animate-bounce"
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
                                <span
                                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold shrink-0 ${cfg.bg} ${cfg.text}`}
                                >
                                    <span
                                        className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`}
                                    />
                                    {cfg.label}
                                </span>
                            </div>

                            <div className="flex items-center justify-between mb-3 gap-3">
                                <div className="min-w-0">
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                        Active Stalls
                                    </p>
                                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 inline-flex items-center gap-1 truncate">
                                        <Store className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                        {vendor.active_stalls.length === 0
                                            ? '—'
                                            : `${stallPreview}${
                                                  vendor.active_stalls.length >
                                                  2
                                                      ? ` +${vendor.active_stalls.length - 2}`
                                                      : ''
                                              } (${vendor.active_stalls.length})`}
                                    </p>
                                </div>
                                <div className="text-right shrink-0">
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                        Contact
                                    </p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 inline-flex items-center gap-1">
                                        <Phone className="h-3.5 w-3.5" />
                                        {vendor.contact_number || '—'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center justify-end pt-3 border-t border-gray-100 dark:border-gray-700">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => onSelectVendor(vendor.id)}
                                    className="h-8 px-3 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 transition-colors"
                                >
                                    <Eye className="h-4 w-4 mr-1" />
                                    View
                                </Button>
                            </div>
                        </div>
                    );
                })
            )}
        </div>
    );
}
