import { Html5Qrcode } from 'html5-qrcode';
import {
    AlertTriangle,
    Camera,
    Flashlight,
    FlipHorizontal,
    Loader2,
    Maximize2,
    QrCode,
    RefreshCw,
    Search,
    X,
} from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useNotificationSound } from '@/hooks/useNotificationSounds';
import { triggerInstantScanFeedback } from '@/utils/scanFeedback';
import { parseVendorQr } from '../handler/QRcodeHandler';

interface QuickScanModalProps {
    isOpen: boolean;
    onClose: () => void;
    onVendorFound: (
        vendorId: string | number,
        targetStall?: string,
        targetRentalId?: number,
    ) => void;
}

export default function QuickScanModal({
    isOpen,
    onClose,
    onVendorFound,
}: QuickScanModalProps) {
    const playNotificationSound = useNotificationSound();
    const playNotificationSoundRef = useRef(playNotificationSound);

    useEffect(() => {
        playNotificationSoundRef.current = playNotificationSound;
    }, [playNotificationSound]);

    const [status, setStatus] = useState<
        'idle' | 'starting' | 'scanning' | 'found'
    >('idle');
    const [error, setError] = useState<string | null>(null);
    const [facingMode, setFacingMode] = useState<'environment' | 'user'>(
        'environment',
    );
    const [isTorchOn, setIsTorchOn] = useState(false);
    const [torchSupported, setTorchSupported] = useState(false);
    const [manualInput, setManualInput] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    const scannerRef = useRef<Html5Qrcode | null>(null);
    const isProcessingRef = useRef<boolean>(false);
    const lastInvalidQrRef = useRef<string | null>(null);
    const activeSessionRef = useRef<number>(0);

    const toggleTorch = async () => {
        try {
            const video = document.querySelector(
                '#quick-qr-reader video',
            ) as HTMLVideoElement | null;
            const stream = video?.srcObject as MediaStream | null;
            const track = stream?.getVideoTracks()[0];
            if (!track) return;
            const next = !isTorchOn;
            // @ts-expect-error torch advanced constraint
            await track.applyConstraints({ advanced: [{ torch: next }] });
            setIsTorchOn(next);
        } catch {
            toast.error('Torch not supported on this device/camera.');
        }
    };

    const checkTorchSupport = () => {
        try {
            const video = document.querySelector(
                '#quick-qr-reader video',
            ) as HTMLVideoElement | null;
            const stream = video?.srcObject as MediaStream | null;
            const track = stream?.getVideoTracks()[0];
            if (track) {
                const trackWithCaps = track as MediaStreamTrack & {
                    getCapabilities?: () => MediaTrackCapabilities;
                };
                const capabilities = typeof trackWithCaps.getCapabilities === 'function'
                    ? trackWithCaps.getCapabilities()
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

    const stopScanner = useCallback(async () => {
        setIsTorchOn(false);
        if (scannerRef.current) {
            const scanner = scannerRef.current;
            scannerRef.current = null;
            if (scanner.isScanning) {
                try {
                    await scanner.stop();
                } catch {
                    /* ignore stop errors during cleanup */
                }
            }
            try {
                scanner.clear();
            } catch {
                /* ignore clear errors during cleanup */
            }
        }
    }, []);

    const startScanner = useCallback(async () => {
        const sessionId = ++activeSessionRef.current;
        isProcessingRef.current = false;
        setError(null);
        setStatus('starting');

        await stopScanner();

        // Check if session changed or modal closed
        if (sessionId !== activeSessionRef.current) return;

        try {
            const scanner = new Html5Qrcode('quick-qr-reader');
            scannerRef.current = scanner;

            const qrCodeSuccessCallback = (decodedText: string) => {
                if (isProcessingRef.current) return;

                const payload = parseVendorQr(decodedText);
                if (!payload) {
                    if (lastInvalidQrRef.current !== decodedText) {
                        lastInvalidQrRef.current = decodedText;
                        setError(
                            'Unrecognized QR code. Please scan a valid MEEDO vendor pass.',
                        );
                    }
                    return;
                }

                isProcessingRef.current = true;
                lastInvalidQrRef.current = null;
                setStatus('found');

                playNotificationSoundRef.current();
                triggerInstantScanFeedback();

                stopScanner().catch(() => {});
                onClose();
                onVendorFound(
                    payload.vendor_id,
                    payload.target_stall_number,
                    payload.target_rental_id,
                );
            };

            await scanner.start(
                { facingMode },
                {
                    fps: 10,
                    qrbox: { width: 220, height: 220 },
                    aspectRatio: 1.0,
                },
                qrCodeSuccessCallback,
                () => {},
            );

            if (sessionId === activeSessionRef.current) {
                setStatus('scanning');
                setTimeout(checkTorchSupport, 500);
            } else {
                await scanner.stop().catch(() => {});
                try {
                    scanner.clear();
                } catch {
                    /* ignore clear errors */
                }
            }
        } catch (err) {
            if (sessionId !== activeSessionRef.current) return;
            setStatus('idle');
            const msg =
                err instanceof Error
                    ? err.message
                    : 'Camera access permission denied or unavailable.';
            setError(msg);
        }
    }, [facingMode, stopScanner, onClose, onVendorFound]);

    useEffect(() => {
        if (isOpen) {
            const timer = setTimeout(() => {
                startScanner();
            }, 200);
            return () => {
                clearTimeout(timer);
                stopScanner();
            };
        } else {
            stopScanner();
        }
    }, [isOpen, startScanner, stopScanner]);

    const handleManualSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = manualInput.trim();
        if (!trimmed) return;

        setIsSearching(true);
        stopScanner().catch(() => {});
        onClose();
        onVendorFound(trimmed);
    };

    if (!isOpen) return null;

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent
                showCloseButton={false}
                className="max-w-md w-[calc(100vw-2rem)] bg-white dark:bg-[#11141F] text-slate-900 dark:text-white p-0 overflow-hidden rounded-3xl border border-emerald-300 dark:border-emerald-800/60 shadow-2xl"
            >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-emerald-50/80 via-white to-teal-50/60 dark:from-emerald-950/40 dark:via-gray-900 dark:to-teal-950/20">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-emerald-600 text-white shadow-2xs">
                            <QrCode className="w-5 h-5" />
                        </div>
                        <div>
                            <DialogTitle className="text-sm font-bold text-gray-900 dark:text-white">
                                Quick QR Scanner
                            </DialogTitle>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                                Point camera at vendor or stall QR code
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                onClose();
                                window.location.href =
                                    '/rcc/payment-transaction/scan-qr';
                            }}
                            title="Open Fullscreen Scanner"
                            className="h-8 w-8 p-0 rounded-xl text-gray-500 hover:text-gray-900 dark:hover:text-white"
                        >
                            <Maximize2 className="w-4 h-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onClose}
                            className="h-8 w-8 p-0 rounded-xl text-gray-500 hover:text-gray-900 dark:hover:text-white"
                        >
                            <X className="w-4 h-4" />
                        </Button>
                    </div>
                </div>

                {/* Viewfinder Area */}
                <div className="relative bg-black w-full h-[300px] overflow-hidden">
                    <div
                        id="quick-qr-reader"
                        className="h-full w-full [&_video]:w-full [&_video]:h-full [&_video]:object-cover"
                    />

                    {/* Laser / Corner Reticle */}
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <div className="relative h-[200px] w-[200px] rounded-2xl border border-white/30">
                            <span className="absolute -top-0.5 -left-0.5 h-6 w-6 border-t-3 border-l-3 border-emerald-500 rounded-tl-lg" />
                            <span className="absolute -top-0.5 -right-0.5 h-6 w-6 border-t-3 border-r-3 border-emerald-500 rounded-tr-lg" />
                            <span className="absolute -bottom-0.5 -left-0.5 h-6 w-6 border-b-3 border-l-3 border-emerald-500 rounded-bl-lg" />
                            <span className="absolute -bottom-0.5 -right-0.5 h-6 w-6 border-b-3 border-r-3 border-emerald-500 rounded-br-lg" />

                            {status === 'scanning' && (
                                <div className="absolute inset-0 rounded-2xl border-2 border-emerald-500/40 shadow-[0_0_25px_rgba(16,185,129,0.3)] animate-pulse" />
                            )}
                        </div>
                    </div>

                    {/* Camera Controls Overlay */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-auto">
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() =>
                                    setFacingMode((prev) =>
                                        prev === 'environment'
                                            ? 'user'
                                            : 'environment',
                                    )
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-black/60 hover:bg-black/80 text-white text-[11px] font-semibold flex items-center gap-1 backdrop-blur-xs border border-white/20 transition-all cursor-pointer"
                            >
                                <FlipHorizontal className="w-3.5 h-3.5" />
                                <span>Flip Cam</span>
                            </button>
                            {torchSupported && (
                                <button
                                    type="button"
                                    onClick={toggleTorch}
                                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 backdrop-blur-xs border transition-all cursor-pointer ${
                                        isTorchOn
                                            ? 'bg-amber-500 text-white border-amber-400'
                                            : 'bg-black/60 hover:bg-black/80 text-white border-white/20'
                                    }`}
                                >
                                    <Flashlight className="w-3.5 h-3.5" />
                                    <span>
                                        {isTorchOn ? 'Torch On' : 'Torch'}
                                    </span>
                                </button>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => startScanner()}
                            className="p-1.5 rounded-lg bg-black/60 hover:bg-black/80 text-white backdrop-blur-xs border border-white/20 transition-all cursor-pointer"
                            title="Restart Camera"
                        >
                            <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    {/* Idle or Error State */}
                    {status !== 'scanning' && status !== 'found' && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 p-4 text-center backdrop-blur-xs space-y-2">
                            {status === 'starting' ? (
                                <>
                                    <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
                                    <p className="text-xs text-white/80">
                                        Opening camera feed...
                                    </p>
                                </>
                            ) : (
                                <>
                                    <AlertTriangle className="w-6 h-6 text-amber-400" />
                                    <p className="text-xs text-white/80 max-w-xs">
                                        {error || 'Camera feed stopped.'}
                                    </p>
                                    <Button
                                        size="sm"
                                        onClick={() => startScanner()}
                                        className="h-8 px-3 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl mt-1"
                                    >
                                        <Camera className="w-3.5 h-3.5 mr-1" />
                                        Retry Camera
                                    </Button>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* Manual Fallback Footer */}
                <div className="p-4 bg-gray-50/80 dark:bg-gray-900/60 border-t border-gray-100 dark:border-gray-800 space-y-2.5">
                    <form onSubmit={handleManualSubmit} className="flex gap-2">
                        <div className="relative flex-1">
                            <label htmlFor="quick-scan-manual-input" className="sr-only">
                                Search stall or vendor name
                            </label>
                            <Input
                                id="quick-scan-manual-input"
                                type="text"
                                value={manualInput}
                                onChange={(e) => setManualInput(e.target.value)}
                                placeholder="Stall # (e.g. 14) or Vendor Name..."
                                aria-label="Search stall or vendor name"
                                className="h-9 text-xs pl-8 pr-3 rounded-xl bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                            />
                            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                        <Button
                            type="submit"
                            disabled={!manualInput.trim() || isSearching}
                            className="h-9 px-3.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl cursor-pointer shrink-0"
                        >
                            {isSearching ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                                'Find'
                            )}
                        </Button>
                    </form>
                    <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400">
                        <span>
                            Wet / unreadable QR pass? Type stall # above.
                        </span>
                        <kbd className="hidden sm:inline-block px-1.5 py-0.2 rounded bg-gray-200 dark:bg-gray-800 font-mono text-[10px]">
                            Alt + Q
                        </kbd>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
