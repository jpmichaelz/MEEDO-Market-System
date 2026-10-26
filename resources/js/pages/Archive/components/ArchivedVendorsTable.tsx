import axios from 'axios';
import {
    AlertTriangle,
    Calendar,
    CheckCircle2,
    Mail,
    Phone,
    RotateCcw,
    Search,
    ShieldAlert,
    Store,
    Trash2,
    UserX,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

export type ArchivedVendor = {
    user_id: number;
    username: string;
    vendor_id?: number;
    first_name: string;
    last_name: string;
    full_name: string;
    email: string | null;
    contact_number: string | null;
    stalls: string[];
    rentals_count: number;
    deleted_at: string | null;
    deleted_at_raw: string | null;
};

interface ArchivedVendorsTableProps {
    vendors: ArchivedVendor[];
    canRestore?: boolean;
    canDelete?: boolean;
    onReload: () => void;
}

export function ArchivedVendorsTable({
    vendors = [],
    canRestore = true,
    canDelete = true,
    onReload,
}: ArchivedVendorsTableProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    // Modal states
    const [vendorToRestore, setVendorToRestore] =
        useState<ArchivedVendor | null>(null);
    const [isRestoreOpen, setIsRestoreOpen] = useState(false);
    const [isRestoring, setIsRestoring] = useState(false);

    const [vendorToDelete, setVendorToDelete] =
        useState<ArchivedVendor | null>(null);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteConfirmationText, setDeleteConfirmationText] = useState('');

    // Instant in-memory filtering
    const filteredVendors = useMemo(() => {
        if (!searchTerm.trim()) return vendors;
        const q = searchTerm.toLowerCase();

        return vendors.filter((v) => {
            const name = (v.full_name || '').toLowerCase();
            const username = (v.username || '').toLowerCase();
            const email = (v.email || '').toLowerCase();
            const phone = (v.contact_number || '').toLowerCase();
            const stallsStr = (v.stalls || []).join(' ').toLowerCase();

            return (
                name.includes(q) ||
                username.includes(q) ||
                email.includes(q) ||
                phone.includes(q) ||
                stallsStr.includes(q)
            );
        });
    }, [vendors, searchTerm]);

    const totalPages = Math.max(1, Math.ceil(filteredVendors.length / pageSize));
    const paginatedVendors = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredVendors.slice(start, start + pageSize);
    }, [filteredVendors, currentPage, pageSize]);

    // Handle Confirm Restore
    const handleConfirmRestore = async () => {
        if (!vendorToRestore) return;
        setIsRestoring(true);
        try {
            const response = await axios.post(
                `/market-supervisor/vendors/${vendorToRestore.user_id}/restore`,
                {},
                {
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                },
            );

            if (response.data?.success || response.status === 200) {
                toast.success(
                    response.data?.message || 'Vendor restored successfully.',
                );
                setIsRestoreOpen(false);
                setVendorToRestore(null);
                onReload();
            } else {
                toast.error(
                    response.data?.message || 'Failed to restore vendor.',
                );
            }
        } catch (error: any) {
            console.error('Restore error:', error);
            toast.error(
                error.response?.data?.message || 'Failed to restore vendor.',
            );
        } finally {
            setIsRestoring(false);
        }
    };

    // Handle Confirm Permanent Delete
    const handleConfirmPermanentDelete = async () => {
        if (!vendorToDelete) return;
        setIsDeleting(true);
        try {
            const response = await axios.delete(
                `/market-supervisor/vendors/${vendorToDelete.user_id}/force-delete`,
                {
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                },
            );

            if (response.data?.success || response.status === 200) {
                toast.success(
                    response.data?.message ||
                        'Vendor permanently deleted.',
                );
                setIsDeleteOpen(false);
                setVendorToDelete(null);
                onReload();
            } else {
                toast.error(
                    response.data?.message ||
                        'Failed to permanently delete vendor.',
                );
            }
        } catch (error: any) {
            console.error('Force delete error:', error);
            toast.error(
                error.response?.data?.message ||
                'Failed to permanently delete vendor.',
            );
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="space-y-4">
            {/* Header & Filter Toolbar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 px-3 sm:px-4 py-3 bg-white dark:bg-[#161B26] border border-slate-200/90 dark:border-white/5 rounded-xl shadow-2xs">
                <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200/80 dark:border-rose-900/60">
                        <UserX className="w-4 h-4" />
                    </div>
                    <div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            Archived Vendors ({filteredVendors.length})
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Soft-deleted vendor accounts with preserved financial & contract history
                        </p>
                    </div>
                </div>

                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <Input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                        placeholder="Search by name, email, stall..."
                        className="pl-8 h-8 text-xs bg-slate-50/50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 rounded-lg"
                    />
                    {searchTerm && (
                        <button
                            type="button"
                            aria-label="Clear search input"
                            onClick={() => setSearchTerm('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 hover:text-slate-600"
                        >
                            Clear
                        </button>
                    )}
                </div>
            </div>

            {/* Vendors Content */}
            <div className="rounded-xl border border-slate-200/90 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-2xs overflow-hidden">
                {paginatedVendors.length === 0 ? (
                    <div className="px-4 py-12 text-center text-slate-500">
                        <div className="flex flex-col items-center justify-center">
                            <div className="p-3 rounded-full bg-slate-100 dark:bg-slate-800/80 mb-2">
                                <UserX className="w-6 h-6 text-slate-400" />
                            </div>
                            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                No archived vendors found
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                                {searchTerm
                                    ? 'Try adjusting your search criteria.'
                                    : 'When a vendor is deleted, they will appear here safely archived.'}
                            </p>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Mobile Card List View (< md) */}
                        <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800/80">
                            {paginatedVendors.map((vendor) => {
                                const initials = (
                                    (vendor.first_name?.[0] || '') +
                                    (vendor.last_name?.[0] || vendor.username?.[0] || '')
                                ).toUpperCase() || 'VN';

                                return (
                                    <div
                                        key={vendor.user_id}
                                        className="p-3 sm:p-3.5 flex flex-col gap-2.5"
                                    >
                                        {/* Card Header: Avatar, Name & Archived Date */}
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border border-rose-200/80 dark:border-rose-900/50 flex items-center justify-center font-bold text-xs shrink-0">
                                                    {initials}
                                                </div>
                                                <div className="min-w-0">
                                                    <h5 className="font-bold text-xs text-slate-900 dark:text-slate-100 truncate">
                                                        {vendor.full_name}
                                                    </h5>
                                                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate block">
                                                        @{vendor.username}
                                                    </span>
                                                </div>
                                            </div>

                                            <Badge
                                                variant="outline"
                                                className="text-[10px] bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 shrink-0 flex items-center gap-1 py-0.5 px-2"
                                            >
                                                <Calendar className="w-2.5 h-2.5 text-slate-400" />
                                                <span>{vendor.deleted_at || 'Archived'}</span>
                                            </Badge>
                                        </div>

                                        {/* Contact Information & Stalls */}
                                        <div className="space-y-1.5 text-[11px] pt-1 border-t border-slate-100 dark:border-slate-800/70">
                                            <div className="flex flex-col gap-0.5">
                                                {vendor.email && (
                                                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate">
                                                        <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                                                        <span className="truncate">{vendor.email}</span>
                                                    </span>
                                                )}
                                                {vendor.contact_number && (
                                                    <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 truncate">
                                                        <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                                                        <span className="truncate">{vendor.contact_number}</span>
                                                    </span>
                                                )}
                                                {!vendor.email && !vendor.contact_number && (
                                                    <span className="text-slate-400 italic">No contact info</span>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-1 flex-wrap">
                                                {vendor.stalls && vendor.stalls.length > 0 ? (
                                                    vendor.stalls.map((stallNum) => (
                                                        <Badge
                                                            key={stallNum}
                                                            variant="outline"
                                                            className="text-[10px] bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 py-0 px-1.5"
                                                        >
                                                            <Store className="w-2.5 h-2.5 mr-1 text-blue-500" />
                                                            {stallNum}
                                                        </Badge>
                                                    ))
                                                ) : (
                                                    <span className="text-slate-400 text-[10.5px] italic">
                                                        No stalls assigned
                                                    </span>
                                                )}
                                                {vendor.rentals_count > 0 && (
                                                    <span className="text-[10px] text-slate-400 font-medium">
                                                        ({vendor.rentals_count} lease{vendor.rentals_count > 1 ? 's' : ''})
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Actions Bar */}
                                        {(canRestore || canDelete) && (
                                            <div className="flex items-center gap-2 pt-1.5 border-t border-slate-100 dark:border-slate-800/70">
                                                {canRestore && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        aria-label={`Restore vendor ${vendor.full_name}`}
                                                        onClick={() => {
                                                            setVendorToRestore(vendor);
                                                            setIsRestoreOpen(true);
                                                        }}
                                                        className="flex-1 h-7.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 cursor-pointer"
                                                    >
                                                        <RotateCcw className="w-3 h-3 mr-1" />
                                                        Restore
                                                    </Button>
                                                )}

                                                {canDelete && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        aria-label={`Permanently delete vendor ${vendor.full_name}`}
                                                        onClick={() => {
                                                            setVendorToDelete(vendor);
                                                            setIsDeleteOpen(true);
                                                        }}
                                                        className="flex-1 h-7.5 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/50 cursor-pointer"
                                                    >
                                                        <Trash2 className="w-3 h-3 mr-1" />
                                                        Delete
                                                    </Button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Desktop Table View (>= md) */}
                        <div className="hidden md:block overflow-x-auto">
                            <table className="w-full min-w-[700px] text-left text-xs border-collapse">
                                <thead>
                                    <tr className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 font-semibold text-[11px] uppercase tracking-wider">
                                        <th scope="col" className="px-4 py-3">Vendor / Account</th>
                                        <th scope="col" className="px-4 py-3">Contact Information</th>
                                        <th scope="col" className="px-4 py-3">Stalls & Leases</th>
                                        <th scope="col" className="px-4 py-3">Archived Date</th>
                                        <th scope="col" className="px-4 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                    {paginatedVendors.map((vendor) => (
                                        <tr
                                            key={vendor.user_id}
                                            className="hover:bg-slate-50/60 dark:hover:bg-slate-900/30 transition-colors"
                                        >
                                            <td className="px-4 py-3">
                                                <div className="font-bold text-slate-900 dark:text-slate-100 text-xs">
                                                    {vendor.full_name}
                                                </div>
                                                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                                                    @{vendor.username}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex flex-col gap-0.5 text-[11px]">
                                                    {vendor.email && (
                                                        <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                                                            <Mail className="w-3 h-3 text-slate-400 flex-shrink-0" />
                                                            {vendor.email}
                                                        </span>
                                                    )}
                                                    {vendor.contact_number && (
                                                        <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                                                            <Phone className="w-3 h-3 text-slate-400 flex-shrink-0" />
                                                            {vendor.contact_number}
                                                        </span>
                                                    )}
                                                    {!vendor.email && !vendor.contact_number && (
                                                        <span className="text-slate-400 italic">No contact info</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    {vendor.stalls && vendor.stalls.length > 0 ? (
                                                        vendor.stalls.map((stallNum) => (
                                                            <Badge
                                                                key={stallNum}
                                                                variant="outline"
                                                                className="text-[10px] bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 py-0 px-1.5"
                                                            >
                                                                <Store className="w-2.5 h-2.5 mr-1 text-blue-500" />
                                                                {stallNum}
                                                            </Badge>
                                                        ))
                                                    ) : (
                                                        <span className="text-slate-400 text-[11px] italic">
                                                            No stalls assigned
                                                        </span>
                                                    )}
                                                    {vendor.rentals_count > 0 && (
                                                        <span className="text-[10px] text-slate-400 font-medium ml-1">
                                                            ({vendor.rentals_count} lease{vendor.rentals_count > 1 ? 's' : ''})
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                                                    <Calendar className="w-3 h-3 text-slate-400 flex-shrink-0" />
                                                    {vendor.deleted_at || 'Recently'}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    {canRestore && (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            aria-label={`Restore vendor ${vendor.full_name}`}
                                                            onClick={() => {
                                                                setVendorToRestore(vendor);
                                                                setIsRestoreOpen(true);
                                                            }}
                                                            className="h-7 text-[11px] font-semibold px-2.5 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 cursor-pointer"
                                                        >
                                                            <RotateCcw className="w-3 h-3 mr-1" />
                                                            Restore
                                                        </Button>
                                                    )}

                                                    {canDelete && (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            aria-label={`Permanently delete vendor ${vendor.full_name}`}
                                                            onClick={() => {
                                                                setVendorToDelete(vendor);
                                                                setIsDeleteOpen(true);
                                                            }}
                                                            className="h-7 text-[11px] font-semibold px-2.5 text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/50 cursor-pointer"
                                                        >
                                                            <Trash2 className="w-3 h-3 mr-1" />
                                                            Permanently Delete
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 px-4 py-2.5 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20 text-xs text-slate-500">
                        <span className="text-center sm:text-left text-[11px] sm:text-xs">
                            Showing {(currentPage - 1) * pageSize + 1} to{' '}
                            {Math.min(
                                currentPage * pageSize,
                                filteredVendors.length,
                            )}{' '}
                            of {filteredVendors.length} archived vendors
                        </span>
                        <div className="flex items-center gap-1">
                            <Button
                                size="sm"
                                variant="outline"
                                aria-label="Previous page"
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                className="h-6.5 text-xs px-2 cursor-pointer"
                            >
                                Previous
                            </Button>
                            <span className="px-2 text-[11px] font-semibold">
                                {currentPage} / {totalPages}
                            </span>
                            <Button
                                size="sm"
                                variant="outline"
                                aria-label="Next page"
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                className="h-6.5 text-xs px-2 cursor-pointer"
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {/* ── Restore Confirmation Modal ── */}
            <Dialog open={isRestoreOpen} onOpenChange={setIsRestoreOpen}>
                <DialogContent className="sm:max-w-[460px] p-0 overflow-hidden border border-slate-200/90 dark:border-slate-800 shadow-2xl rounded-2xl bg-white dark:bg-slate-900">
                    <div className="px-5 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
                        <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md border border-white/20">
                                <RotateCcw className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <DialogTitle className="text-base font-bold text-white">
                                    Restore Vendor Account
                                </DialogTitle>
                                <DialogDescription className="text-xs text-white/85 mt-0.5">
                                    Reactivate this vendor back into the active registry
                                </DialogDescription>
                            </div>
                        </div>
                    </div>

                    <div className="p-5 space-y-3 text-xs text-slate-600 dark:text-slate-300">
                        <p>
                            Are you sure you want to restore{' '}
                            <strong className="text-slate-900 dark:text-white">
                                {vendorToRestore?.full_name || vendorToRestore?.username}
                            </strong>
                            ?
                        </p>
                        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 text-emerald-900 dark:text-emerald-200 space-y-1">
                            <div className="font-semibold text-xs flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                Instant Reactivation
                            </div>
                            <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                                The vendor will immediately appear in Manage Vendors with all their historical contract and payment ledger data restored.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 px-5 py-3 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200/80 dark:border-slate-800">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isRestoring}
                            onClick={() => setIsRestoreOpen(false)}
                            className="h-8 text-xs font-semibold"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            disabled={isRestoring}
                            onClick={handleConfirmRestore}
                            className="h-8 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                            {isRestoring ? (
                                <span className="flex items-center gap-1.5">
                                    <Spinner className="w-3.5 h-3.5" />
                                    Restoring...
                                </span>
                            ) : (
                                <span className="flex items-center gap-1.5">
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    Yes, Restore Vendor
                                </span>
                            )}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* ── Permanent Delete Confirmation Modal ── */}
            <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden border border-rose-200 dark:border-rose-900 shadow-2xl rounded-2xl bg-white dark:bg-slate-900">
                    <div className="px-5 py-4 bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 text-white">
                        <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md border border-white/20">
                                <AlertTriangle className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <DialogTitle className="text-base font-bold text-white">
                                    Permanently Delete Vendor
                                </DialogTitle>
                                <DialogDescription className="text-xs text-white/85 mt-0.5">
                                    Critical action: Irreversible database purge
                                </DialogDescription>
                            </div>
                        </div>
                    </div>

                    <div className="p-5 space-y-3 text-xs text-slate-600 dark:text-slate-300">
                        <p>
                            You are about to permanently delete{' '}
                            <strong className="text-slate-900 dark:text-white">
                                {vendorToDelete?.full_name || vendorToDelete?.username}
                            </strong>
                            .
                        </p>
                        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-200 space-y-1">
                            <div className="font-semibold text-xs flex items-center gap-1.5 text-rose-700 dark:text-rose-300">
                                <ShieldAlert className="w-4 h-4 text-rose-600" />
                                Permanent Data Loss Warning
                            </div>
                            <p className="text-[11px] text-rose-700 dark:text-rose-400 leading-relaxed">
                                This will permanently erase the vendor, all their lease records, applications, and attached payment records from the database. This action <strong>cannot be undone</strong>.
                            </p>
                        </div>

                        <div className="space-y-1.5 pt-1">
                            <label
                                htmlFor="delete-confirm-input"
                                className="block font-semibold text-slate-700 dark:text-slate-300"
                            >
                                Type <span className="font-mono text-rose-600 font-bold">DELETE</span> to confirm:
                            </label>
                            <Input
                                id="delete-confirm-input"
                                type="text"
                                value={deleteConfirmationText}
                                onChange={(e) => setDeleteConfirmationText(e.target.value)}
                                placeholder="DELETE"
                                className="h-8 text-xs font-mono border-rose-300 dark:border-rose-800 focus-visible:ring-rose-500/20"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 px-5 py-3 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200/80 dark:border-slate-800">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isDeleting}
                            onClick={() => {
                                setIsDeleteOpen(false);
                                setDeleteConfirmationText('');
                            }}
                            className="h-8 text-xs font-semibold cursor-pointer"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            disabled={isDeleting || deleteConfirmationText.trim() !== 'DELETE'}
                            onClick={() => {
                                handleConfirmPermanentDelete();
                                setDeleteConfirmationText('');
                            }}
                            className="h-8 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            {isDeleting ? (
                                <span className="flex items-center gap-1.5">
                                    <Spinner className="w-3.5 h-3.5" />
                                    Deleting...
                                </span>
                            ) : (
                                <span className="flex items-center gap-1.5">
                                    <Trash2 className="w-3.5 h-3.5" />
                                    Yes, Permanently Delete
                                </span>
                            )}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
