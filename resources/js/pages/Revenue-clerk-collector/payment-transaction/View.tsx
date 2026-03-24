import {
    Calendar,
    CheckCircle,
    Clock,
    FileText,
    Mail,
    PhilippinePeso,
    User,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { Payment } from './payment_types';
import { formatCurrency } from './utils';

interface ViewModalProps {
    payment: Payment | null;
    isOpen: boolean;
    onClose: () => void;
}

export default function ViewModal({
    payment,
    isOpen,
    onClose,
}: ViewModalProps) {
    return (
        <>
            {/* Payment Details Dialog */}
            <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
                <DialogContent className="!w-[60vw] !max-w-[1200px] !h-[95vh] p-0 overflow-hidden border-none shadow-2xl bg-white dark:bg-slate-950 flex flex-col">
                    <DialogHeader className="px-4 py-2.5 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 border-b border-slate-200 dark:border-slate-700 flex-shrink-0 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="h-8 w-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-md flex items-center justify-center shadow-sm">
                                <PhilippinePeso
                                    size={14}
                                    className="text-white"
                                />
                            </div>
                            <div>
                                <DialogTitle className="text-lg font-bold text-slate-800 dark:text-white leading-tight">
                                    Payment Details
                                </DialogTitle>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                    Complete payment transaction information
                                </p>
                            </div>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={onClose}
                            className="h-7 px-3 text-xs"
                        >
                            Close
                        </Button>
                    </DialogHeader>

                    {/* Scrollable Content */}
                    <div className="flex-1 overflow-y-auto">
                        <div className="p-4 space-y-6">
                            {/* Vendor Information Section */}
                            <div className="bg-slate-50/50 dark:bg-slate-900/50 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
                                <div className="flex items-center gap-2 mb-3">
                                    <User className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                                    <h3 className="text-sm font-semibold text-slate-800 dark:text-white">
                                        Vendor Information
                                    </h3>
                                </div>
                                <div className="grid grid-cols-2 gap-4 text-xs">
                                    <div>
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Name:
                                        </span>
                                        <p className="font-medium text-slate-800 dark:text-white mt-0.5">
                                            {payment?.vendorName}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Email:
                                        </span>
                                        <p className="font-medium text-slate-800 dark:text-white mt-0.5 flex items-center gap-1">
                                            <Mail className="h-3 w-3" />
                                            {payment?.vendorEmail}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Reference:
                                        </span>
                                        <p className="font-medium text-slate-800 dark:text-white mt-0.5">
                                            {payment?.referenceNumber}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Payment Type:
                                        </span>
                                        <p className="font-medium text-slate-800 dark:text-white mt-0.5">
                                            {payment?.paymentType === 'rental'
                                                ? 'Rental'
                                                : 'Water Billing'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Stall Information Section */}
                            <div className="bg-slate-50/50 dark:bg-slate-900/50 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
                                <div className="flex items-center gap-2 mb-3">
                                    <FileText className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                                    <h3 className="text-sm font-semibold text-slate-800 dark:text-white">
                                        Stall Information
                                    </h3>
                                </div>
                                <div className="grid grid-cols-2 gap-4 text-xs">
                                    <div>
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Stall Number:
                                        </span>
                                        <p className="font-medium text-slate-800 dark:text-white mt-0.5">
                                            {payment?.stallNumber || '-'}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Establishment:
                                        </span>
                                        <p className="font-medium text-slate-800 dark:text-white mt-0.5">
                                            {payment?.establishment || '-'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Payment Information Section */}
                            <div className="bg-slate-50/50 dark:bg-slate-900/50 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
                                <div className="flex items-center gap-2 mb-3">
                                    <PhilippinePeso className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                                    <h3 className="text-sm font-semibold text-slate-800 dark:text-white">
                                        Payment Information
                                    </h3>
                                </div>
                                <div className="grid grid-cols-2 gap-4 text-xs">
                                    <div>
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Payment Amount:
                                        </span>
                                        <p className="font-medium text-slate-800 dark:text-white mt-0.5 flex items-center gap-1">
                                            <PhilippinePeso className="h-3 w-3" />
                                            {formatCurrency(
                                                payment?.amount,
                                                'PHP',
                                            )}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Payment Method:
                                        </span>
                                        <p className="font-medium text-slate-800 dark:text-white mt-0.5">
                                            {payment?.paymentMethod || 'N/A'}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Payment Date:
                                        </span>
                                        <p className="font-medium text-slate-800 dark:text-white mt-0.5 flex items-center gap-1">
                                            <Calendar className="h-3 w-3" />
                                            {payment?.paymentDate || 'N/A'}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Payment Status:
                                        </span>
                                        <p className="font-medium text-slate-800 dark:text-white mt-0.5 flex items-center gap-1">
                                            {payment?.status === 'completed' ? (
                                                <>
                                                    <CheckCircle className="h-3 w-3 text-emerald-500" />
                                                    Full Paid
                                                </>
                                            ) : payment?.status ===
                                              'partial' ? (
                                                <>
                                                    <Clock className="h-3 w-3 text-amber-500" />
                                                    Partial Pay
                                                </>
                                            ) : (
                                                <>
                                                    <Clock className="h-3 w-3 text-red-500" />
                                                    Pending
                                                </>
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Notes Section */}
                            {payment?.description && (
                                <div className="bg-slate-50/50 dark:bg-slate-900/50 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
                                    <div className="flex items-center gap-2 mb-3">
                                        <FileText className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                                        <h3 className="text-sm font-semibold text-slate-800 dark:text-white">
                                            Notes
                                        </h3>
                                    </div>
                                    <p className="text-xs text-slate-600 dark:text-slate-400">
                                        {payment.description}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
