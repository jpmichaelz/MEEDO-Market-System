import { ChevronDown, Download, Printer, Receipt, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import OfficialReceipt, {
    type CollectionItem,
} from '@/pages/Revenue-clerk-collector/payment-transaction/receipt/OfficialReceipt';
import { downloadReceiptAsImage } from '@/utils/downloadReceiptImage';
import { printOfficialReceiptElement } from '@/utils/printOfficialReceipt';
import type { RentalLedgerData, StallPaymentDetailed } from '../payment_types';
import { formatFilipinoDate } from '../utils';

interface OfficialReceiptModalProps {
    selectedReceiptPayment: StallPaymentDetailed | null;
    onClose: () => void;
    rental: RentalLedgerData;
    unitLabel: string;
    establishmentName: string;
}

export default function OfficialReceiptModal({
    selectedReceiptPayment,
    onClose,
    rental,
    unitLabel,
    establishmentName,
}: OfficialReceiptModalProps) {
    const [isPrintingOR, setIsPrintingOR] = useState(false);
    const [isDownloadingImage, setIsDownloadingImage] = useState(false);

    const handlePrintOR = () => {
        const receiptEl = document.getElementById(
            'official-receipt-print-area',
        );
        if (!receiptEl) {
            window.print();
            return;
        }
        setIsPrintingOR(true);
        printOfficialReceiptElement(receiptEl);
        setTimeout(() => setIsPrintingOR(false), 700);
    };

    const handleDownloadReceiptImage = async (
        format: 'png' | 'jpeg' = 'png',
    ) => {
        const receiptEl = document.getElementById(
            'official-receipt-print-area',
        );
        if (!receiptEl || !selectedReceiptPayment) return;
        setIsDownloadingImage(true);
        const toastId = toast.loading('Preparing Official Receipt image...');
        try {
            const orNum =
                selectedReceiptPayment.or_number ||
                selectedReceiptPayment.payment_tracking_number ||
                `OR_${selectedReceiptPayment.id}`;
            const ext = format === 'jpeg' ? 'jpg' : 'png';
            await downloadReceiptAsImage(receiptEl, {
                filename: `Official_Receipt_${String(orNum).replace(/\s+/g, '_')}.${ext}`,
                format,
            });
            toast.success('Official Receipt image ready!', { id: toastId });
        } catch (err) {
            console.error('Failed to download receipt image:', err);
            toast.error('Failed to generate receipt image. Please try again.', {
                id: toastId,
            });
        } finally {
            setIsDownloadingImage(false);
        }
    };

    const receiptCollections: CollectionItem[] = useMemo(() => {
        if (!selectedReceiptPayment) return [];
        return selectedReceiptPayment.allocations &&
            selectedReceiptPayment.allocations.length > 0
            ? selectedReceiptPayment.allocations.map((alloc) => ({
                  natureOfCollection:
                      alloc.charge_type === 'security_deposit'
                          ? 'Security Deposit (1-Month)'
                          : `Monthly Stall Rental - ${alloc.billing_period_label || 'Rental Bill'}`,
                  accountCode:
                      alloc.charge_type === 'security_deposit'
                          ? '652-01'
                          : '642-01',
                  amount: Number(alloc.amount_applied),
              }))
            : [
                  {
                      natureOfCollection:
                          selectedReceiptPayment.payment_type ===
                          'security_deposit'
                              ? 'Security Deposit'
                              : `Monthly Rental (${unitLabel} ${rental.stall.stall_number})`,
                      accountCode:
                          selectedReceiptPayment.payment_type ===
                          'security_deposit'
                              ? '652-01'
                              : '642-01',
                      amount: selectedReceiptPayment.amount,
                  },
              ];
    }, [selectedReceiptPayment, unitLabel, rental.stall.stall_number]);

    const receiptStallInfo = `${unitLabel} ${rental.stall.stall_number} (${establishmentName})`;

    const receiptCollectorName = selectedReceiptPayment?.recorded_by
        ? selectedReceiptPayment.recorded_by.full_name ||
          selectedReceiptPayment.recorded_by.username
        : 'REVENUE CLERK';

    return (
        <Dialog
            open={!!selectedReceiptPayment}
            onOpenChange={(open) => !open && onClose()}
        >
            <DialogContent
                showCloseButton={false}
                className="w-[calc(100vw-1.5rem)] max-w-[360px] sm:max-w-[400px] max-h-[96vh] overflow-hidden bg-white text-gray-900 p-0 flex flex-col border border-emerald-300 shadow-2xl rounded-2xl"
            >
                <DialogHeader className="sr-only">
                    <DialogTitle>Official Receipt Preview</DialogTitle>
                    <DialogDescription>
                        Official receipt preview, print, and image download
                        actions
                    </DialogDescription>
                </DialogHeader>

                {/* Header Banner */}
                <div className="relative px-3.5 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-700 text-white shadow-xs shrink-0">
                    <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shrink-0 shadow-xs">
                                <Receipt className="w-4 h-4 text-emerald-100" />
                            </div>
                            <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                    <h3 className="text-xs sm:text-sm font-bold text-white tracking-tight leading-tight truncate">
                                        Official Receipt
                                    </h3>
                                    <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-white/20 text-white border border-white/25 shrink-0">
                                        Form 51
                                    </span>
                                </div>
                                <p className="text-[11px] text-emerald-100 truncate font-medium leading-tight">
                                    {rental.vendor?.full_name || 'Tenant'}
                                    {receiptStallInfo
                                        ? ` · ${receiptStallInfo}`
                                        : ''}
                                </p>
                            </div>
                        </div>

                        {/* Header Close Button */}
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-7 h-7 rounded-lg text-white/80 hover:text-white hover:bg-white/20 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                            title="Close receipt preview"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Document Viewer Stage (Professional Document Desk) */}
                <div className="flex-1 overflow-y-auto overflow-x-auto p-1.5 sm:p-2 flex justify-center items-center bg-gradient-to-b from-slate-100/90 via-emerald-50/40 to-slate-100/90 dark:from-slate-900/40 select-none w-full min-h-0">
                    {selectedReceiptPayment && (
                        <div className="relative shadow-lg rounded-sm border border-slate-300/80 bg-white transition-all max-w-full shrink-0">
                            <div className="p-0.5 sm:p-1 bg-white rounded-xs overflow-x-auto">
                                <OfficialReceipt
                                    receiptNumber={
                                        selectedReceiptPayment.or_number ||
                                        selectedReceiptPayment.payment_tracking_number ||
                                        String(
                                            selectedReceiptPayment.id,
                                        ).padStart(7, '0')
                                    }
                                    paymentDate={formatFilipinoDate(
                                        selectedReceiptPayment.payment_date ??
                                            selectedReceiptPayment.created_at,
                                    )}
                                    payorName={
                                        rental.vendor?.full_name ||
                                        `${rental.vendor?.first_name || ''} ${rental.vendor?.last_name || ''}`.trim() ||
                                        'Tenant'
                                    }
                                    stallInfo={receiptStallInfo}
                                    collections={receiptCollections}
                                    totalAmount={selectedReceiptPayment.amount}
                                    paymentMethod={
                                        selectedReceiptPayment.payment_method ||
                                        'cash'
                                    }
                                    collectionOfficer={receiptCollectorName}
                                    locationName="Municipality of Balingasag, Misamis Oriental"
                                    isVoided={Boolean(
                                        selectedReceiptPayment.is_voided ||
                                            selectedReceiptPayment.payment_status ===
                                                'voided' ||
                                            selectedReceiptPayment.status ===
                                                'voided' ||
                                            selectedReceiptPayment.voided_at ||
                                            selectedReceiptPayment.or_number
                                                ?.toUpperCase()
                                                .includes('VOID'),
                                    )}
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Modal Footer */}
                <div className="px-3 sm:px-4 py-1.5 sm:py-2 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 shrink-0">
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 hidden sm:flex items-center gap-1 font-medium">
                        <Receipt className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>Accountable Form 51</span>
                    </div>

                    <div className="flex items-center gap-1.5 w-full sm:w-auto sm:ml-auto">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            className="h-7 px-2.5 sm:px-3 text-xs font-semibold border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer flex-1 sm:flex-initial"
                        >
                            Close
                        </Button>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    type="button"
                                    disabled={isDownloadingImage}
                                    className="h-7 px-2 sm:px-3 text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs flex items-center justify-center gap-1 cursor-pointer flex-1 sm:flex-initial"
                                    title="Download official receipt image (PNG or JPG)"
                                >
                                    <Download className="w-3 h-3 text-white shrink-0" />
                                    <span>
                                        {isDownloadingImage
                                            ? 'Saving...'
                                            : 'Image'}
                                    </span>
                                    <ChevronDown className="w-3 h-3 text-white opacity-80 shrink-0" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                align="end"
                                className="w-48 z-50 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 shadow-md border border-slate-200 dark:border-slate-800"
                            >
                                <DropdownMenuItem
                                    onClick={() =>
                                        handleDownloadReceiptImage('png')
                                    }
                                    className="cursor-pointer text-xs flex items-center gap-2.5 px-3 py-2 hover:bg-emerald-50 dark:hover:bg-emerald-950 hover:text-emerald-800 dark:hover:text-emerald-300"
                                >
                                    <span className="font-bold text-[10px] bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 px-1.5 py-0.5 rounded">
                                        PNG
                                    </span>
                                    <div className="flex flex-col">
                                        <span className="font-medium">
                                            Download as PNG
                                        </span>
                                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                                            Crisp high-resolution
                                        </span>
                                    </div>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={() =>
                                        handleDownloadReceiptImage('jpeg')
                                    }
                                    className="cursor-pointer text-xs flex items-center gap-2.5 px-3 py-2 hover:bg-emerald-50 dark:hover:bg-emerald-950 hover:text-emerald-800 dark:hover:text-emerald-300"
                                >
                                    <span className="font-bold text-[10px] bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200 px-1.5 py-0.5 rounded">
                                        JPG
                                    </span>
                                    <div className="flex flex-col">
                                        <span className="font-medium">
                                            Download as JPG
                                        </span>
                                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                                            Standard image format
                                        </span>
                                    </div>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <Button
                            type="button"
                            onClick={handlePrintOR}
                            disabled={isPrintingOR}
                            className="h-7 px-2.5 sm:px-3 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs flex items-center justify-center gap-1 w-full sm:w-auto cursor-pointer flex-1 sm:flex-initial"
                        >
                            <Printer className="w-3 h-3 text-white shrink-0" />
                            <span>
                                {isPrintingOR ? 'Printing...' : 'Print'}
                            </span>
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
