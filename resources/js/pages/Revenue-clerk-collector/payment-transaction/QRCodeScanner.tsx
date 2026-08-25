import { Head, Link } from '@inertiajs/react';
import { Html5Qrcode } from 'html5-qrcode';
import {
    AlertTriangle,
    ArrowRight,
    Building2,
    CheckCircle2,
    Clock,
    FlipHorizontal,
    QrCode,
    RefreshCw,
    ShieldCheck,
    UserCheck,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

import { parseVendorQr, type VendorQrPayload } from './handler/QRcodeHandler';

import type { Payment } from './payment_types';
import PaymentTransactionList from './PaymentTransactionList';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/rcc/dashboard' },
    { title: 'Payment Transactions', href: '/rcc/payment-transaction' },
    {
        title: 'Scan QR Code',
        href: '/rcc/payment-transaction/scan-qr',
    },
];

type ScanStatus = 'idle' | 'scanning' | 'success';

function QRCodeScanner() {
    const [status, setStatus] = useState<ScanStatus>('idle');
    const [error, setError] = useState<string | null>(null);
    const [scannedVendor, setScannedVendor] = useState<VendorQrPayload | null>(
        null,
    );
    const [scanTime, setScanTime] = useState<string | null>(null);
    const [facingMode, setFacingMode] = useState<'environment' | 'user'>(
        'environment',
    );
    const [availableCameras, setAvailableCameras] = useState<
        Array<{ id: string; label: string }>
    >([]);
    const [selectedCameraId, setSelectedCameraId] = useState<string>('');

    // Inline vendor payments state
    const [vendorPayments, setVendorPayments] = useState<Payment[]>([]);
    const [isFetchingPayments, setIsFetchingPayments] = useState(false);
    const [hasPendingSecurityDeposit, setHasPendingSecurityDeposit] = useState(false);
    const [resolvedVendorName, setResolvedVendorName] = useState<string>('');

    const scannerRef = useRef<Html5Qrcode | null>(null);
    const activeInvocationRef = useRef<number>(0);
    const lastInvalidQrRef = useRef<string | null>(null);

    const fetchVendorPayments = useCallback(async (vendorId: number) => {
        setIsFetchingPayments(true);
        try {
            const res = await fetch(`/rcc/vendors/${vendorId}/payments`, {
                headers: {
                    Accept: 'application/json',
                },
            });
            if (res.ok) {
                const data = await res.json();
                setVendorPayments(data.payments || []);
                setHasPendingSecurityDeposit(!!data.hasPendingSecurityDeposit);
                if (data.vendor?.vendor_name) {
                    setResolvedVendorName(data.vendor.vendor_name);
                }
            } else {
                setVendorPayments([]);
            }
        } catch {
            setVendorPayments([]);
        } finally {
            setIsFetchingPayments(false);
        }
    }, []);

    // 1. Fetch cameras once on mount
    useEffect(() => {
        let isMounted = true;
        Html5Qrcode.getCameras()
            .then((devices) => {
                if (isMounted && devices && devices.length > 0) {
                    setAvailableCameras(devices);
                }
            })
            .catch(() => {});

        return () => {
            isMounted = false;
        };
    }, []);

    const startCamera = useCallback(async () => {
        const invocationId = ++activeInvocationRef.current;
        const isCancelled = () => activeInvocationRef.current !== invocationId;

        try {
            setError(null);
            setStatus('scanning');
            lastInvalidQrRef.current = null;

            if (scannerRef.current) {
                try {
                    if (scannerRef.current.isScanning) {
                        await scannerRef.current.stop();
                    }
                    try {
                        scannerRef.current.clear();
                    } catch {}
                } catch {}
                scannerRef.current = null;
            }

            if (isCancelled()) return;

            const scanner = new Html5Qrcode('qr-reader');
            scannerRef.current = scanner;

            const qrCodeSuccessCallback = (decodedText: string) => {
                const payload = parseVendorQr(decodedText);
                if (!payload) {
                    if (lastInvalidQrRef.current !== decodedText) {
                        lastInvalidQrRef.current = decodedText;
                        setError(
                            'Invalid vendor QR code. Please scan a valid MEEDO vendor QR.',
                        );
                    }
                    return;
                }
                lastInvalidQrRef.current = null;
                setScannedVendor(payload);
                setResolvedVendorName(payload.vendor_name);
                setScanTime(
                    new Date().toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                    }),
                );
                setStatus('success');
                setError(null);

                fetchVendorPayments(payload.vendor_id);

                if (scanner.isScanning) {
                    scanner.stop().catch(() => {});
                }
            };

            const config = {
                fps: 10,
                qrbox: { width: 240, height: 240 },
                aspectRatio: 1.0,
            };

            const cameraConfig = selectedCameraId
                ? selectedCameraId
                : { facingMode: facingMode };

            await scanner.start(
                cameraConfig,
                config,
                qrCodeSuccessCallback,
                () => {},
            );

            if (isCancelled()) {
                if (scanner.isScanning) {
                    await scanner.stop().catch(() => {});
                    try {
                        scanner.clear();
                    } catch {}
                }
            }
        } catch (err: unknown) {
            if (isCancelled()) return;
            console.error('Scanner initialization error:', err);
            const message =
                err instanceof Error
                    ? err.message
                    : 'Camera permission required. Please allow camera access in your browser settings.';
            setError(message);
            setStatus('idle');
        }
    }, [facingMode, selectedCameraId, fetchVendorPayments]);

    useEffect(() => {
        const timer = setTimeout(() => {
            startCamera();
        }, 150);

        return () => {
            activeInvocationRef.current++;
            clearTimeout(timer);
            if (scannerRef.current) {
                const instance = scannerRef.current;
                scannerRef.current = null;
                if (instance.isScanning) {
                    instance
                        .stop()
                        .catch(() => {})
                        .finally(() => {
                            try {
                                instance.clear();
                            } catch {}
                        });
                } else {
                    try {
                        instance.clear();
                    } catch {}
                }
            }
        };
    }, [startCamera]);

    const handleRescan = () => {
        setSelectedCameraId('');
        setScannedVendor(null);
        setVendorPayments([]);
        setHasPendingSecurityDeposit(false);
        startCamera();
    };

    const toggleCamera = () => {
        setSelectedCameraId('');
        setFacingMode((prev) =>
            prev === 'environment' ? 'user' : 'environment',
        );
    };

    const handleSelectCamera = (id: string) => {
        setSelectedCameraId(id);
    };

    return (
        <>
            <Head title="Scan Stall QR" />

            <div className="p-2 sm:p-3 lg:p-4 pb-8 sm:pb-10 lg:pb-12 bg-slate-100 dark:bg-gray-900 transition-colors duration-300 min-h-[calc(100vh-4rem)] space-y-5">
                <div className="mx-auto max-w-[1600px]">
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[340px_1fr]">
                        {/* LEFT COLUMN: Controls & Header Panel */}
                        <div className="space-y-4">
                            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-[#11141F] space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40 shrink-0">
                                        <QrCode className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h1 className="text-base font-bold text-gray-900 dark:text-white">
                                            Stall QR Scanner
                                        </h1>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                                            Position vendor QR code in the camera frame
                                        </p>
                                    </div>
                                </div>

                                <div className="pt-3 border-t border-gray-100 dark:border-gray-800/80 space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                            Scanner Status
                                        </span>
                                        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                                            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                            {status === 'scanning'
                                                ? 'ACTIVE'
                                                : status.toUpperCase()}
                                        </div>
                                    </div>

                                    {/* Camera Selector Dropdown */}
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Select Camera Device
                                        </label>
                                        <select
                                            value={selectedCameraId}
                                            onChange={(e) =>
                                                handleSelectCamera(
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 outline-none focus:ring-2 focus:ring-emerald-500/20"
                                        >
                                            {availableCameras.length === 0 ? (
                                                <option value="">
                                                    Integrated / Front Webcam
                                                </option>
                                            ) : (
                                                availableCameras.map(
                                                    (cam, idx) => (
                                                        <option
                                                            key={cam.id}
                                                            value={cam.id}
                                                        >
                                                            {cam.label ||
                                                                `Camera ${idx + 1}`}
                                                        </option>
                                                    ),
                                                )
                                            )}
                                        </select>
                                    </div>

                                    {/* Switch Camera Button */}
                                    <button
                                        type="button"
                                        onClick={toggleCamera}
                                        disabled={status === 'idle'}
                                        className="w-full flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        <FlipHorizontal className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                        <span>Switch Camera / Webcam</span>
                                    </button>
                                </div>
                            </div>

                            {/* Validation Error Alert */}
                            {error && (
                                <div className="rounded-2xl border border-amber-200/80 bg-amber-50/90 p-4 text-xs dark:border-amber-900/60 dark:bg-amber-950/40 space-y-2 shadow-xs">
                                    <div className="flex items-center gap-2 font-semibold text-amber-800 dark:text-amber-300">
                                        <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                                        <span>Scanner Notification</span>
                                    </div>
                                    <p className="text-amber-700 dark:text-amber-300/90 leading-relaxed">
                                        {error}
                                    </p>
                                    <div className="pt-1 flex items-center justify-between text-[11px] text-amber-800/80 dark:text-amber-400/80">
                                        <span>
                                            • Check browser camera permissions
                                        </span>
                                        <span>
                                            • Try selecting another camera
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* Scanned Vendor Card */}
                            {scannedVendor && (
                                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 shadow-xs dark:border-emerald-900/50 dark:bg-emerald-950/20 space-y-4">
                                    <div className="flex items-center gap-3.5">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-xs shrink-0">
                                            <Building2 className="h-6 w-6" />
                                        </div>

                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1.5 truncate">
                                                <h2 className="text-base font-bold text-gray-900 dark:text-white truncate">
                                                    {resolvedVendorName || scannedVendor.vendor_name}
                                                </h2>
                                                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                            </div>

                                            <div className="mt-1 flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                                                <span className="font-mono bg-white dark:bg-gray-800 px-2 py-0.5 rounded border border-gray-200 dark:border-gray-700">
                                                    ID: #{scannedVendor.vendor_id}
                                                </span>
                                                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-medium">
                                                    <UserCheck className="h-3.5 w-3.5" />
                                                    Verified
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {hasPendingSecurityDeposit && (
                                        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-800 dark:text-amber-300 font-medium flex items-center gap-2">
                                            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                                            <span>
                                                Mandatory Security Deposit is pending. Deposit must be paid first before rental payments.
                                            </span>
                                        </div>
                                    )}

                                    <div className="flex flex-col gap-2 pt-2">
                                        <button
                                            type="button"
                                            onClick={handleRescan}
                                            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 shadow-xs hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 transition-colors"
                                        >
                                            <RefreshCw className="h-3.5 w-3.5" />
                                            Scan Another QR
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between pt-3 border-t border-emerald-200/60 dark:border-emerald-900/40 text-[11px] text-emerald-800 dark:text-emerald-300">
                                        <div className="flex items-center gap-1">
                                            <Clock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                            <span>
                                                {scanTime ?? 'Just now'}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                            <span>Valid Payload</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* RIGHT COLUMN: Extra Large Scanner Viewport */}
                        <div className="relative overflow-hidden rounded-3xl border border-gray-200 bg-black shadow-lg dark:border-gray-800">
                            <div className="relative h-[480px] sm:h-[580px] lg:h-[620px] w-full">
                                <div
                                    id="qr-reader"
                                    className="h-full w-full overflow-hidden rounded-3xl [&_video]:w-full [&_video]:h-full [&_video]:object-cover"
                                />

                                {/* Viewfinder Target */}
                                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                    <div className="relative h-[260px] w-[260px] sm:h-[320px] sm:w-[320px] rounded-3xl border border-white/30">
                                        {/* Corner Frame Accents */}
                                        <span className="absolute -top-0.5 -left-0.5 h-8 w-8 border-t-4 border-l-4 border-emerald-500 rounded-tl-xl" />
                                        <span className="absolute -top-0.5 -right-0.5 h-8 w-8 border-t-4 border-r-4 border-emerald-500 rounded-tr-xl" />
                                        <span className="absolute -bottom-0.5 -left-0.5 h-8 w-8 border-b-4 border-l-4 border-emerald-500 rounded-bl-xl" />
                                        <span className="absolute -bottom-0.5 -right-0.5 h-8 w-8 border-b-4 border-r-4 border-emerald-500 rounded-br-xl" />

                                        {/* Subtle Center Icon */}
                                        {!scannedVendor &&
                                            status === 'scanning' && (
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/20 bg-black/20 backdrop-blur-xs">
                                                        <QrCode className="h-10 w-10 text-white/80" />
                                                        <div className="absolute inset-0 animate-ping rounded-full border border-emerald-400/30" />
                                                    </div>
                                                </div>
                                            )}

                                        {status === 'scanning' && (
                                            <div className="absolute inset-0 rounded-3xl border-2 border-emerald-500/40 shadow-[0_0_35px_rgba(16,185,129,0.25)]" />
                                        )}
                                    </div>
                                </div>

                                {/* Subtitle Helper */}
                                <div className="pointer-events-none absolute bottom-4 left-1/2 w-full -translate-x-1/2 px-4 text-center">
                                    <p className="text-xs font-semibold text-white/90 drop-shadow-sm tracking-wide bg-black/30 px-3 py-1 rounded-full inline-block backdrop-blur-xs">
                                        Hold QR code steady inside the target frame
                                    </p>
                                </div>

                                {/* Camera Idle / Stopped Overlay */}
                                {status !== 'scanning' && !scannedVendor && (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 p-6 text-center backdrop-blur-xs space-y-3">
                                        <p className="text-sm text-white/80 max-w-md">
                                            {error || 'Camera feed stopped.'}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={handleRescan}
                                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors shadow-sm"
                                        >
                                            <RefreshCw className="h-4 w-4" />
                                            Start Camera
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* INLINE SCANNED VENDOR TRANSACTIONS SECTION */}
                    {scannedVendor && (
                        <div className="mt-6 rounded-2xl bg-white dark:bg-gray-800 p-4 sm:p-5 border border-gray-200 dark:border-gray-700 shadow-sm space-y-4">
                            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700/60 pb-3">
                                <div>
                                    <h2 className="text-base font-bold text-gray-900 dark:text-white">
                                        Payment Records for {resolvedVendorName || scannedVendor.vendor_name}
                                    </h2>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        Recorded stall rentals and active payment statuses
                                    </p>
                                </div>
                            </div>

                            <PaymentTransactionList
                                payments={vendorPayments}
                                loading={isFetchingPayments}
                                hasPendingSecurityDeposit={hasPendingSecurityDeposit}
                                onScanNext={handleRescan}
                                autoOpenFirstOnLoad={true}
                                onPaymentRecorded={() => {
                                    if (scannedVendor?.vendor_id) {
                                        fetchVendorPayments(
                                            scannedVendor.vendor_id,
                                        );
                                    }
                                }}
                            />
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

QRCodeScanner.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default QRCodeScanner;
