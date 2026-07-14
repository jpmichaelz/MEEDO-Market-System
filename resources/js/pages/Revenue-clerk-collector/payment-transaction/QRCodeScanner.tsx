import { Head, Link } from '@inertiajs/react';
import { Html5Qrcode } from 'html5-qrcode';
import { ArrowRight, Building2, Clock3, QrCode, Shield } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

import { parseVendorQr, type VendorQrPayload } from './handler/QRcodeHandler';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/rcc/dashboard' },
    { title: 'Payment Transactions', href: '/rcc/payment-transaction' },
    {
        title: 'Scan QR Code',
        href: '/rcc/payment-transaction/scan-qr',
    },
];

type ScanStatus = 'idle' | 'scanning' | 'success';

export default function QRCodeScanner() {
    const [status, setStatus] = useState<ScanStatus>('idle');
    const [error, setError] = useState<string | null>(null);
    const [scannedVendor, setScannedVendor] = useState<VendorQrPayload | null>(
        null,
    );
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const isRunningRef = useRef(false);

    useEffect(() => {
        let cancelled = false;
        let scanner: Html5Qrcode | null = null;

        const initializeScanner = async () => {
            try {
                scanner = new Html5Qrcode('qr-reader');
                scannerRef.current = scanner;
                setStatus('scanning');

                const qrCodeSuccessCallback = (decodedText: string) => {
                    const payload = parseVendorQr(decodedText);
                    if (!payload) {
                        setError(
                            'Invalid vendor QR code. Please scan a valid vendor QR.',
                        );
                        return;
                    }
                    setScannedVendor(payload);
                    setStatus('success');
                    setError(null);
                    scanner?.stop().catch(() => {});
                };

                const qrCodeErrorCallback = (errorMessage: string) => {
                    if (
                        !errorMessage.includes('No QR code found') &&
                        !errorMessage.includes('NotFoundException') &&
                        !errorMessage.includes('IndexSizeError') &&
                        !errorMessage.includes('getImageData')
                    ) {
                        console.warn('QR scan error:', errorMessage);
                    }
                };

                const config = {
                    fps: 10,
                    qrbox: { width: 250, height: 250 },
                    aspectRatio: 1.0,
                };

                // Try front/user camera first (for desktop/laptop)
                try {
                    console.log('Trying user (front) camera...');
                    await scanner.start(
                        { facingMode: 'user' },
                        config,
                        qrCodeSuccessCallback,
                        qrCodeErrorCallback,
                    );
                } catch (e1) {
                    console.log(
                        'User camera failed, trying environment (back) camera...',
                    );
                    // Try environment (back) camera for mobile
                    try {
                        await scanner.start(
                            { facingMode: 'environment' },
                            config,
                            qrCodeSuccessCallback,
                            qrCodeErrorCallback,
                        );
                    } catch (e2) {
                        console.log(
                            'Facing modes failed, trying to get available cameras...',
                        );
                        // Fallback to first available camera
                        const cameras = await Html5Qrcode.getCameras();
                        if (cancelled) return;

                        if (!cameras || cameras.length === 0) {
                            throw new Error(
                                'No camera devices found on this machine.',
                            );
                        }

                        await scanner.start(
                            cameras[0].id,
                            config,
                            qrCodeSuccessCallback,
                            qrCodeErrorCallback,
                        );
                    }
                }
            } catch (err: any) {
                if (cancelled) return;
                console.error('Scanner initialization failed:', err);
                setError(
                    `Camera error: ${err.name ?? 'Error'} - ${err.message ?? String(err)}`,
                );
                setStatus('idle');
            }
        };

        initializeScanner();

        return () => {
            cancelled = true;
            const s = scannerRef.current;
            scannerRef.current = null;
            if (s) {
                s.stop()
                    .catch(() => {})
                    .finally(() => {
                        s.clear();
                    });
            }
        };
    }, []);

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Scan Stall QR" />

            <div className="min-h-screen bg-[#f3f4f6] p-3 dark:bg-gray-950">
                <div className="mx-auto max-w-6xl">
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_290px]">
                        {/* LEFT PANEL */}
                        <div className="rounded-xl border border-gray-200 bg-[#f8f9fc] p-3 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                            {/* HEADER */}
                            <div className="mb-3 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="rounded-md bg-blue-100 p-2 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                                        <QrCode className="h-4 w-4" />
                                    </div>

                                    <h1 className="text-sm font-semibold text-gray-800 dark:text-white">
                                        Scan Stall QR
                                    </h1>
                                </div>

                                <div className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
                                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                    VERIFIED
                                </div>
                            </div>

                            {/* SCANNER */}
                            <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-black dark:border-gray-700">
                                <div className="relative h-[420px] w-full sm:h-[500px] lg:h-[420px]">
                                    <div
                                        id="qr-reader"
                                        className="h-full w-full overflow-hidden rounded-xl"
                                    />

                                    {/* OVERLAY */}
                                    <div className="pointer-events-none absolute inset-0 bg-black/35" />

                                    {/* SCAN FRAME */}
                                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                        <div className="relative h-[260px] w-[260px] sm:h-[300px] sm:w-[300px] lg:h-[230px] lg:w-[230px] rounded-xl border border-white/10">
                                            {/* CORNERS */}
                                            <span className="absolute top-0 left-0 h-8 w-8 border-t-4 border-l-4 border-blue-500" />
                                            <span className="absolute top-0 right-0 h-8 w-8 border-t-4 border-r-4 border-blue-500" />
                                            <span className="absolute bottom-0 left-0 h-8 w-8 border-b-4 border-l-4 border-blue-500" />
                                            <span className="absolute right-0 bottom-0 h-8 w-8 border-r-4 border-b-4 border-blue-500" />

                                            {/* CENTER ICON */}
                                            {!scannedVendor && (
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-white/20">
                                                        <QrCode className="h-12 w-12 text-white/90" />

                                                        <div className="absolute inset-0 animate-ping rounded-full border border-blue-400/40" />
                                                    </div>
                                                </div>
                                            )}

                                            {status === 'scanning' && (
                                                <div className="absolute inset-0 rounded-xl border-2 border-blue-500/40 shadow-[0_0_25px_rgba(59,130,246,0.35)]" />
                                            )}
                                        </div>
                                    </div>

                                    {/* TEXT */}
                                    <div className="pointer-events-none absolute bottom-3 left-1/2 w-full -translate-x-1/2 px-4 text-center sm:bottom-5">
                                        <p className="text-[11px] text-white/80">
                                            Align the vendor QR within the frame
                                            to load payment records.
                                        </p>
                                    </div>

                                    {/* ERROR / IDLE */}
                                    {status === 'idle' && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm">
                                            <p className="px-6 text-center text-sm text-white/80">
                                                {error ||
                                                    'Waiting for camera access...'}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* ERROR */}
                            {error && status === 'scanning' && (
                                <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
                                    {error}
                                </div>
                            )}

                            {/* VENDOR CARD */}
                            {scannedVendor && (
                                <div className="mt-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                                                <Building2 className="h-5 w-5" />
                                            </div>

                                            <div>
                                                <h2 className="text-sm font-semibold text-gray-800 dark:text-white">
                                                    {scannedVendor.vendor_name}
                                                </h2>

                                                <div className="mt-1 flex items-center gap-2 text-[11px] text-gray-500 dark:text-gray-400">
                                                    <span>
                                                        ID:
                                                        {
                                                            scannedVendor.vendor_id
                                                        }
                                                    </span>

                                                    <span className="text-emerald-600 dark:text-emerald-400">
                                                        • Verified Vendor
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <Link
                                            href="/rcc/payment-transaction"
                                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                                        >
                                            View Transactions
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </div>

                                    {/* INFO */}
                                    <div className="mt-4 grid grid-cols-3 gap-4 border-t border-gray-100 pt-4 text-xs dark:border-gray-700">
                                        <div>
                                            <p className="text-[10px] uppercase tracking-wide text-gray-400">
                                                Last Scan
                                            </p>

                                            <p className="mt-1 font-medium text-gray-800 dark:text-white">
                                                Just now
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-[10px] uppercase tracking-wide text-gray-400">
                                                Rating
                                            </p>

                                            <p className="mt-1 font-medium text-gray-800 dark:text-white">
                                                4.9 / 5.0
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-[10px] uppercase tracking-wide text-gray-400">
                                                Zone
                                            </p>

                                            <p className="mt-1 font-medium text-gray-800 dark:text-white">
                                                North-East
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* RIGHT PANEL */}
                        <div className="space-y-4">
                            {/* SECURITY */}
                            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                                <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                                    Terminal Security
                                </h2>

                                <div className="space-y-3 text-[11px] text-gray-600 dark:text-gray-300">
                                    <div className="flex items-start gap-2">
                                        <Shield className="mt-0.5 h-4 w-4 text-blue-500" />

                                        <p>
                                            Encrypted handshakes are performed
                                            for every QR scan.
                                        </p>
                                    </div>

                                    <div className="flex items-start gap-2">
                                        <Clock3 className="mt-0.5 h-4 w-4 text-gray-500" />

                                        <p>Session expires after inactivity.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
