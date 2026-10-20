import {
    AlertCircle,
    AlertTriangle,
    Calendar,
    CheckCircle2,
    Clock,
    FileText,
    MapPin,
    Search,
    Store,
    User,
} from 'lucide-react';
import React, { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ActiveRentalItem } from './types';

interface ActiveContractsTableProps {
    rentals: ActiveRentalItem[];
    onTerminate: (rental: ActiveRentalItem) => void;
}

export const ActiveContractsTable: React.FC<ActiveContractsTableProps> = ({
    rentals,
    onTerminate,
}) => {
    const [search, setSearch] = useState('');

    const filteredRentals = rentals.filter((r) => {
        const term = search.toLowerCase();
        return (
            r.stall_number.toLowerCase().includes(term) ||
            r.vendor_name.toLowerCase().includes(term) ||
            r.establishment_name.toLowerCase().includes(term) ||
            (r.section_name?.toLowerCase().includes(term) ?? false)
        );
    });

    return (
        <div className="space-y-4">
            {/* Search toolbar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5">
                <div className="relative w-full sm:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <Input
                        aria-label="Search active stall or vendor"
                        placeholder="Search active stall or vendor..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 h-9 text-xs rounded-xl bg-slate-50 dark:bg-[#121824] border-slate-200 dark:border-slate-800"
                    />
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 self-end sm:self-center">
                    Showing <span className="font-semibold text-slate-800 dark:text-slate-200">{filteredRentals.length}</span> of {rentals.length} active leases
                </div>
            </div>

            {filteredRentals.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 p-12 text-center">
                    <Store className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        No active contracts match your search.
                    </p>
                </div>
            ) : (
                <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-[#121824] overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                <tr>
                                    <th scope="col" className="px-4 py-3">Stall & Location</th>
                                    <th scope="col" className="px-4 py-3">Vendor</th>
                                    <th scope="col" className="px-4 py-3">Monthly Rent</th>
                                    <th scope="col" className="px-4 py-3">Tenancy Period</th>
                                    <th scope="col" className="px-4 py-3">Balance Status</th>
                                    <th scope="col" className="px-4 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                                {filteredRentals.map((rental) => {
                                    const hasBalance = rental.outstanding_balance > 0;

                                    return (
                                        <tr
                                            key={rental.rental_id}
                                            className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors"
                                        >
                                            {/* Stall & Location */}
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="h-8 w-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs shrink-0">
                                                        <Store className="h-4 w-4" />
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-slate-900 dark:text-slate-100">
                                                            Stall #{rental.stall_number}
                                                        </div>
                                                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                                            {rental.establishment_name}
                                                            {rental.section_name ? ` (${rental.section_name})` : ''}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Vendor */}
                                            <td className="px-4 py-3.5">
                                                <div className="font-semibold text-slate-800 dark:text-slate-200">
                                                    {rental.vendor_name}
                                                </div>
                                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                                    {rental.vendor_contact || rental.vendor_email || 'No contact info'}
                                                </div>
                                            </td>

                                            {/* Monthly Rent */}
                                            <td className="px-4 py-3.5 font-mono text-slate-800 dark:text-slate-200">
                                                ₱
                                                {Number(rental.monthly_rent).toLocaleString('en-US', {
                                                    minimumFractionDigits: 2,
                                                })}
                                            </td>

                                            {/* Tenancy Period */}
                                            <td className="px-4 py-3.5 text-slate-600 dark:text-slate-400 text-[11px]">
                                                <div>From: {rental.start_date}</div>
                                                <div>To: {rental.end_date}</div>
                                            </td>

                                            {/* Balance Status */}
                                            <td className="px-4 py-3.5">
                                                {hasBalance ? (
                                                    <Badge
                                                        variant="destructive"
                                                        className="text-[10px] font-bold px-2 py-0.5"
                                                    >
                                                        Unpaid ₱
                                                        {Number(rental.outstanding_balance).toLocaleString('en-US', {
                                                            minimumFractionDigits: 2,
                                                        })}
                                                    </Badge>
                                                ) : (
                                                    <Badge
                                                        variant="outline"
                                                        className="border-emerald-500/40 text-emerald-700 bg-emerald-500/10 dark:text-emerald-300 text-[10px] font-medium px-2 py-0.5"
                                                    >
                                                        <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-600" />
                                                        Clear
                                                    </Badge>
                                                )}
                                            </td>

                                            {/* Action */}
                                            <td className="px-4 py-3.5 text-right">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => onTerminate(rental)}
                                                    className="rounded-xl text-xs h-7.5 px-3 font-semibold text-rose-600 hover:text-rose-700 border-rose-200 hover:bg-rose-50 dark:border-rose-900/60 dark:hover:bg-rose-950/40"
                                                >
                                                    <AlertTriangle className="h-3.5 w-3.5 mr-1" />
                                                    Force Terminate
                                                </Button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};
