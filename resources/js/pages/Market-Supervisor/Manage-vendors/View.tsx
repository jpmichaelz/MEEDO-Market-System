import {
    Calendar,
    ChevronLeft,
    ChevronRight,
    Download,
    FileText,
    Hash,
    Image as ImageIcon,
    Mail,
    Map as MapIcon,
    PhilippinePeso,
    Phone,
    ShieldCheck,
    Store,
    User,
    XCircle,
} from 'lucide-react';

import React, { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

import type { vendor } from './type';

interface ViewVendorModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    vendor: vendor | null;
}

const ROLE_LABELS: Record<string, string> = {
    vendor: 'Vendor',
    market_supervisor: 'Market Supervisor',
    account_officer: 'Revenue Collector',
};

export function ViewVendorModal({
    open,
    onOpenChange,
    vendor,
}: ViewVendorModalProps) {
    const [currentPage, setCurrentPage] = useState(1);

    const handleNextPage = () => {
        setCurrentPage(2);
    };

    const handlePrevPage = () => {
        setCurrentPage(1);
    };

    const handleResetPage = () => {
        setCurrentPage(1);
    };

    return (
        <>
            <Dialog
                open={open}
                onOpenChange={(newOpen) => {
                    onOpenChange(newOpen);
                    if (!newOpen) {
                        handleResetPage();
                    }
                }}
            >
                <DialogContent className="!w-[95vw] !max-w-[1100px] !h-[90vh] p-0 overflow-hidden border-none shadow-2xl bg-white dark:bg-slate-950 flex flex-col">
                    {/* MODERN CLEAN HEADER */}
                    <DialogHeader className="px-5 py-3 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 text-slate-900 dark:text-white flex-shrink-0 flex flex-row items-center justify-between space-y-0 border-b border-slate-200 dark:border-slate-700 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="h-9 w-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-500/20">
                                <User size={16} className="text-white" />
                            </div>
                            <div className="flex flex-col text-left">
                                <DialogTitle className="text-sm font-bold leading-none tracking-tight text-slate-800 dark:text-white">
                                    {vendor?.vendor?.first_name ?? ''}{' '}
                                    {vendor?.vendor?.last_name ?? ''}
                                </DialogTitle>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-[9px] text-slate-500 font-mono bg-slate-100 dark:bg-slate-700/50 px-1.5 py-0.5 rounded">
                                        ID: #{vendor?.user_id}
                                    </span>
                                    <span className="text-[9px] text-slate-400 flex items-center gap-1">
                                        <Calendar size={10} /> Joined{' '}
                                        {vendor?.created_at
                                            ? new Date(
                                                  vendor.created_at,
                                              ).toLocaleDateString()
                                            : 'N/A'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* PAGE INDICATOR */}
                        <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-full px-3 py-1.5">
                                <div
                                    className={`w-2 h-2 rounded-full transition-colors ${currentPage === 1 ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-600'}`}
                                />
                                <div
                                    className={`w-2 h-2 rounded-full transition-colors ${currentPage === 2 ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-600'}`}
                                />
                            </div>
                            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                                {currentPage === 1
                                    ? 'Vendor Details'
                                    : 'Letter of Intent'}
                            </span>
                        </div>
                    </DialogHeader>

                    {/* MAIN CONTENT AREA */}
                    <div className="flex-1 flex overflow-hidden bg-slate-50/30 dark:bg-transparent">
                        {currentPage === 1 ? (
                            /* PAGE 1: VENDOR DETAILS */
                            <div className="w-full p-6 flex flex-col bg-slate-50/50 overflow-y-auto">
                                <div className="mb-6">
                                    <h2 className="text-[13px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">
                                        Vendor Information
                                    </h2>
                                    <p className="text-[11px] text-slate-500">
                                        Primary contact and system
                                        identification.
                                    </p>
                                    <div className="h-0.5 w-8 bg-blue-500 rounded-full mt-2" />
                                </div>

                                {/* Clean Grid Layout */}
                                <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                                    <DetailRow
                                        label="Full Name"
                                        value={`${vendor?.vendor?.first_name ?? ''} ${vendor?.vendor?.last_name ?? ''}`}
                                        icon={<User size={14} />}
                                    />
                                    <DetailRow
                                        label="Email Address"
                                        value={vendor?.email}
                                        icon={<Mail size={14} />}
                                    />
                                    <DetailRow
                                        label="Contact Number"
                                        value={vendor?.vendor?.contact || '---'}
                                        icon={<Phone size={14} />}
                                    />
                                    <DetailRow
                                        label="User Access"
                                        value={
                                            vendor?.role
                                                ? ROLE_LABELS[vendor.role]
                                                : 'Vendor'
                                        }
                                        icon={<ShieldCheck size={14} />}
                                    />
                                    <DetailRow
                                        label="System ID"
                                        value={`USRN-${vendor?.user_id}`}
                                        icon={<Hash size={14} />}
                                    />
                                    <DetailRow
                                        label="Assigned Role"
                                        value={
                                            vendor?.role
                                                ? ROLE_LABELS[vendor.role]
                                                : 'Vendor'
                                        }
                                        icon={<Store size={14} />}
                                    />
                                    <DetailRow
                                        label="Registration"
                                        value={
                                            vendor?.created_at
                                                ? new Date(
                                                      vendor.created_at,
                                                  ).toLocaleDateString()
                                                : 'N/A'
                                        }
                                        icon={<Calendar size={14} />}
                                    />
                                    <DetailRow
                                        label="Market Status"
                                        value={
                                            vendor?.vendor?.approval_status ||
                                            'Pending'
                                        }
                                        icon={<ShieldCheck size={14} />}
                                    />
                                </div>

                                {/* PERSONAL DETAILS SECTION (Rental Application Data) */}
                                <div className="mt-8 mb-4">
                                    <h2 className="text-[13px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">
                                        Personal Details
                                    </h2>
                                    <p className="text-[11px] text-slate-500">
                                        Information from the rental application.
                                    </p>
                                    <div className="h-0.5 w-8 bg-emerald-500 rounded-full mt-2" />
                                </div>

                                <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                                    <DetailRow
                                        label="Home Address"
                                        value={vendor?.vendor?.address}
                                        icon={<MapIcon size={14} />}
                                    />
                                    <DetailRow
                                        label="Residence"
                                        value={vendor?.vendor?.residence}
                                        icon={<MapIcon size={14} />}
                                    />
                                    <DetailRow
                                        label="Age / Sex"
                                        value={
                                            vendor?.vendor?.age
                                                ? `${vendor.vendor.age} / ${vendor.vendor.sex ?? 'N/A'}`
                                                : '---'
                                        }
                                        icon={<User size={14} />}
                                    />
                                    <DetailRow
                                        label="Civil Status"
                                        value={vendor?.vendor?.civil_status}
                                        icon={<User size={14} />}
                                    />
                                    <DetailRow
                                        label="Occupation"
                                        value={vendor?.vendor?.occupation}
                                        icon={<ShieldCheck size={14} />}
                                    />
                                    <DetailRow
                                        label="Annual Income"
                                        value={
                                            vendor?.vendor?.annual_gross_income
                                                ? `₱${Number(vendor.vendor.annual_gross_income).toLocaleString()}`
                                                : '---'
                                        }
                                        icon={<PhilippinePeso size={14} />}
                                    />
                                </div>

                                {/* Approval Status Toggle */}
                                <div
                                    className={`mt-4 pt-2.5 border border-slate-200 dark:border-slate-800 p-3 rounded-lg ${
                                        vendor?.vendor?.approval_status ===
                                        'approved'
                                            ? 'bg-gradient-to-r from-emerald-200/50 to-emerald-200/40 dark:from-emerald-950/20 dark:to-emerald-900/20'
                                            : vendor?.vendor
                                                    ?.approval_status ===
                                                'rejected'
                                              ? 'bg-gradient-to-r from-red-50/50 to-red-100/50 dark:from-red-950/20 dark:to-red-900/20'
                                              : 'bg-gradient-to-r from-amber-50/50 to-amber-100/50 dark:from-amber-950/20 dark:to-amber-900/20'
                                    }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex flex-col">
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className={`p-2 rounded-md border ${
                                                        vendor?.vendor
                                                            ?.approval_status ===
                                                        'approved'
                                                            ? 'bg-emerald-500/20 border-emerald-300/50 dark:bg-emerald-500/10 dark:border-emerald-700/50'
                                                            : vendor?.vendor
                                                                    ?.approval_status ===
                                                                'rejected'
                                                              ? 'bg-red-500/20 border-red-300/50 dark:bg-red-500/10 dark:border-red-700/50'
                                                              : 'bg-amber-500/20 border-amber-300/50 dark:bg-amber-500/10 dark:border-amber-700/50'
                                                    }`}
                                                >
                                                    <ShieldCheck
                                                        size={14}
                                                        className={`${
                                                            vendor?.vendor
                                                                ?.approval_status ===
                                                            'approved'
                                                                ? 'text-emerald-600 dark:text-emerald-400'
                                                                : vendor?.vendor
                                                                        ?.approval_status ===
                                                                    'rejected'
                                                                  ? 'text-red-600 dark:text-red-400'
                                                                  : 'text-amber-600 dark:text-amber-400'
                                                        }`}
                                                    />
                                                </div>
                                                <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-1">
                                                    Approval Status
                                                </h3>
                                            </div>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                                Current vendor approval status
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Badge
                                                className={`text-[10px] font-bold px-3 py-1.5 shadow-sm ${
                                                    vendor?.vendor
                                                        ?.approval_status ===
                                                    'approved'
                                                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/60 dark:text-emerald-200 dark:border-emerald-700 shadow-emerald-500/20'
                                                        : vendor?.vendor
                                                                ?.approval_status ===
                                                            'rejected'
                                                          ? 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/60 dark:text-red-200 dark:border-red-700 shadow-red-500/20'
                                                          : 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/60 dark:text-amber-200 dark:border-amber-700 shadow-amber-500/20'
                                                }`}
                                                variant="outline"
                                            >
                                                {vendor?.vendor
                                                    ?.approval_status || 'N/A'}
                                            </Badge>
                                        </div>
                                    </div>

                                    {/* Reviewer Information */}
                                    {vendor?.vendor?.approval_status ===
                                        'approved' &&
                                        vendor?.vendor?.letter_of_intent
                                            ?.review_date && (
                                            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex flex-col">
                                                        <div className="flex items-center gap-2">
                                                            <User
                                                                size={12}
                                                                className="text-slate-400"
                                                            />
                                                            <span className="text-[10px] font-medium text-slate-600 dark:text-slate-400">
                                                                Reviewed by
                                                            </span>
                                                        </div>
                                                        <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                                                            {
                                                                vendor?.vendor
                                                                    ?.letter_of_intent
                                                                    ?.reviewer
                                                                    ?.first_name
                                                            }{' '}
                                                            {
                                                                vendor?.vendor
                                                                    ?.letter_of_intent
                                                                    ?.reviewer
                                                                    ?.last_name
                                                            }
                                                        </span>
                                                    </div>
                                                    <div className="flex flex-col items-end">
                                                        <div className="flex items-center gap-2">
                                                            <Calendar
                                                                size={12}
                                                                className="text-slate-400"
                                                            />
                                                            <span className="text-[10px] font-medium text-slate-600 dark:text-slate-400">
                                                                Review date
                                                            </span>
                                                        </div>
                                                        <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                                                            {vendor?.vendor
                                                                ?.letter_of_intent
                                                                ?.review_date
                                                                ? new Date(
                                                                      vendor
                                                                          .vendor
                                                                          .letter_of_intent
                                                                          .review_date,
                                                                  ).toLocaleDateString()
                                                                : 'N/A'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                    {/* Rejection Reason Display */}
                                    {vendor?.vendor?.approval_status ===
                                        'rejected' &&
                                        vendor?.vendor?.rejection_reason && (
                                            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                                                <div className="flex flex-col">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <XCircle
                                                            size={12}
                                                            className="text-red-400"
                                                        />
                                                        <span className="text-[10px] font-medium text-slate-600 dark:text-slate-400">
                                                            Rejection Reason
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/20 p-2 rounded border border-red-200 dark:border-red-800">
                                                        {
                                                            vendor.vendor
                                                                .rejection_reason
                                                        }
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                </div>
                            </div>
                        ) : (
                            /* PAGE 2: LETTER OF INTENT */
                            <div className="w-full p-6 flex flex-col bg-white dark:bg-slate-950">
                                <div className="flex justify-between items-center mb-4">
                                    <div className="flex items-center gap-2">
                                        <FileText
                                            size={16}
                                            className="text-blue-500"
                                        />
                                        <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                                            Letter of Intent
                                        </h2>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-8 text-[10px] font-bold px-3 bg-blue-400 text-white cursor-pointer hover:border-blue-400 border-1"
                                        >
                                            <Download
                                                size={12}
                                                className="mr-1.5"
                                            />{' '}
                                            DOWNLOAD
                                        </Button>
                                    </div>
                                </div>

                                <div className="flex-1 bg-slate-50 dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-800 flex items-center justify-center p-6 overflow-hidden shadow-inner">
                                    {vendor?.vendor?.letter_of_intent
                                        ?.file_path ? (
                                        <img
                                            src={`/storage/${vendor.vendor.letter_of_intent?.file_path}`}
                                            className="max-h-full max-w-full object-contain shadow-md rounded-sm bg-white"
                                            alt="Letter of Intent"
                                        />
                                    ) : (
                                        <div className="text-center opacity-30">
                                            <ImageIcon
                                                size={48}
                                                className="mx-auto mb-3 text-slate-400"
                                            />
                                            <p className="text-[12px] font-bold uppercase tracking-tighter">
                                                No Document Uploaded
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* FOOTER WITH NAVIGATION */}
                    <div className="px-6 py-3 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] text-slate-500 dark:text-slate-400">
                                Page {currentPage} of 2
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handlePrevPage}
                                disabled={currentPage === 1}
                                className="h-7 text-[9px] font-bold px-3 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronLeft size={12} className="mr-1" />
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleNextPage}
                                disabled={currentPage === 2}
                                className="h-7 text-[9px] font-bold px-3 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Next
                                <ChevronRight size={12} className="ml-1" />
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

{
    /* Helper Component for the Detail Rows */
}
function DetailRow({
    label,
    value,
    icon,
}: {
    label: string;
    value?: string;
    icon: React.ReactNode;
}) {
    return (
        <div className="flex flex-col space-y-1.5 border-l-2 border-slate-200 pl-3 hover:border-blue-400 transition-colors group">
            <div className="flex items-center gap-1.5 text-slate-400 group-hover:text-blue-500 transition-colors">
                {icon}
                <span className="text-[10px] font-black uppercase tracking-wider">
                    {label}
                </span>
            </div>
            <span className="text-[14px] font-bold text-slate-700 dark:text-slate-200 leading-tight truncate">
                {value || '---'}
            </span>
        </div>
    );
}
