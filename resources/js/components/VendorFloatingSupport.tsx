import { Link, usePage } from '@inertiajs/react';
import { Archive, CircleHelp, Headphones, Sparkles, X } from 'lucide-react';
import { useState } from 'react';

import type { SharedData } from '@/types';

export default function VendorFloatingSupport() {
    const [isOpen, setIsOpen] = useState(false);
    const { auth } = usePage<SharedData>().props;
    const role = auth?.user?.role;

    if (role !== 'vendor') {
        return null;
    }

    return (
        <div className="md:hidden fixed bottom-18 right-4 z-40 flex flex-col items-end pointer-events-auto select-none">
            {/* Popover Menu - Positioned above and right-aligned with the button */}
            {isOpen && (
                <div className="mb-2.5 w-56 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xl p-2 space-y-1 animate-in fade-in zoom-in-95 origin-bottom-right duration-200">
                    <div className="px-2.5 py-1.5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1">
                            <Sparkles className="size-3 text-blue-500" />
                            Vendor Quick Help
                        </span>
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            aria-label="Close"
                            className="size-5 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        >
                            <X className="size-3" />
                        </button>
                    </div>

                    <Link
                        href="/help"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-blue-600 dark:hover:text-blue-400 transition-colors min-h-[44px]"
                    >
                        <div className="p-1.5 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-lg">
                            <CircleHelp className="size-4" />
                        </div>
                        <div className="flex flex-col min-w-0">
                            <span>Help & FAQs</span>
                            <span className="text-[10px] font-normal text-slate-400">Payment & stall guides</span>
                        </div>
                    </Link>

                    <Link
                        href="/archive"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/60 hover:text-purple-600 dark:hover:text-purple-400 transition-colors min-h-[44px]"
                    >
                        <div className="p-1.5 bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 rounded-lg">
                            <Archive className="size-4" />
                        </div>
                        <div className="flex flex-col min-w-0">
                            <span>Activity Logs</span>
                            <span className="text-[10px] font-normal text-slate-400">Your recent actions</span>
                        </div>
                    </Link>
                </div>
            )}

            {/* Enhanced Floating Action Trigger Button */}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                aria-label={isOpen ? 'Close Support Menu' : 'Open Vendor Support'}
                className={`size-12 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 cursor-pointer min-h-[44px] min-w-[44px] border ${
                    isOpen
                        ? 'bg-slate-900 text-white border-slate-800 dark:bg-slate-800 hover:bg-slate-800 shadow-slate-900/20 scale-95'
                        : 'bg-gradient-to-tr from-blue-600 via-blue-500 to-indigo-600 text-white border-blue-400/40 shadow-blue-500/30 hover:scale-105 active:scale-95'
                }`}
            >
                {isOpen ? (
                    <X className="size-5 transition-transform duration-200" />
                ) : (
                    <Headphones className="size-5 transition-transform duration-200 hover:scale-110" />
                )}
            </button>
        </div>
    );
}
