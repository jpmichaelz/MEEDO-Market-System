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
import { CloudOff } from 'lucide-react';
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
    orNumber?: string;
    isSecurityDeposit?: boolean;
    isOfflineQueued?: boolean;
    /** Second OR issued for future (advance) months when the payment was split. */
    advance?: { orNumber: string; amount: number; paymentId?: number };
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
    orNumber,
    isSecurityDeposit = false,
    isOfflineQueued = false,
    advance,
    onScanNext,
}: PaymentSuccessModalProps) {
    const [copied, setCopied] = useState(false);
    const [activeReceipt, setActiveReceipt] = useState<'due' | 'advance'>('due');

    // Keyboard shortcut: Press Enter to immediately trigger "Scan Next QR"
    React.useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Enter') {
                const tag = (document.activeElement?.tagName || '').toLowerCase();
                if (tag !== 'input' && tag !== 'textarea') {
                    e.preventDefault();
                    if (onScanNext) {
                        onClose();
                        onScanNext();
                    } else {
                        onClose();
                    }
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onScanNext, onClose]);

    if (!isOpen || !payment) return null;

    const effectiveOrNumber =
        orNumber ||
        payment.orNumber ||
        payment.referenceNumber ||
        String(payment.id).padStart(7, '0');

    const showAdvance = Boolean(advance) && activeReceipt === 'advance';
    const dueAmount = advance ? amountPaid - advance.amount : amountPaid;
    const displayOr = showAdvance && advance ? advance.orNumber : effectiveOrNumber;
    const displayAmount = showAdvance && advance ? advance.amount : dueAmount;

    const handlePrint = () => {
        window.print();
    };

    const handleDownloadPdf = () => {
        if (isOfflineQueued) {
            return;
        }
        const receiptId = showAdvance && advance ? advance.paymentId : payment.id;
        if (receiptId) {
            window.open(`/rcc/payment-transaction/${receiptId}/receipt/pdf`, '_blank');
        }
    };

    const handleCopyRef = () => {
        const ref = displayOr;
        navigator.clipboard.writeText(ref);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const natureOfCollection = isSecurityDeposit
        ? 'Security Deposit'
        : `${showAdvance ? 'Advance ' : ''}Monthly Stall Rental${payment.stallNumber ? ` (Stall ${payment.stallNumber})` : ''}`;

    const accountCode = isSecurityDeposit ? '652-01' : '642-01';

    const collections: CollectionItem[] = [
        {
            natureOfCollection,
            accountCode,
            amount: displayAmount,
        },
    ];

    const stallInfo = payment.stallNumber
        ? `Stall #${payment.stallNumber}${payment.establishment ? ` (${payment.establishment})` : ''}`
        : undefined;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent showCloseButton={false} className="w-[calc(100vw-1.5rem)] max-w-[360px] sm:max-w-[400px] max-h-[96vh] overflow-hidden bg-white text-gray-900 p-0 flex flex-col border border-emerald-300 shadow-2xl rounded-2xl">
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
                            width: 365px !important;
                            margin: 0 !important;
                            padding: 0 !important;
                            background: white !important;
                        }
                    }
                `}</style>

                {/* ── Header Banner (Emerald for online, Amber for offline queued) ── */}
                <div
                    className={`relative px-3.5 sm:px-4 py-2 sm:py-2.5 text-white shadow-xs shrink-0 ${
                        isOfflineQueued
                            ? 'bg-gradient-to-r from-amber-600 via-amber-700 to-orange-700'
                            : 'bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-700'
                    }`}
                >
                    <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shrink-0 shadow-xs">
                                {isOfflineQueued ? (
                                    <CloudOff className="w-4 h-4 text-amber-100" />
                                ) : (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-100 animate-pulse" />
                                )}
                            </div>
                            <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                    <DialogTitle className="text-xs sm:text-sm font-bold text-white tracking-tight leading-tight truncate">
                                        {isOfflineQueued
                                            ? 'Payment Saved Offline'
                                            : 'Payment Successful'}
                                    </DialogTitle>
                                    <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-white/20 text-white border border-white/25 shrink-0">
                                        {isOfflineQueued
                                            ? 'Queued'
                                            : 'OR Ready'}
                                    </span>
                                </div>
                                <p className="text-[11px] text-white/90 truncate font-medium leading-tight">
                                    {payment.vendorName}
                                    {stallInfo ? ` · ${stallInfo}` : ''}
                                </p>
                            </div>
                        </div>

                        {/* Top Fast Action Buttons */}
                        <div className="flex items-center gap-1 shrink-0">
                            <Button
                                type="button"
                                size="sm"
                                onClick={handlePrint}
                                className={`h-7 px-2 text-xs font-bold bg-white shadow-xs transition-all cursor-pointer ${
                                    isOfflineQueued
                                        ? 'text-amber-900 hover:bg-amber-50'
                                        : 'text-emerald-800 hover:bg-emerald-50'
                                }`}
                            >
                                <Printer className="w-3 h-3 mr-1" />
                                <span>Print</span>
                            </Button>

                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={isOfflineQueued}
                                onClick={handleDownloadPdf}
                                className="h-7 px-2 text-xs font-semibold border-white/30 bg-white/10 hover:bg-white/20 text-white disabled:opacity-40 transition-colors cursor-pointer"
                                title={
                                    isOfflineQueued
                                        ? 'PDF will be available after syncing'
                                        : 'Download Official Receipt PDF'
                                }
                            >
                                <Download className="w-3 h-3 mr-1" />
                                <span>PDF</span>
                            </Button>

                            <button
                                type="button"
                                onClick={onClose}
                                className="w-7 h-7 rounded-lg text-white/80 hover:text-white hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
                                title="Close dialog"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* ── Transaction Quick Summary Strip (Light Emerald Tint) ── */}
                <div className="px-3.5 sm:px-4 py-1.5 bg-emerald-50/90 border-b border-emerald-200/80 flex flex-wrap items-center justify-between gap-1.5 text-xs shrink-0">
                    <div className="flex items-center gap-1.5">
                        <span className="text-emerald-900 font-medium">Total Paid:</span>
                        <span className="font-bold text-emerald-800 text-sm">
                            {formatCurrency(amountPaid)}
                        </span>
                        <span className="text-emerald-400">·</span>
                        <span className="text-emerald-800 uppercase font-semibold text-[10px] bg-emerald-100 px-1.5 py-0.5 rounded border border-emerald-200">
                            {paymentMethod}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={handleCopyRef}
                        className="flex items-center gap-1 text-[10px] font-mono text-emerald-800 hover:text-emerald-950 bg-white hover:bg-emerald-100/70 px-2 py-0.5 rounded border border-emerald-300 shadow-2xs transition-colors cursor-pointer"
                        title="Click to copy Official Receipt (OR) Number"
                    >
                        {copied ? (
                            <>
                                <Check className="w-3 h-3 text-emerald-600 font-bold" />
                                <span className="text-emerald-600 font-sans font-bold">Copied!</span>
                            </>
                        ) : (
                            <>
                                <Copy className="w-3 h-3 text-emerald-600" />
                                <span>OR #{displayOr}</span>
                            </>
                        )}
                    </button>
                </div>

                {/* Receipt switcher: dues OR vs advance OR (only when payment was split) */}
                {advance && (
                    <div className="px-3.5 sm:px-4 py-1.5 bg-white border-b border-emerald-100 flex items-center gap-1.5 shrink-0">
                        {(
                            [
                                ['due', `OR #${effectiveOrNumber} · Dues (${formatCurrency(dueAmount)})`],
                                ['advance', `OR #${advance.orNumber} · Advance (${formatCurrency(advance.amount)})`],
                            ] as const
                        ).map(([key, label]) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setActiveReceipt(key)}
                                className={`flex-1 text-[10px] font-bold px-2 py-1 rounded border cursor-pointer transition-colors ${
                                    activeReceipt === key
                                        ? 'bg-emerald-600 text-white border-emerald-600'
                                        : 'bg-white text-emerald-800 border-emerald-300 hover:bg-emerald-50'
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                )}

                {/* ── Clear Document Viewing Stage (Light Green Theme) ── */}
                <div className="flex-1 overflow-y-auto overflow-x-auto p-1.5 sm:p-2 flex justify-center items-center bg-gradient-to-b from-emerald-50/80 via-teal-50/40 to-emerald-100/30 select-none w-full min-h-0">
                    <div className="relative shadow-lg rounded-sm border border-emerald-200 bg-white transition-all max-w-full shrink-0">
                        {/* Official Receipt physical document */}
                        <div className="p-0.5 sm:p-1 bg-white rounded-xs overflow-x-auto">
                            <OfficialReceipt
                                receiptNumber={displayOr}
                                paymentDate={paymentDate}
                                payorName={payment.vendorName}
                                stallInfo={stallInfo}
                                collections={collections}
                                totalAmount={displayAmount}
                                paymentMethod={paymentMethod}
                                collectionOfficer="COLLECTING OFFICER"
                                officeName="OFFICE OF THE TREASURER"
                                locationName="Municipality of Balingasag, Misamis Oriental"
                                isOfflineAcknowledgment={isOfflineQueued}
                            />
                        </div>
                    </div>
                </div>

                {/* ── Professional Modal Footer ── */}
                <div className="px-3.5 sm:px-4 py-1.5 sm:py-2 bg-white border-t border-emerald-100 flex items-center justify-between gap-2 shrink-0">
                    <div className="text-[11px] text-emerald-900 hidden sm:flex items-center gap-1 font-medium">
                        <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Accountable Form 51</span>
                    </div>

                    <div className="flex items-center gap-1.5 w-full sm:w-auto">
                        {onScanNext ? (
                            <>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={onClose}
                                    className="flex-1 sm:flex-none h-7 px-3 text-xs font-semibold border-emerald-200 text-emerald-900 hover:bg-emerald-50"
                                >
                                    Close
                                </Button>
                                <Button
                                    type="button"
                                    onClick={() => {
                                        onClose();
                                        onScanNext();
                                    }}
                                    className="flex-1 sm:flex-none h-7 px-3 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer gap-1"
                                >
                                    <QrCode className="w-3 h-3" />
                                    <span>Scan Next QR</span>
                                    <kbd className="hidden sm:inline-block text-[9px] bg-emerald-800/40 px-1 py-0.2 rounded font-mono">↵ Enter</kbd>
                                </Button>
                            </>
                        ) : (
                            <Button
                                type="button"
                                onClick={onClose}
                                className="w-full sm:w-auto h-7 px-5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer ml-auto"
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
