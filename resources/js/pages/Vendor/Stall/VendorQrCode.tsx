import type { VendorQrCode } from './handlers/type';

interface VendorQrCodeProps {
    qr_code: VendorQrCode['qr_code'];
}

export default function VendorQrCode({ qr_code }: VendorQrCodeProps) {
    return (
        <>
            {/* RIGHT SIDE - QR CODE (30%) */}
            <div className="xl:col-span-3">
                <div className="rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden sticky top-5">
                    {/* HEADER */}
                    <div className="border-b border-slate-200 dark:border-white/10 px-5 py-4 bg-blue-600">
                        <h2 className="text-sm font-semibold text-white">
                            Vendor QR Code
                        </h2>

                        <p className="text-xs text-white/80 mt-1">
                            Use this QR for verification and scanning
                        </p>
                    </div>

                    {/* QR CONTENT */}
                    <div className="p-5 flex flex-col items-center justify-center">
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                            {qr_code ? (
                                <img
                                    src={qr_code}
                                    alt="Vendor QR Code"
                                    className="w-52 h-52 object-contain"
                                />
                            ) : (
                                <div className="w-52 h-52 flex items-center justify-center text-center">
                                    <p className="text-xs text-slate-400">
                                        No QR code available yet.
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="mt-4 text-center">
                            <h3 className="text-sm font-semibold text-slate-800 dark:text-white">
                                Vendor QR
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                Present this QR during verification or inspections.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}