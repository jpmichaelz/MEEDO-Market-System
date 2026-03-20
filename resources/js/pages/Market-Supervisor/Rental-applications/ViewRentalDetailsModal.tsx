import { Calendar, ChevronLeft, ChevronRight, FileCheck } from 'lucide-react';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

import type { RentalApplication } from './types';
import { VendorDetails } from './view-pages/VendorDetails';
import { VendorStallDetails } from './view-pages/VendorStallDetails';

interface ViewRentalDetailsModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    application: RentalApplication | null;
}

export function ViewRentalDetailsModal({
    open,
    onOpenChange,
    application,
}: ViewRentalDetailsModalProps) {
    const [currentPage, setCurrentPage] = useState(1);

    const resetPageOnClose = (newOpen: boolean) => {
        onOpenChange(newOpen);
        if (!newOpen) setCurrentPage(1);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'approved':
                return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900';
            case 'under_review':
                return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900';
            case 'rejected':
                return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900';
            default:
                return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900';
        }
    };

    return (
        <Dialog open={open} onOpenChange={resetPageOnClose}>
            <DialogContent className="!w-[50vw] !max-w-[1300px] !h-[90vh] p-0 overflow-hidden border-none shadow-2xl bg-white dark:bg-slate-950 flex flex-col">
                {/* Header ─ very compact */}
                <DialogHeader className="px-4 py-2 bg-gradient-to-r from-slate-300 to-slate-200 dark:from-slate-900 dark:to-slate-800 border-b border-slate-200 dark:border-slate-700 flex-shrink-0 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 bg-blue-500 rounded-lg flex items-center justify-center">
                            <FileCheck size={14} className="text-white" />
                        </div>
                        <div className="flex items-center gap-3">
                            <DialogTitle className="text-sm font-bold text-slate-800 dark:text-white leading-tight">
                                Rental Application #
                                {application?.application_id}
                            </DialogTitle>
                            <div className="flex items-center gap-2 text-[9px] text-slate-500">
                                <span className="font-mono bg-slate-100 dark:bg-slate-700/60 px-1.5 py-0.5 rounded">
                                    {application?.vendor.first_name}{' '}
                                    {application?.vendor.last_name}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Calendar size={9} />{' '}
                                    {application?.submitted_at
                                        ? new Date(
                                              application.submitted_at,
                                          ).toLocaleDateString()
                                        : '—'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                        <div className="flex gap-1.5 bg-slate-100 dark:bg-slate-800 rounded-full px-2.5 py-1">
                            <div
                                className={`w-2 h-2 rounded-full ${currentPage === 1 ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-600'}`}
                            />
                            <div
                                className={`w-2 h-2 rounded-full ${currentPage === 2 ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-600'}`}
                            />
                        </div>
                        <span className="font-medium">
                            {currentPage === 1
                                ? 'Vendor Details'
                                : 'Stall Details'}
                        </span>
                    </div>
                </DialogHeader>

                {/* Main content */}
                <div className="flex-1 overflow-hidden bg-slate-50/40 dark:bg-transparent p-3">
                    {currentPage === 1 ? (
                        <>
                            <VendorDetails
                                application={application}
                                getStatusColor={getStatusColor}
                            />
                            {/* Navigation Button */}
                            <div className="mt-6 flex justify-end">
                                <Button
                                    onClick={() => setCurrentPage(2)}
                                    className="flex items-center gap-2"
                                    variant="default"
                                >
                                    Stall Details
                                    <ChevronRight size={16} />
                                </Button>
                            </div>
                        </>
                    ) : (
                        <>
                            <VendorStallDetails
                                application={application}
                                getStatusColor={getStatusColor}
                            />
                            {/* Navigation Button */}
                            <div className="mt-6 flex justify-start">
                                <Button
                                    onClick={() => setCurrentPage(1)}
                                    className="flex items-center gap-2"
                                    variant="outline"
                                >
                                    <ChevronLeft size={16} />
                                    Vendor Details
                                </Button>
                            </div>
                        </>
                    )}
                </div>

                {/* Footer navigation – compact */}
                <div className="px-5 py-2.5 border-t border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">
                        Page {currentPage} / 2
                    </span>

                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(1)}
                            disabled={currentPage === 1}
                            className="h-7 px-3 text-xs"
                        >
                            <ChevronLeft size={13} className="mr-1" /> Prev
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(2)}
                            disabled={currentPage === 2}
                            className="h-7 px-3 text-xs"
                        >
                            Next <ChevronRight size={13} className="ml-1" />
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
