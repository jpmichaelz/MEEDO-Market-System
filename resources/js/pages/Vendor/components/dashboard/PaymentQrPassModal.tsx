import { Download, QrCode, ShieldCheck, Sparkles, Store, UserCheck, X } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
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
}

export default function PaymentQrPassModal({
    open,
    onOpenChange,
    vendor,
    statusDetails,
    userFirstName,
}: PaymentQrPassModalProps) {
    const [isDownloading, setIsDownloading] = useState(false);
    const [isHighBrightness, setIsHighBrightness] = useState(false);

    const qrFileName = vendor?.qr_code;
    const qrCodeUrl = qrFileName ? `/storage/qrcodes/${qrFileName}` : null;
    const fullName = vendor
        ? `${vendor.first_name} ${vendor.last_name}`
        : userFirstName;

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
            <DialogContent className={`p-0 sm:p-0 max-w-md w-[95vw] sm:w-full rounded-3xl mx-auto border overflow-hidden shadow-2xl transition-all duration-300 ${
                isHighBrightness
                    ? 'bg-white text-black border-slate-300 ring-8 ring-white/50'
                    : 'bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white border-slate-800'
            }`}>
                {/* Header Band */}
                <div className="relative px-6 pt-6 pb-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white">
                    <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-white/20 backdrop-blur-md rounded-xl">
                                <QrCode className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-100/90">
                                    MEEDO Official Pass
                                </span>
                                <h3 className="text-base font-bold text-white tracking-tight">
                                    Digital Vendor ID Pass
                                </h3>
                            </div>
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-400/20 text-emerald-100 border border-emerald-300/30 backdrop-blur-xs">
                            <ShieldCheck className="w-3 h-3" /> Verified
                        </span>
                    </div>
                </div>

                {/* Main Pass Body */}
                <div className="p-5 sm:p-6 space-y-5">
                    {/* QR Display Card (Always High-Contrast White Background for fast camera scanning) */}
                    <div className="bg-white rounded-2xl p-5 shadow-lg border border-slate-200 flex flex-col items-center justify-center text-center">
                        {qrCodeUrl ? (
                            <div className="relative group">
                                <img
                                    src={qrCodeUrl}
                                    alt="Vendor QR Pass"
                                    className="w-52 h-52 sm:w-60 sm:h-60 object-contain mx-auto transition-transform duration-200"
                                />
                            </div>
                        ) : (
                            <div className="w-52 h-52 flex flex-col items-center justify-center text-slate-400">
                                <QrCode className="w-12 h-12 stroke-[1.5] mb-2 opacity-50" />
                                <span className="text-xs">QR Code Generating...</span>
                            </div>
                        )}
                        <p className="mt-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                            Scan for instant verification & payment
                        </p>
                    </div>

                    {/* Vendor & Stall Metadata */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className={`p-3 rounded-xl border ${
                            isHighBrightness
                                ? 'bg-slate-50 border-slate-200 text-slate-900'
                                : 'bg-slate-800/60 border-slate-700/60 text-slate-100'
                        }`}>
                            <span className="text-[10px] font-medium text-slate-400 block uppercase tracking-wider">
                                Vendor Name
                            </span>
                            <p className="text-xs sm:text-sm font-bold truncate mt-0.5">
                                {fullName}
                            </p>
                        </div>

                        <div className={`p-3 rounded-xl border ${
                            isHighBrightness
                                ? 'bg-slate-50 border-slate-200 text-slate-900'
                                : 'bg-slate-800/60 border-slate-700/60 text-slate-100'
                        }`}>
                            <span className="text-[10px] font-medium text-slate-400 block uppercase tracking-wider">
                                Stall Assignment
                            </span>
                            <p className="text-xs sm:text-sm font-bold text-blue-500 truncate mt-0.5 flex items-center gap-1">
                                <Store className="w-3.5 h-3.5" />
                                {statusDetails?.stall_number ? `Stall #${statusDetails.stall_number}` : 'Unassigned'}
                            </p>
                        </div>
                    </div>

                    {/* Additional Location Information if Available */}
                    {statusDetails?.establishment_name && (
                        <div className={`px-3 py-2 rounded-xl text-center text-xs ${
                            isHighBrightness ? 'bg-blue-50 text-blue-900' : 'bg-blue-950/40 text-blue-300 border border-blue-900/50'
                        }`}>
                            <span className="font-semibold">{statusDetails.establishment_name}</span>
                            {statusDetails.section_name && <span> • {statusDetails.section_name}</span>}
                        </div>
                    )}

                    {/* Action Controls */}
                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsHighBrightness(!isHighBrightness)}
                            className={`flex-1 min-h-[44px] text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                                isHighBrightness
                                    ? 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
                                    : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                            }`}
                        >
                            <Sparkles className="w-4 h-4 mr-1.5" />
                            {isHighBrightness ? 'Normal Mode' : 'High Contrast Mode'}
                        </Button>

                        <Button
                            type="button"
                            onClick={handleDownloadQr}
                            disabled={isDownloading || !qrCodeUrl}
                            className="flex-1 min-h-[44px] text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-md cursor-pointer transition-all"
                        >
                            <Download className="w-4 h-4 mr-1.5" />
                            {isDownloading ? 'Saving Pass...' : 'Save Pass Image'}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
