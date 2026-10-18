import { Head, Link, usePage } from '@inertiajs/react';
import { Html5Qrcode } from 'html5-qrcode';
import {
    AlertTriangle,
    Building2,
    CheckCircle2,
    Clock,
    CreditCard,
    Flashlight,
    FlipHorizontal,
    Loader2,
    QrCode,
    RefreshCw,
    Search,
    ShieldCheck,
    Store,
    UserCheck,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useNotificationSound } from '@/hooks/useNotificationSounds';
import { useRecordPaymentFlow } from '@/hooks/useRecordPaymentFlow';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { getMasterlistCache } from '@/services/offlineDb';
import type { BreadcrumbItem } from '@/types';
import { triggerInstantScanFeedback } from '@/utils/scanFeedback';

import FullyPaidVendorModal from './Dialogs/FullyPaidVendorModal';
import PaymentSuccessModal from './Dialogs/PaymentSuccessModal';
import ProcessPaymentModal from './Dialogs/ProcessPaymentModal';
import ProcessSecurityDepositModal from './Dialogs/ProcessSecurityDepositModal';
import { parseVendorQr, type VendorQrPayload } from './handler/QRcodeHandler';

import type { Payment } from './payment_types';
import PaymentTransactionList from './PaymentTransactionList';
import { formatCurrency } from './utils';

interface SearchedVendor {
    vendor_id: number;
    vendor_name: string;
    stalls: Array<{
        rental_id: number;
        stall_number: string;
        establishment: string;
        section_name?: string;
    }>;
}

interface QRCodeScannerProps {
    vendors?: SearchedVendor[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/rcc/dashboard' },
    { title: 'Payment Transactions', href: '/rcc/payment-transaction' },
    {
        title: 'Scan QR Code',
        href: '/rcc/payment-transaction/scan-qr',
    },
];

type ScanStatus = 'idle' | 'scanning' | 'success';

function QRCodeScanner({ vendors = [] }: QRCodeScannerProps) {
    const playNotificationSound = useNotificationSound();
    const playNotificationSoundRef = useRef(playNotificationSound);
    playNotificationSoundRef.current = playNotificationSound;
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
    const [hasPendingSecurityDeposit, setHasPendingSecurityDeposit] =
        useState(false);
    const [resolvedVendorName, setResolvedVendorName] = useState<string>('');
    const [isFullyPaidModalOpen, setIsFullyPaidModalOpen] = useState(false);
    const [openPaymentTrigger, setOpenPaymentTrigger] = useState<number>(0);

    const { flash } = usePage<{
        flash?: {
            recordedPaymentId?: number;
            success?: string;
            error?: string;
        };
    }>().props;

    const {
        paymentToProcess,
        processPaymentModalOpen,
        setProcessPaymentModalOpen,
        depositPaymentToProcess,
        securityDepositModalOpen,
        setSecurityDepositModalOpen,
        isSubmitting,
        paymentServerError,
        successModalOpen,
        setSuccessModalOpen,
        successPaymentData,
        handleRecordPayment,
        handleRecordPaymentSubmit,
        handleSecurityDepositSuccess,
    } = useRecordPaymentFlow({
        payments: vendorPayments,
        recordedPaymentId: flash?.recordedPaymentId,
        onPaymentSuccess: () => {
            if (scannedVendor?.vendor_id) {
                fetchVendorPayments(scannedVendor.vendor_id, false, {
                    target_stall_number: scannedVendor.target_stall_number,
                    target_rental_id: scannedVendor.target_rental_id,
                });
            }
        },
    });

    // Filter payments down to the targeted stall when a stall is scanned or selected
    const displayedPayments = useMemo(() => {
        if (
            !scannedVendor?.target_stall_number &&
            !scannedVendor?.target_rental_id
        ) {
            return vendorPayments;
        }

        const cleanStallName = (val?: string | null) =>
            val ? val.replace(/^stall\s*#?\s*/i, '').trim().toLowerCase() : '';

        const targetStall = cleanStallName(scannedVendor.target_stall_number);
        const targetRental = scannedVendor.target_rental_id
            ? Number(scannedVendor.target_rental_id)
            : undefined;

        const filtered = vendorPayments.filter((p) => {
            if (
                targetRental &&
                (Number(p.id) === targetRental ||
                    (p.rentalId !== undefined && Number(p.rentalId) === targetRental))
            ) {
                return true;
            }
            if (targetStall && p.stallNumber) {
                const pStall = cleanStallName(p.stallNumber);
                if (pStall === targetStall) {
                    return true;
                }
            }
            return false;
        });
        return filtered.length > 0 ? filtered : vendorPayments;
    }, [
        vendorPayments,
        scannedVendor?.target_stall_number,
        scannedVendor?.target_rental_id,
    ]);

    const pendingTargetPayment = useMemo(() => {
        return (
            displayedPayments.find((p) => p.isPendingSecurityDeposit) ||
            displayedPayments.find(
                (p) =>
                    !p.isVoided &&
                    p.status !== 'voided' &&
                    (p.status === 'pending' ||
                        p.status === 'overdue' ||
                        p.status === 'partial' ||
                        (p.balance !== undefined && Number(p.balance) > 0)),
            ) ||
            null
        );
    }, [displayedPayments]);

    // Manual lookup fallback state
    const [manualQuery, setManualQuery] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    // Torch / Flashlight state
    const [isTorchOn, setIsTorchOn] = useState(false);
    const [torchSupported, setTorchSupported] = useState(false);

    const scannerRef = useRef<Html5Qrcode | null>(null);
    const activeInvocationRef = useRef<number>(0);
    const lastInvalidQrRef = useRef<string | null>(null);
    const isProcessingRef = useRef<boolean>(false);

    // Toggle flashlight / torch on mobile camera
    const toggleTorch = async () => {
        try {
            const video = document.querySelector(
                '#qr-reader video',
            ) as HTMLVideoElement | null;
            const stream = video?.srcObject as MediaStream | null;
            const track = stream?.getVideoTracks()[0];
            if (!track) {
                toast.error('Camera stream is not active.');
                return;
            }
            const nextTorch = !isTorchOn;
            // @ts-expect-error torch is valid in advanced MediaTrackConstraints
            await track.applyConstraints({ advanced: [{ torch: nextTorch }] });
            setIsTorchOn(nextTorch);
        } catch {
            toast.error(
                'Flashlight / torch is not supported on this camera device.',
            );
        }
    };

    // Check torch support on the video track
    const checkTorchSupport = () => {
        try {
            const video = document.querySelector(
                '#qr-reader video',
            ) as HTMLVideoElement | null;
            const stream = video?.srcObject as MediaStream | null;
            const track = stream?.getVideoTracks()[0];
            if (track) {
                const capabilities = (track as any).getCapabilities
                    ? (track as any).getCapabilities()
                    : null;
                if (capabilities && 'torch' in capabilities) {
                    setTorchSupported(true);
                    return;
                }
            }
            const isMobile = /Android|iPhone|iPad|iPod/i.test(
                navigator.userAgent,
            );
            setTorchSupported(isMobile);
        } catch {
            setTorchSupported(false);
        }
    };

    const fetchVendorPayments = useCallback(
        async (
            vendorIdentifier: string | number,
            showFeedbackToast = true,
            targetInfo?: {
                target_stall_number?: string;
                target_rental_id?: number;
            },
        ) => {
            setIsFetchingPayments(true);
            try {
                const encodedId = encodeURIComponent(
                    String(vendorIdentifier).trim(),
                );
                const res = await fetch(`/rcc/vendors/${encodedId}/payments`, {
                    headers: {
                        Accept: 'application/json',
                    },
                });
                if (res.ok) {
                    const data = await res.json();
                    const payments: Payment[] = data.payments || [];
                    setVendorPayments(payments);
                    setHasPendingSecurityDeposit(
                        !!data.hasPendingSecurityDeposit,
                    );
                    if (data.vendor?.vendor_name) {
                        setResolvedVendorName(data.vendor.vendor_name);
                    }
                    if (data.vendor?.vendor_id) {
                        const cleanStallName = (val?: string | null) =>
                            val
                                ? val
                                      .replace(/^stall\s*#?\s*/i, '')
                                      .trim()
                                      .toLowerCase()
                                : '';

                        const matchedStallInPayments = payments.find(
                            (p) =>
                                p.stallNumber &&
                                cleanStallName(p.stallNumber) ===
                                    cleanStallName(String(vendorIdentifier)),
                        );

                        // If vendor has a pending security deposit, and no stall was explicitly targeted in the scan,
                        // smart auto-target the pending security deposit stall!
                        const pendingDepositPayment = payments.find(
                            (p) => p.isPendingSecurityDeposit,
                        );

                        const effectiveStall =
                            targetInfo?.target_stall_number ||
                            matchedStallInPayments?.stallNumber ||
                            (pendingDepositPayment
                                ? pendingDepositPayment.stallNumber
                                : payments.length === 1
                                  ? payments[0].stallNumber
                                  : undefined);

                        const effectiveRental =
                            targetInfo?.target_rental_id ||
                            (matchedStallInPayments
                                ? Number(matchedStallInPayments.id)
                                : undefined) ||
                            (pendingDepositPayment
                                ? Number(pendingDepositPayment.id)
                                : payments.length === 1
                                  ? Number(payments[0].id)
                                  : undefined);

                        setScannedVendor({
                            vendor_id: data.vendor.vendor_id,
                            vendor_name: data.vendor.vendor_name,
                            target_stall_number: effectiveStall,
                            target_rental_id: effectiveRental,
                        });
                    }

                    setStatus('success');
                    setError(null);
                    setScanTime(
                        new Date().toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                        }),
                    );

                    if (scannerRef.current?.isScanning) {
                        scannerRef.current.stop().catch(() => {});
                    }

                    // Informative status feedback toast (deduplicated with unique ID)
                    if (showFeedbackToast) {
                        const TOAST_ID = 'vendor-scan-status';
                        if (
                            data.hasPendingSecurityDeposit ||
                            data.statusSummary === 'security_deposit_required'
                        ) {
                            toast.warning(
                                'Vendor Verified: 1-month Security Deposit payment is pending collection.',
                                { id: TOAST_ID },
                            );
                        } else if (
                            data.hasOverdue ||
                            data.statusSummary === 'overdue'
                        ) {
                            toast.error(
                                'Vendor Verified: Outstanding or overdue rental dues detected.',
                                { id: TOAST_ID },
                            );
                        } else if (
                            (data.isFullyPaid ||
                                (payments.length > 0 &&
                                    payments.every(
                                        (p: Payment) =>
                                            (p.status === 'completed' ||
                                                p.status === 'advance') &&
                                            Number(p.balance || 0) <= 0,
                                    ))) &&
                            Number(data.totalBalance || 0) <= 0
                        ) {
                            toast.success(
                                'Vendor Verified: Account is in good standing! All current dues are paid.',
                                { id: TOAST_ID },
                            );
                            // Automatically open Fully Paid & Advance Payment Dialog
                            setIsFullyPaidModalOpen(true);
                        } else if (payments.length > 0) {
                            toast.info(
                                'Vendor Verified: Current monthly rental payment is pending collection.',
                                { id: TOAST_ID },
                            );
                        } else {
                            toast.info(
                                'Vendor Verified: This vendor has no active stall rental records yet.',
                                { id: TOAST_ID },
                            );
                        }
                    }
                } else if (res.status === 404 || res.status === 422) {
                    isProcessingRef.current = false;
                    const errData = await res.json().catch(() => ({}));
                    setScannedVendor(null);
                    setResolvedVendorName('');
                    setVendorPayments([]);
                    setHasPendingSecurityDeposit(false);
                    setStatus('idle');
                    const errorMsg =
                        errData.message ||
                        `Vendor '${vendorIdentifier}' was not found in the database records. Please scan a valid registered vendor pass.`;
                    setError(errorMsg);
                    toast.error(errorMsg, {
                        id: 'vendor-scan-status',
                        duration: 6000,
                    });
                } else {
                    isProcessingRef.current = false;
                    const errData = await res.json().catch(() => ({}));
                    setScannedVendor(null);
                    setResolvedVendorName('');
                    setVendorPayments([]);
                    setStatus('idle');
                    const errorMsg =
                        errData.message ||
                        'Failed to load vendor payment records. Please try scanning again.';
                    setError(errorMsg);
                    toast.error(errorMsg, { id: 'vendor-scan-status' });
                }
            } catch {
                // If offline or network error, attempt fallback to local masterlist cache
                try {
                    const cachedRoster = await getMasterlistCache<Payment[]>(
                        'rcc_payments_roster',
                    );
                    const rosterData = cachedRoster?.data || [];
                    if (rosterData.length > 0) {
                        const cleanId = String(vendorIdentifier)
                            .trim()
                            .toLowerCase();
                        const matchedPayments = rosterData.filter(
                            (p: Payment) =>
                                String(p.vendorId).toLowerCase() === cleanId ||
                                p.vendorName.toLowerCase().includes(cleanId) ||
                                (p.stallNumber &&
                                    p.stallNumber.toLowerCase() === cleanId),
                        );
                        if (matchedPayments.length > 0) {
                            const first = matchedPayments[0];
                            setVendorPayments(matchedPayments);
                            setHasPendingSecurityDeposit(
                                matchedPayments.some(
                                    (p: Payment) => p.isPendingSecurityDeposit,
                                ),
                            );
                            setResolvedVendorName(first.vendorName);
                            setScannedVendor({
                                vendor_id: first.vendorId,
                                vendor_name: first.vendorName,
                                target_stall_number:
                                    targetInfo?.target_stall_number,
                                target_rental_id: targetInfo?.target_rental_id,
                            });
                            setStatus('success');
                            setError(null);
                            setScanTime(
                                new Date().toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit',
                                }),
                            );
                            if (scannerRef.current?.isScanning) {
                                scannerRef.current.stop().catch(() => {});
                            }
                            toast.info(
                                `Offline Mode: Loaded cached records for ${first.vendorName}`,
                                { id: 'vendor-scan-status' },
                            );
                            return;
                        }
                    }
                } catch {
                    // Ignore cache read errors and proceed to error state
                }

                isProcessingRef.current = false;
                setScannedVendor(null);
                setResolvedVendorName('');
                setVendorPayments([]);
                setStatus('idle');
                const errorMsg =
                    'Network error while fetching vendor records. Please check your connection or scan when cached.';
                setError(errorMsg);
                toast.error(errorMsg, { id: 'vendor-scan-status' });
            } finally {
                setIsFetchingPayments(false);
            }
        },
        [],
    );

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
            isProcessingRef.current = false;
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
                // If a scan is already being processed, discard further frames immediately
                if (isProcessingRef.current) {
                    return;
                }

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

                // Immediately lock processing to prevent multiple rapid video frame triggers
                isProcessingRef.current = true;
                lastInvalidQrRef.current = null;

                // Play instant success sound & haptics immediately on scan!
                playNotificationSoundRef.current();
                triggerInstantScanFeedback();

                // Stop the scanner immediately upon successful scan detection
                if (scannerRef.current?.isScanning) {
                    scannerRef.current.stop().catch(() => {});
                }

                setError(null);
                fetchVendorPayments(payload.vendor_id, true, {
                    target_stall_number: payload.target_stall_number,
                    target_rental_id: payload.target_rental_id,
                });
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

            setTimeout(checkTorchSupport, 500);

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

    // Active vendors whose name (or any name part) / stall number / establishment starts with or includes query
    const suggestions = useMemo(() => {
        const q = manualQuery.trim().toLowerCase();
        if (!q) return [];
        return vendors
            .filter(
                (v) =>
                    v.vendor_name
                        .toLowerCase()
                        .split(' ')
                        .some((part) => part.startsWith(q)) ||
                    v.stalls.some(
                        (s) =>
                            s.stall_number.toLowerCase().includes(q) ||
                            s.establishment.toLowerCase().includes(q) ||
                            Boolean(s.section_name?.toLowerCase().includes(q)),
                    ),
            )
            .slice(0, 8);
    }, [manualQuery, vendors]);

    const lookupVendor = (identifier: string | number) => {
        if (scannerRef.current?.isScanning) {
            scannerRef.current.stop().catch(() => {});
        }
        isProcessingRef.current = true;
        setError(null);
        setIsDropdownOpen(false);
        fetchVendorPayments(identifier, true);
    };

    const handleRescan = () => {
        isProcessingRef.current = false;
        setIsFullyPaidModalOpen(false);
        setSelectedCameraId('');
        setScannedVendor(null);
        setVendorPayments([]);
        setHasPendingSecurityDeposit(false);
        setIsTorchOn(false);
        setManualQuery('');
        startCamera();
    };

    // Manual lookup submission handler (for wet / torn / unreadable QR passes)
    const handleManualSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = manualQuery.trim();
        if (trimmed) lookupVendor(trimmed);
    };

    // Calculate distinct stalls when vendor holds multiple rentals
    const distinctStalls = useMemo(() => {
        if (!vendorPayments || vendorPayments.length === 0) return [];
        const map = new Map<
            string,
            {
                stallNumber: string;
                rentalId: number;
                amount: number;
                status: string;
                isDeposit: boolean;
                location: string;
            }
        >();

        vendorPayments.forEach((p) => {
            const key = p.stallNumber || String(p.id);
            if (!map.has(key)) {
                map.set(key, {
                    stallNumber: p.stallNumber || 'N/A',
                    rentalId: Number(p.id),
                    amount: p.amountPaid || p.amount,
                    status: p.status,
                    isDeposit: !!p.isPendingSecurityDeposit,
                    location:
                        p.locationLabel ||
                        (p.sectionName
                            ? `${p.establishment} – ${p.sectionName}`
                            : p.establishment || ''),
                });
            }
        });

        return Array.from(map.values());
    }, [vendorPayments]);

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

            <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 sm:p-1.5 md:p-2 pb-24 sm:pb-32 lg:pb-36 transition-colors duration-300">
                <div className="mx-auto max-w-[1100px] space-y-3 pb-12 sm:pb-16">
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_460px] items-start">
                        {/* LEFT COLUMN: Controls & Header Panel */}
                        <div className="space-y-4">
                            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 p-4 sm:p-5 text-white shadow-lg border border-emerald-500/40 space-y-4">
                                {/* Subtle Background Ambient Glow */}
                                <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10 blur-2xl" />
                                <div className="pointer-events-none absolute -left-10 -bottom-10 h-36 w-36 rounded-full bg-emerald-400/20 blur-2xl" />

                                {/* Header Section */}
                                <div className="relative flex items-center gap-3">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md ring-1 ring-white/30 text-white shadow-xs">
                                        <QrCode className="h-6 w-6" />
                                    </div>
                                    <div className="min-w-0">
                                        <h1 className="text-base font-bold text-white tracking-tight">
                                            Stall QR Scanner
                                        </h1>
                                        <p className="text-xs text-emerald-100/90 mt-0.5 leading-snug">
                                            Position vendor QR code in the
                                            camera frame
                                        </p>
                                    </div>
                                </div>

                                {/* Camera Selector Dropdown */}
                                <div className="relative space-y-1.5 pt-2 border-t border-white/15">
                                    <label className="block text-xs font-semibold text-emerald-100">
                                        Select Camera Device
                                    </label>
                                    <select
                                        value={selectedCameraId}
                                        onChange={(e) =>
                                            handleSelectCamera(e.target.value)
                                        }
                                        className="w-full rounded-xl border border-white/20 bg-white/15 backdrop-blur-md px-3 py-2.5 text-xs font-semibold text-white outline-none focus:ring-2 focus:ring-white/40 focus:bg-emerald-900/90 [&_option]:bg-slate-900 [&_option]:text-white cursor-pointer transition-all"
                                    >
                                        {availableCameras.length === 0 ? (
                                            <option
                                                value=""
                                                className="bg-slate-900 text-white"
                                            >
                                                Integrated / Front Webcam
                                            </option>
                                        ) : (
                                            availableCameras.map((cam, idx) => (
                                                <option
                                                    key={cam.id}
                                                    value={cam.id}
                                                    className="bg-slate-900 text-white"
                                                >
                                                    {cam.label ||
                                                        `Camera ${idx + 1}`}
                                                </option>
                                            ))
                                        )}
                                    </select>
                                </div>

                                {/* Action Buttons: 1 Row on Mobile and Desktop */}
                                <div className="relative grid grid-cols-2 gap-2.5">
                                    {/* Switch Camera Button (Modern Dark OLED with Electric Sky Blue accent) */}
                                    <button
                                        type="button"
                                        onClick={toggleCamera}
                                        disabled={status === 'idle'}
                                        className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-slate-950/80 hover:bg-slate-900 active:bg-black backdrop-blur-md px-3 py-2.5 text-xs font-semibold text-white transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed select-none shadow-sm hover:border-sky-400/40"
                                    >
                                        <FlipHorizontal className="h-4 w-4 text-sky-400 shrink-0" />
                                        <span className="truncate">
                                            Switch Cam
                                        </span>
                                    </button>

                                    {/* Flashlight / Torch Toggle (Modern Dark OLED with Warm Amber Gold accent) */}
                                    <button
                                        type="button"
                                        onClick={toggleTorch}
                                        disabled={
                                            status === 'idle' || !torchSupported
                                        }
                                        title={
                                            torchSupported
                                                ? 'Toggle Camera Flashlight'
                                                : 'Flashlight not supported on this device/camera'
                                        }
                                        className={`w-full flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer select-none shadow-sm backdrop-blur-md ${
                                            isTorchOn
                                                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold border-amber-300 shadow-md shadow-amber-500/25 ring-2 ring-amber-300/40'
                                                : 'border-white/15 bg-slate-950/80 hover:bg-slate-900 active:bg-black text-white hover:border-amber-400/40 disabled:opacity-40 disabled:cursor-not-allowed'
                                        }`}
                                    >
                                        <Flashlight
                                            className={`h-4 w-4 shrink-0 ${isTorchOn ? 'text-slate-950' : 'text-amber-400'}`}
                                        />
                                        <span className="truncate">
                                            {isTorchOn ? 'Torch On' : 'Torch'}
                                        </span>
                                    </button>
                                </div>
                            </div>

                            {/* Manual Stall / Vendor Lookup Fallback Card */}
                            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-[#11141F] space-y-3">
                                <div className="flex items-center justify-between">
                                    <label
                                        htmlFor="manual-stall-input"
                                        className="text-xs font-bold text-gray-800 dark:text-gray-200 flex items-center gap-1.5 cursor-pointer"
                                    >
                                        <Search className="w-3.5 h-3.5 text-emerald-600" />
                                        <span>Manual Stall Lookup</span>
                                    </label>
                                    <span className="text-[10px] text-gray-500 font-medium">
                                        Wet/Smudged Pass Fallback
                                    </span>
                                </div>
                                <form
                                    onSubmit={handleManualSearch}
                                    className="flex gap-2"
                                >
                                    <div className="relative flex-1">
                                        <Input
                                            id="manual-stall-input"
                                            aria-label="Manual Stall Lookup"
                                            type="text"
                                            value={manualQuery}
                                            onChange={(e) => {
                                                setManualQuery(e.target.value);
                                                setIsDropdownOpen(true);
                                            }}
                                            onFocus={() =>
                                                setIsDropdownOpen(true)
                                            }
                                            onBlur={() =>
                                                setIsDropdownOpen(false)
                                            }
                                            placeholder="Stall # (e.g. 14) or Vendor..."
                                            autoComplete="off"
                                            className="h-9 text-xs pl-8 pr-3 rounded-xl bg-gray-50 dark:bg-gray-800/80 border-gray-200 dark:border-gray-700"
                                        />
                                        <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />

                                        {isDropdownOpen &&
                                            suggestions.length > 0 && (
                                                <ul className="absolute left-0 right-0 top-full z-50 mt-1 max-h-60 overflow-y-auto rounded-xl border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-800 dark:bg-[#131724]">
                                                    {suggestions.map((v) => (
                                                        <li key={v.vendor_id}>
                                                            <button
                                                                type="button"
                                                                // keep input focus so onBlur doesn't close before click
                                                                onMouseDown={(
                                                                    e,
                                                                ) =>
                                                                    e.preventDefault()
                                                                }
                                                                onClick={() => {
                                                                    setManualQuery(
                                                                        v.vendor_name,
                                                                    );
                                                                    lookupVendor(
                                                                        v.vendor_id,
                                                                    );
                                                                }}
                                                                className="w-full cursor-pointer px-3 py-2 text-left hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                                                            >
                                                                <p className="text-xs font-semibold text-gray-800 dark:text-gray-100">
                                                                    {
                                                                        v.vendor_name
                                                                    }
                                                                </p>
                                                                <p className="text-[10px] text-gray-500 dark:text-gray-400">
                                                                    {v.stalls
                                                                        .map(
                                                                            (
                                                                                s,
                                                                            ) =>
                                                                                `${s.stall_number} � ${s.establishment}`,
                                                                        )
                                                                        .join(
                                                                            ', ',
                                                                        )}
                                                                </p>
                                                            </button>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={
                                            !manualQuery.trim() ||
                                            isFetchingPayments
                                        }
                                        className="h-9 px-3.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl cursor-pointer shrink-0"
                                    >
                                        {isFetchingPayments ? (
                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        ) : (
                                            'Find'
                                        )}
                                    </Button>
                                </form>
                                <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-tight">
                                    Enter stall number or vendor name if the
                                    printed QR code is unreadable or phone
                                    battery is drained.
                                </p>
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
                                                    {resolvedVendorName ||
                                                        scannedVendor.vendor_name}
                                                </h2>
                                                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                            </div>

                                            <div className="mt-1 flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                                                <span className="font-mono bg-white dark:bg-gray-800 px-2 py-0.5 rounded border border-gray-200 dark:border-gray-700">
                                                    {typeof scannedVendor.vendor_id ===
                                                    'number'
                                                        ? `ID: #${scannedVendor.vendor_id}`
                                                        : `Vendor: ${scannedVendor.vendor_id}`}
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
                                                Mandatory Security Deposit is
                                                pending. Deposit must be paid
                                                first before rental payments.
                                            </span>
                                        </div>
                                    )}

                                    <div className="flex flex-col gap-2 pt-2">
                                        <Link
                                            href={`/rcc/record-payment?vendorId=${scannedVendor.vendor_id}${scannedVendor.target_stall_number ? `&stall=${encodeURIComponent(scannedVendor.target_stall_number)}` : ''}${scannedVendor.target_rental_id ? `&rentalId=${scannedVendor.target_rental_id}` : ''}`}
                                            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white px-4 py-2.5 text-xs font-bold shadow-xs transition-colors"
                                        >
                                            <CreditCard className="h-4 w-4" />
                                            <span>
                                                Open in Record Payments Page
                                            </span>
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={handleRescan}
                                            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 shadow-xs hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 transition-colors cursor-pointer"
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

                        {/* RIGHT COLUMN: Compact & Balanced Scanner Viewport */}
                        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-gray-200 bg-black shadow-md dark:border-gray-800 w-full">
                            <div className="relative h-[260px] sm:h-[330px] lg:h-[390px] w-full">
                                <div
                                    id="qr-reader"
                                    className="h-full w-full overflow-hidden rounded-2xl sm:rounded-3xl [&_video]:w-full [&_video]:h-full [&_video]:object-cover"
                                />

                                {/* Viewfinder Target */}
                                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                    <div className="relative h-[180px] w-[180px] sm:h-[220px] sm:w-[220px] rounded-2xl sm:rounded-3xl border border-white/30">
                                        {/* Corner Frame Accents */}
                                        <span className="absolute -top-0.5 -left-0.5 h-6 w-6 sm:h-7 sm:w-7 border-t-3 sm:border-t-4 border-l-3 sm:border-l-4 border-emerald-500 rounded-tl-xl" />
                                        <span className="absolute -top-0.5 -right-0.5 h-6 w-6 sm:h-7 sm:w-7 border-t-3 sm:border-t-4 border-r-3 sm:border-r-4 border-emerald-500 rounded-tr-xl" />
                                        <span className="absolute -bottom-0.5 -left-0.5 h-6 w-6 sm:h-7 sm:w-7 border-b-3 sm:border-b-4 border-l-3 sm:border-l-4 border-emerald-500 rounded-bl-xl" />
                                        <span className="absolute -bottom-0.5 -right-0.5 h-6 w-6 sm:h-7 sm:w-7 border-b-3 sm:border-b-4 border-r-3 sm:border-r-4 border-emerald-500 rounded-br-xl" />

                                        {/* Subtle Center Icon */}
                                        {!scannedVendor &&
                                            status === 'scanning' && (
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <div className="relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border border-white/20 bg-black/20 backdrop-blur-xs">
                                                        <QrCode className="h-6 w-6 sm:h-7 sm:w-7 text-white/80" />
                                                        <div className="absolute inset-0 animate-ping rounded-full border border-emerald-400/30" />
                                                    </div>
                                                </div>
                                            )}

                                        {status === 'scanning' && (
                                            <div className="absolute inset-0 rounded-2xl sm:rounded-3xl border-2 border-emerald-500/40 shadow-[0_0_25px_rgba(16,185,129,0.25)]" />
                                        )}
                                    </div>
                                </div>

                                {/* Subtitle Helper */}
                                <div className="pointer-events-none absolute bottom-2.5 sm:bottom-3 left-1/2 w-full -translate-x-1/2 px-4 text-center">
                                    <p className="text-[10.5px] sm:text-xs font-semibold text-white/90 drop-shadow-sm tracking-wide bg-black/50 px-3 py-1 rounded-full inline-block backdrop-blur-xs">
                                        Hold QR code steady inside the frame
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
                        <div className="mt-6 mb-8 sm:mb-12 rounded-2xl bg-white dark:bg-gray-800 p-4 sm:p-5 border border-gray-200 dark:border-gray-700 shadow-sm space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 dark:border-gray-700/60 pb-3">
                                <div>
                                    <h2 className="text-base font-bold text-gray-900 dark:text-white">
                                        Payment Records for{' '}
                                        {resolvedVendorName ||
                                            scannedVendor.vendor_name}
                                    </h2>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        Recorded stall rentals and active
                                        payment statuses
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleRescan}
                                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 shadow-2xs cursor-pointer transition-colors"
                                >
                                    <RefreshCw className="h-3.5 w-3.5" />
                                    Scan Next Vendor
                                </button>
                            </div>

                            {/* ACCOUNT STATUS HERO BANNER (MOBILE-OPTIMIZED) */}
                            {!isFetchingPayments &&
                                vendorPayments.length > 0 && (
                                    <>
                                        {/* State 1: All Dues Paid / In Good Standing (e.g. Biano) */}
                                        {!hasPendingSecurityDeposit &&
                                            vendorPayments.every(
                                                (p) =>
                                                    p.status === 'completed' ||
                                                    p.status === 'advance',
                                            ) && (
                                                <div className="rounded-2xl border border-emerald-200/90 dark:border-emerald-900/60 bg-gradient-to-br from-emerald-50/90 to-teal-50/50 dark:from-emerald-950/40 dark:to-teal-950/20 p-4 sm:p-5 space-y-3 shadow-xs">
                                                    <div className="flex items-start gap-3">
                                                        <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs shrink-0 mt-0.5">
                                                            <CheckCircle2 className="h-6 w-6" />
                                                        </div>
                                                        <div className="space-y-1 min-w-0 flex-1">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <h3 className="text-sm sm:text-base font-bold text-emerald-900 dark:text-emerald-100">
                                                                    Account in
                                                                    Good
                                                                    Standing
                                                                </h3>
                                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                                                                    All Paid Up
                                                                </span>
                                                            </div>
                                                            <p className="text-xs text-emerald-800/90 dark:text-emerald-300/90 leading-relaxed">
                                                                This vendor has
                                                                no outstanding
                                                                or overdue
                                                                balances for the
                                                                current period.
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1 border-t border-emerald-200/60 dark:border-emerald-900/40">
                                                        <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium flex-1">
                                                            Would the vendor
                                                            like to pay upcoming
                                                            rent in advance?
                                                        </p>
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    const target =
                                                                        displayedPayments[0] ||
                                                                        vendorPayments[0];
                                                                    if (
                                                                        target
                                                                    ) {
                                                                        handleRecordPayment(
                                                                            target,
                                                                        );
                                                                    }
                                                                }}
                                                                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs transition-colors cursor-pointer"
                                                            >
                                                                <CreditCard className="h-3.5 w-3.5" />
                                                                Pay Advance
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={
                                                                    handleRescan
                                                                }
                                                                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-emerald-300 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 shadow-2xs transition-colors cursor-pointer"
                                                            >
                                                                <RefreshCw className="h-3.5 w-3.5" />
                                                                Done / Scan Next
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                        {/* State 2: Mandatory Security Deposit Required */}
                                        {hasPendingSecurityDeposit && (
                                            <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/90 dark:bg-amber-950/30 p-4 sm:p-5 space-y-3 shadow-xs">
                                                <div className="flex items-start gap-3">
                                                    <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-amber-500 text-white shadow-xs shrink-0 mt-0.5">
                                                        <AlertTriangle className="h-6 w-6" />
                                                    </div>
                                                    <div className="space-y-1 min-w-0 flex-1">
                                                        <h3 className="text-sm sm:text-base font-bold text-amber-900 dark:text-amber-100">
                                                            Security Deposit
                                                            Required
                                                        </h3>
                                                        <p className="text-xs text-amber-800 dark:text-amber-300/90 leading-relaxed">
                                                            This is a pending
                                                            stall tenancy. The
                                                            1-month advance
                                                            security deposit
                                                            must be collected to
                                                            activate the stall.
                                                        </p>
                                                    </div>
                                                </div>

                                                {pendingTargetPayment && (
                                                    <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 border-t border-amber-200/60 dark:border-amber-900/40">
                                                        <Button
                                                            type="button"
                                                            onClick={() =>
                                                                handleRecordPayment(
                                                                    pendingTargetPayment,
                                                                )
                                                            }
                                                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white px-4 py-2.5 text-xs font-bold shadow-xs cursor-pointer"
                                                        >
                                                            <CreditCard className="h-4 w-4" />
                                                            <span>
                                                                {pendingTargetPayment.isPendingSecurityDeposit
                                                                    ? `Collect Security Deposit Now (${formatCurrency(pendingTargetPayment.amountPaid || pendingTargetPayment.amount || 0)})`
                                                                    : `Collect Payment Now (${formatCurrency(pendingTargetPayment.balance || pendingTargetPayment.amount || 0)})`}
                                                            </span>
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </>
                                )}

                            {/* Multi-Stall Disambiguation Card */}
                            {!isFetchingPayments &&
                                distinctStalls.length > 1 && (
                                    <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900/60 bg-gradient-to-r from-indigo-50/90 via-blue-50/60 to-indigo-50/90 dark:from-indigo-950/40 dark:via-blue-950/20 dark:to-indigo-950/30 p-4 space-y-3 shadow-xs">
                                        <div className="flex items-center gap-2.5">
                                            <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-2xs shrink-0">
                                                <Store className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <h4 className="text-xs sm:text-sm font-bold text-indigo-950 dark:text-indigo-100">
                                                    Vendor operates{' '}
                                                    {distinctStalls.length}{' '}
                                                    stalls in Balingasag Market
                                                </h4>
                                                <p className="text-[11px] text-indigo-700 dark:text-indigo-300">
                                                    Click a stall below to
                                                    filter and collect payment
                                                    for that specific stall:
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1">
                                            {/* All Stalls Chip */}
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setScannedVendor((prev) =>
                                                        prev
                                                            ? {
                                                                  ...prev,
                                                                  target_stall_number:
                                                                      undefined,
                                                                  target_rental_id:
                                                                      undefined,
                                                              }
                                                            : null,
                                                    );
                                                }}
                                                className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                                                    !scannedVendor?.target_stall_number &&
                                                    !scannedVendor?.target_rental_id
                                                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs ring-2 ring-indigo-400/40'
                                                        : 'bg-white dark:bg-gray-800/90 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/40 border-indigo-200/80 dark:border-indigo-800/60 text-slate-800 dark:text-slate-200 shadow-2xs'
                                                }`}
                                            >
                                                <div className="min-w-0 pr-2">
                                                    <span className="text-xs font-bold block truncate">
                                                        All Stalls (
                                                        {distinctStalls.length})
                                                    </span>
                                                    <span
                                                        className={`text-[10px] block truncate ${
                                                            !scannedVendor?.target_stall_number &&
                                                            !scannedVendor?.target_rental_id
                                                                ? 'text-indigo-100'
                                                                : 'text-slate-500 dark:text-slate-400'
                                                        }`}
                                                    >
                                                        Combined stall ledger
                                                    </span>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    <span
                                                        className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ${
                                                            !scannedVendor?.target_stall_number &&
                                                            !scannedVendor?.target_rental_id
                                                                ? 'bg-white/20 text-white'
                                                                : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-300'
                                                        }`}
                                                    >
                                                        All
                                                    </span>
                                                </div>
                                            </button>

                                            {distinctStalls.map((st) => {
                                                const cleanStallName = (
                                                    val?: string | null,
                                                ) =>
                                                    val
                                                        ? val
                                                              .replace(
                                                                  /^stall\s*#?\s*/i,
                                                                  '',
                                                              )
                                                              .trim()
                                                              .toLowerCase()
                                                        : '';

                                                const isSelected =
                                                    (scannedVendor?.target_rental_id &&
                                                        Number(
                                                            scannedVendor.target_rental_id,
                                                        ) === st.rentalId) ||
                                                    (scannedVendor?.target_stall_number &&
                                                        cleanStallName(
                                                            scannedVendor.target_stall_number,
                                                        ) ===
                                                            cleanStallName(
                                                                st.stallNumber,
                                                            ));
                                                return (
                                                    <button
                                                        key={`${st.stallNumber}-${st.rentalId}`}
                                                        type="button"
                                                        onClick={() => {
                                                            setScannedVendor(
                                                                (prev) =>
                                                                    prev
                                                                        ? {
                                                                              ...prev,
                                                                              target_stall_number:
                                                                                  st.stallNumber,
                                                                              target_rental_id:
                                                                                  st.rentalId,
                                                                          }
                                                                        : null,
                                                            );
                                                        }}
                                                        className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                                                            isSelected
                                                                ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs ring-2 ring-indigo-400/40'
                                                                : 'bg-white dark:bg-gray-800/90 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/40 border-indigo-200/80 dark:border-indigo-800/60 text-slate-800 dark:text-slate-200 shadow-2xs'
                                                        }`}
                                                    >
                                                        <div className="min-w-0 pr-2">
                                                            <span className="text-xs font-bold block truncate">
                                                                Stall #
                                                                {st.stallNumber}
                                                            </span>
                                                            <span
                                                                className={`text-[10px] block truncate ${
                                                                    isSelected
                                                                        ? 'text-indigo-100'
                                                                        : 'text-slate-500 dark:text-slate-400'
                                                                }`}
                                                            >
                                                                {st.location ||
                                                                    'Market Stall'}
                                                            </span>
                                                        </div>
                                                        <div className="text-right shrink-0">
                                                            <span
                                                                className={`text-xs font-bold font-mono block ${
                                                                    isSelected
                                                                        ? 'text-white'
                                                                        : 'text-emerald-700 dark:text-emerald-400'
                                                                }`}
                                                            >
                                                                ₱
                                                                {st.amount.toLocaleString()}
                                                            </span>
                                                            <span
                                                                className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded-full ${
                                                                    st.isDeposit
                                                                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300'
                                                                        : st.status ===
                                                                            'completed'
                                                                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
                                                                          : 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300'
                                                                }`}
                                                            >
                                                                {st.isDeposit
                                                                    ? 'Deposit'
                                                                    : st.status}
                                                            </span>
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                            <PaymentTransactionList
                                payments={displayedPayments}
                                loading={isFetchingPayments}
                                hideVendorColumn={true}
                                onPaymentVoided={() => {
                                    if (scannedVendor?.vendor_id) {
                                        fetchVendorPayments(
                                            scannedVendor.vendor_id,
                                            false,
                                            {
                                                target_stall_number:
                                                    scannedVendor.target_stall_number,
                                                target_rental_id:
                                                    scannedVendor.target_rental_id,
                                            },
                                        );
                                    }
                                }}
                                onRecordPayment={handleRecordPayment}
                            />
                        </div>
                    )}

                    {/* Payment Processing Modals */}
                    <ProcessPaymentModal
                        isOpen={processPaymentModalOpen}
                        onClose={() => setProcessPaymentModalOpen(false)}
                        onSubmit={handleRecordPaymentSubmit}
                        payment={paymentToProcess}
                        loading={isSubmitting}
                        serverError={paymentServerError}
                    />

                    <ProcessSecurityDepositModal
                        isOpen={securityDepositModalOpen}
                        onClose={() => setSecurityDepositModalOpen(false)}
                        payment={depositPaymentToProcess}
                        onSuccess={handleSecurityDepositSuccess}
                    />

                    <PaymentSuccessModal
                        isOpen={successModalOpen}
                        onClose={() => setSuccessModalOpen(false)}
                        payment={successPaymentData?.payment || null}
                        amountPaid={successPaymentData?.amountPaid || 0}
                        paymentMethod={
                            successPaymentData?.paymentMethod || 'cash'
                        }
                        paymentDate={successPaymentData?.paymentDate || ''}
                        notes={successPaymentData?.notes}
                        orNumber={successPaymentData?.orNumber}
                        isSecurityDeposit={
                            successPaymentData?.isSecurityDeposit
                        }
                        isOfflineQueued={successPaymentData?.isOfflineQueued}
                        onScanNext={handleRescan}
                    />

                    {/* Fully Paid & Advance Payment Information Modal */}
                    <FullyPaidVendorModal
                        isOpen={isFullyPaidModalOpen}
                        onClose={() => setIsFullyPaidModalOpen(false)}
                        vendorName={
                            resolvedVendorName ||
                            scannedVendor?.vendor_name ||
                            'Vendor'
                        }
                        vendorId={scannedVendor?.vendor_id}
                        payments={displayedPayments}
                        onPayAdvance={() => {
                            setIsFullyPaidModalOpen(false);
                            const target =
                                displayedPayments[0] || vendorPayments[0];
                            if (target) {
                                handleRecordPayment(target);
                            }
                        }}
                        onScanNext={handleRescan}
                    />
                </div>
            </div>
        </>
    );
}

QRCodeScanner.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default QRCodeScanner;
