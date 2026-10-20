import {
    Archive,
    Calendar,
    FileCheck,
    FileText,
    MapPin,
    Printer,
    Search,
    ShieldAlert,
    Store,
    User,
} from 'lucide-react';
import React, { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { TerminatedRentalItem } from './types';

interface TerminatedArchiveTableProps {
    rentals: TerminatedRentalItem[];
    onPrintNotice: (rental: TerminatedRentalItem) => void;
}

export const TerminatedArchiveTable: React.FC<TerminatedArchiveTableProps> = ({
    rentals,
    onPrintNotice,
}) => {
    const [search, setSearch] = useState('');

    const filteredRentals = rentals.filter((r) => {
        const term = search.toLowerCase();
        return (
            r.stall_number.toLowerCase().includes(term) ||
            r.vendor_name.toLowerCase().includes(term) ||
            r.establishment_name.toLowerCase().includes(term) ||
            (r.termination_reason?.toLowerCase().includes(term) ?? false) ||
            (r.terminated_by_name?.toLowerCase().includes(term) ?? false)
        );
    });

    return (
        <div className="space-y-4">
            {/* Search toolbar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5">
                <div className="relative w-full sm:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <Input
                        aria-label="Search archived terminations"
                        placeholder="Search archived terminations..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 h-9 text-xs rounded-xl bg-slate-50 dark:bg-[#121824] border-slate-200 dark:border-slate-800"
                    />
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 self-end sm:self-center">
                    Showing <span className="font-semibold text-slate-800 dark:text-slate-200">{filteredRentals.length}</span> of {rentals.length} archived records
                </div>
            </div>

            {filteredRentals.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 p-12 text-center">
                    <Archive className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        No archived contract terminations found.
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
                                    <th scope="col" className="px-4 py-3">Termination Reason</th>
                                    <th scope="col" className="px-4 py-3">Closed Date & Officer</th>
                                    <th scope="col" className="px-4 py-3">Override Status</th>
                                    <th scope="col" className="px-4 py-3 text-right">Official Document</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                                {filteredRentals.map((rental) => (
                                    <tr
                                        key={rental.rental_id}
                                        className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors"
                                    >
                                        {/* Stall & Location */}
                                        <td className="px-4 py-3.5">
                                            <div className="flex items-center gap-2.5">
                                                <div className="h-8 w-8 rounded-lg bg-slate-500/10 text-slate-600 dark:text-slate-400 flex items-center justify-center font-bold text-xs shrink-0">
                                                    <Store className="h-4 w-4" />
                                                </div>
                                                <div>
                                                    <div className="font-bold text-slate-900 dark:text-slate-100">
                                                        Stall #{rental.stall_number}
                                                    </div>
                                                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                                        {rental.establishment_name}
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
                                                {rental.vendor_contact || 'No contact'}
                                            </div>
                                        </td>

                                        {/* Termination Reason */}
                                        <td className="px-4 py-3.5">
                                            <Badge
                                                variant="outline"
                                                className="capitalize font-semibold text-[10px] px-2 py-0.5"
                                            >
                                                {rental.termination_reason.replace(/_/g, ' ')}
                                            </Badge>
                                            {rental.termination_notes && (
                                                <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-xs mt-0.5">
                                                    {rental.termination_notes}
                                                </p>
                                            )}
                                        </td>

                                        {/* Closed Date & Officer */}
                                        <td className="px-4 py-3.5 text-[11px] text-slate-700 dark:text-slate-300">
                                            <div className="font-semibold">{rental.terminated_at}</div>
                                            <div className="text-slate-400">By: {rental.terminated_by_name || 'Supervisor'}</div>
                                        </td>

                                        {/* Override Status */}
                                        <td className="px-4 py-3.5">
                                            {rental.balance_override ? (
                                                <Badge
                                                    variant="outline"
                                                    className="border-amber-500/40 text-amber-700 bg-amber-500/10 dark:text-amber-300 text-[10px] font-semibold px-2 py-0.5"
                                                >
                                                    Supervisor Override
                                                </Badge>
                                            ) : (
                                                <span className="text-[11px] text-slate-400">Standard</span>
                                            )}
                                        </td>

                                        {/* Action: Print Notice */}
                                        <td className="px-4 py-3.5 text-right">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => onPrintNotice(rental)}
                                                className="rounded-xl text-xs h-7.5 px-3 font-semibold gap-1.5 shadow-2xs"
                                            >
                                                <Printer className="h-3.5 w-3.5" />
                                                Print Notice
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};
