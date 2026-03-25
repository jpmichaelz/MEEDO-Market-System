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
                                <div className="grid grid-cols-3 gap-3">
                                    <DetailRow
                                        label="Name"
                                        value={payment?.vendorName}
                                        icon={<User className="h-3 w-3" />}
                                    />
                                    <DetailRow
                                        label="Email"
                                        value={payment?.vendorEmail}
                                        icon={<Mail className="h-3 w-3" />}
                                    />
                                    <DetailRow
                                        label="Reference"
                                        value={payment?.referenceNumber}
                                        icon={<FileText className="h-3 w-3" />}
                                    />
                                    <DetailRow
                                        label="Payment Type"
                                        value={
                                            payment?.paymentType === 'rental'
                                                ? 'Rental'
                                                : 'Water Billing'
                                        }
                                        icon={
                                            <PhilippinePeso className="h-3 w-3" />
                                        }
                                    />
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
                                <div className="grid grid-cols-3 gap-3">
                                    <DetailRow
                                        label="Stall Number"
                                        value={payment?.stallNumber || '-'}
                                        icon={<FileText className="h-3 w-3" />}
                                    />
                                    <DetailRow
                                        label="Establishment"
                                        value={
                                            payment?.stallEstablishment || '-'
                                        }
                                        icon={<FileText className="h-3 w-3" />}
                                    />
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
                                <div className="grid grid-cols-3 gap-3">
                                    <DetailRow
                                        label="Payment Amount"
                                        value={formatCurrency(
                                            payment?.amount,
                                            'PHP',
                                        )}
                                        icon={
                                            <PhilippinePeso className="h-3 w-3" />
                                        }
                                    />
                                    <DetailRow
                                        label="Payment Method"
                                        value={payment?.paymentMethod || 'N/A'}
                                        icon={
                                            <PhilippinePeso className="h-3 w-3" />
                                        }
                                    />
                                    <DetailRow
                                        label="Payment Date"
                                        value={payment?.paymentDate || 'N/A'}
                                        icon={<Calendar className="h-3 w-3" />}
                                    />
                                    <DetailRow
                                        label="Payment Status"
                                        value={
                                            payment?.status === 'completed'
                                                ? 'Full Paid'
                                                : payment?.status === 'partial'
                                                  ? 'Partial Pay'
                                                  : 'Pending'
                                        }
                                        icon={
                                            payment?.status === 'completed' ? (
                                                <CheckCircle className="h-3 w-3 text-emerald-500" />
                                            ) : payment?.status ===
                                              'partial' ? (
                                                <Clock className="h-3 w-3 text-amber-500" />
                                            ) : (
                                                <Clock className="h-3 w-3 text-red-500" />
                                            )
                                        }
                                    />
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

                    {/* Footer */}
                    <div className="px-4 py-3 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 border-t border-slate-200 dark:border-slate-700 flex-shrink-0">
                        <div className="flex justify-end">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={onClose}
                                className="h-8 px-4 text-xs"
                            >
                                Close
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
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
    if (!label) return <div />; // placeholder for empty cells

    return (
        <div className="border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 p-2 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
            <div className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">
                {icon}
                {label}
            </div>
            <div className="text-[11.5px] font-medium text-slate-800 dark:text-slate-200 leading-tight truncate">
                {value || '—'}
            </div>
        </div>
    );
}
