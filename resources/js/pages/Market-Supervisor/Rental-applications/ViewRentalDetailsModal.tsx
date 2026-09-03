import { Store, User } from 'lucide-react';

import { useCallback, useMemo, useState } from 'react';

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

import type { RentalApplication } from './types';
import { StatusPill } from './view-pages/DetailFields';
import { VendorDetails } from './view-pages/VendorDetails';
import { VendorStallDetails } from './view-pages/VendorStallDetails';

interface ViewRentalDetailsModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    application: RentalApplication | null;
}

export function ViewRentalDetailsModal({
    open,
    onOpenChange,
    application,
}: ViewRentalDetailsModalProps) {
    const [activeTab, setActiveTab] = useState<'vendor' | 'stall'>('vendor');

    const fullName = useMemo(() => {
        return [
            application?.vendor.first_name ?? '',
            application?.vendor.last_name ?? '',
        ]
            .filter(Boolean)
            .join(' ');
    }, [application]);

    const initials = useMemo(() => {
        return fullName
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((n) => n[0].toUpperCase())
            .join('');
    }, [fullName]);

    const resetOnClose = useCallback(
        (newOpen: boolean) => {
            onOpenChange(newOpen);
            if (!newOpen) setActiveTab('vendor');
        },
        [onOpenChange],
    );

    const handleTabClick = useCallback((tabKey: 'vendor' | 'stall') => {
        setActiveTab(tabKey);
    }, []);

    const tabs = useMemo(
        () => [
            {
                key: 'vendor' as const,
                label: 'Vendor',
                icon: <User size={11} />,
            },
            {
                key: 'stall' as const,
                label: 'Stall',
                icon: <Store size={11} />,
            },
        ],
        [],
    );

    return (
        <Dialog open={open} onOpenChange={resetOnClose}>
            <DialogContent
                className="
                    !p-0 overflow-hidden border-none shadow-2xl flex flex-col
                    bg-slate-100 dark:bg-slate-950

                    /* Mobile — full screen */
                    !w-screen !max-w-none !h-[100dvh] !rounded-none !translate-x-0 !translate-y-0 !top-0 !left-0

                    /* sm+ — slide up from bottom as sheet */
                    sm:!w-[95vw] sm:!max-w-none sm:!h-[95vh] sm:!rounded-2xl sm:!top-1/2 sm:!left-1/2 sm:!-translate-x-1/2 sm:!-translate-y-1/2

                    /* md+ — regular centered dialog */
                    md:!w-[80vw] md:!max-w-[1240px] md:!h-[90vh]
                "
            >
                {/* ── Header ── */}
                <DialogHeader className="relative overflow-hidden flex-shrink-0 px-4 sm:px-6 md:px-8 py-3 sm:py-4 border-b border-blue-100 dark:border-slate-800 bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_35%)]" />
                    <div className="absolute -top-10 right-0 h-32 w-32 rounded-full bg-white/10 blur-3xl" />
                    <div className="absolute bottom-0 left-10 h-20 w-20 rounded-full bg-cyan-300/10 blur-2xl" />

                    <div className="relative flex items-center justify-between gap-3">
                        {/* Left — Avatar + Application + Status */}
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-xl sm:rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-sm shrink-0">
                                <span className="text-xs sm:text-sm font-semibold text-white">
                                    {initials || '?'}
                                </span>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 min-w-0">
                                <DialogTitle className="text-xs sm:text-sm font-semibold text-white truncate leading-tight">
                                    Rental Application #
                                    {application?.application_id}
                                </DialogTitle>
                                <div className="scale-90 origin-left">
                                    <StatusPill
                                        status={application?.application_status}
                                        reason={application?.rejection_reason}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="flex items-center gap-1 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 p-1 shrink-0">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.key}
                                    onClick={() => handleTabClick(tab.key)}
                                    className={`flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-all duration-200 ${activeTab === tab.key
                                            ? 'bg-white text-blue-700 shadow-sm'
                                            : 'text-blue-100 hover:bg-white/10 hover:text-white'
                                        }`}
                                >
                                    {tab.icon}
                                    <span className="hidden xs:inline sm:inline">
                                        {tab.label}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </DialogHeader>

                {/* ── Scrollable Body ── */}
                <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4 md:p-5">
                    {/* ═══ TAB 1: Vendor Details ═══ */}
                    {activeTab === 'vendor' && (
                        <VendorDetails application={application} />
                    )}

                    {/* ═══ TAB 2: Stall Details ═══ */}
                    {activeTab === 'stall' && (
                        <VendorStallDetails application={application} />
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
