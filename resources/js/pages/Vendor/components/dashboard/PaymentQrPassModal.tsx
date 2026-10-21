import { Download, QrCode, ShieldCheck, Sparkles, Store } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { downloadVendorQrCard } from '@/utils/downloadVendorQrCard';

interface PaymentQrPassModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    vendor?: {
        first_name: string;
        last_name: string;
        business_name?: string;
        account_status?: string;
        approval_status?: string;
        qr_code?: string;
    };
    statusDetails?: {
        stall_number?: string;
        establishment_name?: string;
        section_name?: string;
        rental_status?: string;
        [key: string]: unknown;
    };
    userFirstName: string;
    qrCodeUrl?: string | null;
}

export default function PaymentQrPassModal({
    open,
    onOpenChange,
    vendor,
    statusDetails,
    userFirstName,
    qrCodeUrl: directQrCodeUrl,
}: PaymentQrPassModalProps) {
    const [isDownloading, setIsDownloading] = useState(false);
    const [isHighBrightness, setIsHighBrightness] = useState(false);

    const rentalId = (statusDetails?.rental_id as number | undefined) || undefined;
    const stallQrFromDetails = statusDetails?.qr_code as string | undefined;
    const stallQr =
        stallQrFromDetails ??
        (rentalId ? `/storage/qrcodes/stall_rental_${rentalId}.svg` : null);

    const qrFileName = vendor?.qr_code;
    const qrCodeUrl =
        directQrCodeUrl ??
        stallQr ??
        (qrFileName
            ? qrFileName.startsWith('http') || qrFileName.startsWith('/')
                ? qrFileName
                : `/storage/qrcodes/${qrFileName}`
            : null);
    const vendorFullName = vendor
        ? `${vendor.first_name || ''} ${vendor.last_name || ''}`.trim()
        : '';
    const fullName = vendorFullName || userFirstName || 'Vendor';

    const handleDownloadQr = async () => {
        if (!qrCodeUrl) return;
        setIsDownloading(true);
        try {
            await downloadVendorQrCard({
                qrCodeUrl,
                vendorName: fullName,
                stallNumber: statusDetails?.stall_number ?? null,
            });
            toast.success('Digital Vendor Pass downloaded successfully.');
        } catch (error) {
            console.error('Failed to download QR card:', error);
            try {
                const link = document.createElement('a');
                link.href = qrCodeUrl;
                link.download = `vendor-${userFirstName.toLowerCase()}-qr-pass.svg`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                toast.success('QR Code download started.');
            } catch {
                toast.error('Failed to download QR Pass.');
            }
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className={`p-0 sm:p-0 max-w-sm sm:max-w-md w-[92vw] sm:w-full max-h-[92vh] flex flex-col rounded-2xl sm:rounded-3xl mx-auto border overflow-hidden shadow-2xl transition-all duration-300 ${
                    isHighBrightness
                        ? 'bg-slate-950 text-white border-slate-800 ring-8 ring-slate-900/50'
                        : 'bg-white dark:bg-[#111622] text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-800'
                }`}
            >
                {/* Header Band */}
                <div className="relative px-5 py-3.5 sm:px-6 sm:py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white shrink-0">
                    <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                            <div className="p-1.5 sm:p-2 bg-white/20 backdrop-blur-md rounded-xl">
                                <QrCode className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                            </div>
                            <div>
                                <span className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-widest text-blue-100/90 block">
                                    MEEDO Official Pass
                                </span>
                                <DialogTitle className="text-sm sm:text-base font-bold text-white tracking-tight">
                                    Digital Vendor ID Pass
                                </DialogTitle>
                                <DialogDescription className="sr-only">
                                    Vendor digital identity and QR code pass for
                                    verification and payment transactions.
                                </DialogDescription>
                            </div>
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-400/20 text-emerald-100 border border-emerald-300/30 backdrop-blur-xs">
                            <ShieldCheck className="w-3 h-3" /> Verified
                        </span>
                    </div>
                </div>

                {/* Main Pass Body - Scrollable if screen height is constrained */}
                <div className="p-4 sm:p-5 space-y-3.5 sm:space-y-4 overflow-y-auto max-h-[calc(92vh-70px)]">
                    {/* QR Display Card (Always High-Contrast White Background for fast camera scanning) */}
                    <div className="bg-white rounded-xl sm:rounded-2xl p-3.5 sm:p-4 shadow-sm border border-slate-200 flex flex-col items-center justify-center text-center">
                        {qrCodeUrl ? (
                            <div className="relative group">
                                <img
                                    src={qrCodeUrl}
                                    alt="Vendor QR Pass"
                                    className="w-40 h-40 sm:w-48 sm:h-48 object-contain mx-auto transition-transform duration-200"
                                    onError={(e) => {
                                        const target = e.currentTarget;
                                        if (!target.dataset.fallbackTried) {
                                            target.dataset.fallbackTried = 'true';
                                            target.src = rentalId
                                                ? `/vendor/vendorqrcode/image?rental_id=${rentalId}&t=${Date.now()}`
                                                : '/vendor/vendorqrcode/image?t=' + Date.now();
                                        }
                                    }}
                                />
                            </div>
                        ) : (
                            <div className="w-40 h-40 sm:w-48 sm:h-48 flex flex-col items-center justify-center text-slate-400">
                                <QrCode className="w-10 h-10 stroke-[1.5] mb-2 opacity-50" />
                                <span className="text-xs">
                                    QR Code Generating...
                                </span>
                            </div>
                        )}
                        <p className="mt-2 text-[10px] sm:text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                            Scan for instant verification & payment
                        </p>
                    </div>

                    {/* Vendor & Stall Metadata */}
                    <div className="grid grid-cols-2 gap-2.5">
                        <div
                            className={`p-3 rounded-xl border ${
                                isHighBrightness
                                    ? 'bg-slate-900 border-slate-800 text-slate-100'
                                    : 'bg-slate-50 dark:bg-[#161C2A] border-slate-200/90 dark:border-slate-800 text-slate-900 dark:text-slate-100'
                            }`}
                        >
                            <span
                                className={`text-[10px] font-medium block uppercase tracking-wider ${
                                    isHighBrightness
                                        ? 'text-slate-400'
                                        : 'text-slate-500 dark:text-slate-400'
                                }`}
                            >
                                Vendor Name
                            </span>
                            <p
                                className={`text-xs sm:text-sm font-bold truncate mt-0.5 ${
                                    isHighBrightness
                                        ? 'text-white'
                                        : 'text-slate-900 dark:text-white'
                                }`}
                            >
                                {fullName}
                            </p>
                        </div>

                        <div
                            className={`p-3 rounded-xl border ${
                                isHighBrightness
                                    ? 'bg-slate-900 border-slate-800 text-slate-100'
                                    : 'bg-slate-50 dark:bg-[#161C2A] border-slate-200/90 dark:border-slate-800 text-slate-900 dark:text-slate-100'
                            }`}
                        >
                            <span
                                className={`text-[10px] font-medium block uppercase tracking-wider ${
                                    isHighBrightness
                                        ? 'text-slate-400'
                                        : 'text-slate-500 dark:text-slate-400'
                                }`}
                            >
                                Stall Assignment
                            </span>
                            <p className="text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400 truncate mt-0.5 flex items-center gap-1">
                                <Store className="w-3.5 h-3.5 shrink-0" />
                                {statusDetails?.stall_number
                                    ? statusDetails.stall_number
                                          .replace(/^Stall\s*#?\s*/i, '')
                                          .replace(/-/g, ' ')
                                    : 'Unassigned'}
                            </p>
                        </div>
                    </div>

                    {/* Additional Location Information if Available */}
                    {statusDetails?.establishment_name && (
                        <div
                            className={`px-3 py-2 rounded-xl text-center text-xs ${
                                isHighBrightness
                                    ? 'bg-blue-950/40 text-blue-300 border border-blue-900/50'
                                    : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-900/50'
                            }`}
                        >
                            <span className="font-semibold">
                                {statusDetails.establishment_name}
                            </span>
                            {statusDetails.section_name && (
                                <span> • {statusDetails.section_name}</span>
                            )}
                        </div>
                    )}

                    {/* Action Controls */}
                    <div className="flex flex-col sm:flex-row gap-2 pt-0.5">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                                setIsHighBrightness(!isHighBrightness)
                            }
                            className={`flex-1 h-10 min-h-[40px] text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                                isHighBrightness
                                    ? 'bg-white text-slate-900 border-slate-300 hover:bg-slate-100'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                        >
                            <Sparkles className="w-4 h-4 mr-1.5" />
                            {isHighBrightness
                                ? 'Normal Light Mode'
                                : 'Night / Dark Contrast'}
                        </Button>

                        <Button
                            type="button"
                            onClick={handleDownloadQr}
                            disabled={isDownloading || !qrCodeUrl}
                            className="flex-1 h-10 min-h-[40px] text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs cursor-pointer transition-all"
                        >
                            <Download className="w-4 h-4 mr-1.5" />
                            {isDownloading
                                ? 'Saving Pass...'
                                : 'Save Pass Image'}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
