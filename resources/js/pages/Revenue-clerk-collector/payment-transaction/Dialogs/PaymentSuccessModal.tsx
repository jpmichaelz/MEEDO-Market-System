import {
    Check,
    CheckCircle2,
    Copy,
    Download,
    FileCheck,
    Printer,
    QrCode,
    Receipt,
    ShieldCheck,
    Store,
    User,
    X,
} from 'lucide-react';
import React, { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { Payment } from '../payment_types';
import OfficialReceipt, { type CollectionItem } from '../receipt/OfficialReceipt';
import { formatCurrency, formatFilipinoDate } from '../utils';

interface PaymentSuccessModalProps {
    isOpen: boolean;
    onClose: () => void;
    payment: Payment | null;
    amountPaid: number;
    paymentMethod: string;
    paymentDate: string;
    notes?: string;
    isSecurityDeposit?: boolean;
    onScanNext?: () => void;
}

export default function PaymentSuccessModal({
    isOpen,
    onClose,
    payment,
    amountPaid,
    paymentMethod,
    paymentDate,
    notes,
    isSecurityDeposit = false,
    onScanNext,
}: PaymentSuccessModalProps) {
    const [copied, setCopied] = useState(false);

    if (!isOpen || !payment) return null;

    const handlePrint = () => {
        window.print();
    };

    const handleDownloadPdf = () => {
        if (payment.id) {
            window.open(`/rcc/payment-transaction/${payment.id}/receipt/pdf`, '_blank');
        }
    };

    const handleCopyRef = () => {
        const ref = payment.referenceNumber || String(payment.id);
        navigator.clipboard.writeText(ref);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const natureOfCollection = isSecurityDeposit
        ? 'Security Deposit'
        : `Monthly Stall Rental${payment.stallNumber ? ` (Stall ${payment.stallNumber})` : ''}`;

    const accountCode = isSecurityDeposit ? '652-01' : '642-01';

    const collections: CollectionItem[] = [
        {
            natureOfCollection,
            accountCode,
            amount: amountPaid,
        },
    ];

    const stallInfo = payment.stallNumber
        ? `Stall #${payment.stallNumber}${payment.establishment ? ` (${payment.establishment})` : ''}`
        : undefined;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-xl w-[calc(100vw-1.5rem)] max-h-[94vh] overflow-hidden bg-white dark:bg-[#0E1017] text-gray-900 dark:text-gray-100 p-0 flex flex-col border border-emerald-200 dark:border-emerald-900/60 shadow-2xl rounded-2xl">
                {/* Print Isolation Style */}
                <style>{`
                    @media print {
                        body * {
                            visibility: hidden !important;
                        }
                        #official-receipt-print-area, #official-receipt-print-area * {
                            visibility: visible !important;
                        }
                        #official-receipt-print-area {
                            position: fixed !important;
                            left: 0 !important;
                            top: 0 !important;
                            width: 334px !important;
                            margin: 0 !important;
                            padding: 0 !important;
                            background: white !important;
                        }
                    }
                `}</style>

                {/* ── Vibrant Emerald Header Banner ── */}
                <div className="relative px-4 sm:px-6 py-3.5 bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-700 text-white shadow-xs shrink-0">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shrink-0 shadow-sm">
                                <CheckCircle2 className="w-5 h-5 text-emerald-100 animate-pulse" />
                            </div>
                            <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                    <DialogTitle className="text-sm sm:text-base font-bold text-white tracking-tight leading-tight truncate">
                                        Payment Recorded Successfully
                                    </DialogTitle>
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white border border-white/25 shrink-0">
                                        OR Ready
                                    </span>
                                </div>
                                <p className="text-xs text-emerald-100 mt-0.5 truncate font-medium">
                                    {payment.vendorName}
                                    {stallInfo ? ` · ${stallInfo}` : ''}
                                </p>
                            </div>
                        </div>

                        {/* Top Fast Action Buttons */}
                        <div className="flex items-center gap-1.5 shrink-0">
                            <Button
                                type="button"
                                size="sm"
                                onClick={handlePrint}
                                className="h-8 px-3 text-xs font-bold bg-white text-emerald-800 hover:bg-emerald-50 shadow-xs transition-all cursor-pointer"
                            >
                                <Printer className="w-3.5 h-3.5 mr-1 text-emerald-700" />
                                <span>Print OR</span>
                            </Button>

                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={handleDownloadPdf}
                                className="h-8 px-2.5 text-xs font-semibold border-white/30 bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                            >
                                <Download className="w-3.5 h-3.5 mr-1" />
                                <span>PDF</span>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* ── Transaction Quick Summary Strip (Light Emerald Tint) ── */}
                <div className="px-4 sm:px-6 py-2 bg-emerald-50/80 dark:bg-emerald-950/40 border-b border-emerald-100 dark:border-emerald-900/50 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
                    <div className="flex items-center gap-2">
                        <span className="text-emerald-800 dark:text-emerald-300 font-medium">Total Paid:</span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                            {formatCurrency(amountPaid)}
                        </span>
                        <span className="text-emerald-400">·</span>
                        <span className="text-emerald-800 dark:text-emerald-300 uppercase font-semibold text-[11px] bg-emerald-100/70 dark:bg-emerald-900/50 px-2 py-0.5 rounded">
                            {paymentMethod}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={handleCopyRef}
                        className="flex items-center gap-1 text-[11px] font-mono text-emerald-800 dark:text-emerald-300 hover:text-emerald-950 bg-white dark:bg-emerald-900/30 hover:bg-emerald-100/50 px-2.5 py-1 rounded-md border border-emerald-200 dark:border-emerald-800/60 shadow-2xs transition-colors cursor-pointer"
                        title="Click to copy Reference Number"
                    >
                        {copied ? (
                            <>
                                <Check className="w-3 h-3 text-emerald-600 font-bold" />
                                <span className="text-emerald-600 font-sans font-bold">Copied!</span>
                            </>
                        ) : (
                            <>
                                <Copy className="w-3 h-3 text-emerald-600" />
                                <span>{payment.referenceNumber || `#${payment.id}`}</span>
                            </>
                        )}
                    </button>
                </div>

                {/* ── Clear Document Viewing Stage ── */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center items-start bg-slate-100/70 dark:bg-[#07090E] select-none">
                    <div className="relative shadow-xl rounded-sm border border-gray-300/80 dark:border-gray-700 bg-white transition-all">
                        {/* Official Receipt physical document */}
                        <div className="p-1 sm:p-2 bg-white rounded-xs">
                            <OfficialReceipt
                                receiptNumber={payment.referenceNumber || String(payment.id).padStart(7, '0')}
                                paymentDate={paymentDate}
                                payorName={payment.vendorName}
                                stallInfo={stallInfo}
                                collections={collections}
                                totalAmount={amountPaid}
                                paymentMethod={paymentMethod}
                                collectionOfficer="COLLECTING OFFICER"
                                officeName="OFFICE OF THE TREASURER"
                                locationName="Province of Davao De Oro"
                            />
                        </div>
                    </div>
                </div>

                {/* ── Professional Modal Footer ── */}
                <div className="px-4 sm:px-6 py-3 bg-white dark:bg-[#0E1017] border-t border-gray-200 dark:border-gray-800 flex items-center justify-between gap-3 shrink-0">
                    <div className="text-xs text-gray-500 dark:text-gray-400 hidden sm:flex items-center gap-1.5 font-medium">
                        <FileCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span>Official Receipt (Accountable Form No. 51)</span>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        {onScanNext ? (
                            <>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={onClose}
                                    className="flex-1 sm:flex-none h-9 px-4 text-xs font-semibold border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
                                >
                                    Close
                                </Button>
                                <Button
                                    type="button"
                                    onClick={() => {
                                        onClose();
                                        onScanNext();
                                    }}
                                    className="flex-1 sm:flex-none h-9 px-4 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer"
                                >
                                    <QrCode className="w-3.5 h-3.5 mr-1.5" />
                                    Scan Next QR
                                </Button>
                            </>
                        ) : (
                            <Button
                                type="button"
                                onClick={onClose}
                                className="w-full sm:w-auto h-9 px-7 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer"
                            >
                                Done
                            </Button>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
