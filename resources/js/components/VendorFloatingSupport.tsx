import { Link, usePage } from '@inertiajs/react';
import { Archive, CircleHelp, Headphones, X } from 'lucide-react';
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
        <div className="md:hidden fixed bottom-20 right-4 z-40 flex flex-col items-end">
            {/* Popover Menu - Positioned above and right-aligned with the button */}
            {isOpen && (
                <div className="mb-2 w-52 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-2 space-y-1 animate-in fade-in zoom-in-95 origin-bottom-right duration-200">
                    <div className="px-2.5 py-1.5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                            Support & Logs
                        </span>
                    </div>

                    <Link
                        href="/help"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-blue-600 transition-colors min-h-[44px]"
                    >
                        <div className="p-1.5 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-lg">
                            <CircleHelp className="w-4 h-4" />
                        </div>
                        Help & Support
                    </Link>

                    <Link
                        href="/archive"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-blue-600 transition-colors min-h-[44px]"
                    >
                        <div className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg">
                            <Archive className="w-4 h-4" />
                        </div>
                        Activity Logs
                    </Link>
                </div>
            )}

            {/* Floating Action Trigger Button */}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                aria-label={isOpen ? 'Close Support Menu' : 'Open Support Menu'}
                className={`w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 cursor-pointer min-h-[44px] min-w-[44px] border ${
                    isOpen
                        ? 'bg-slate-900 text-white border-slate-800 dark:bg-slate-800 hover:bg-slate-800 shadow-slate-900/20'
                        : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-500/30 hover:scale-105 shadow-blue-500/25'
                }`}
            >
                {isOpen ? (
                    <X className="w-5 h-5 transition-transform" />
                ) : (
                    <Headphones className="w-5 h-5 animate-pulse" />
                )}
            </button>
        </div>
    );
}
