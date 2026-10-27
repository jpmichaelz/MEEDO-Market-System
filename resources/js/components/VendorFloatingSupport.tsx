import { Link, usePage } from '@inertiajs/react';
import {
    Archive,
    CircleHelp,
    FileChartPie,
    Headphones,
    Map,
    PhoneCall,
    Receipt,
    Sparkles,
    Wrench,
    X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

import type { SharedData } from '@/types';

export default function VendorFloatingSupport() {
    const [isOpen, setIsOpen] = useState(false);
    const [showContactModal, setShowContactModal] = useState(false);
    const contactOpenerRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (showContactModal) {
            contactOpenerRef.current = (document.activeElement as HTMLElement) || null;
        } else if (contactOpenerRef.current) {
            contactOpenerRef.current.focus?.();
            contactOpenerRef.current = null;
        }
    }, [showContactModal]);

    const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);
    const [isInteracting, setIsInteracting] = useState(false);

    const popoverRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const dragData = useRef({
        startX: 0,
        startY: 0,
        initialX: 0,
        initialY: 0,
        isDragging: false,
        hasMoved: false,
    });

    const page = usePage<SharedData>();
    const { auth } = page.props;
    const role = auth?.user?.role;
    const navigationBadges = page.props?.navigationBadges || {};

    // Initialize position docked at bottom-right above the mobile navbar
    useEffect(() => {
        const initPosition = () => {
            if (typeof window !== 'undefined') {
                const buttonSize = 40;
                const margin = 14;
                const navBarOffset = 80; // Height of floating island dock + gap
                setCoords({
                    x: Math.max(margin, window.innerWidth - buttonSize - margin),
                    y: Math.max(64, window.innerHeight - buttonSize - navBarOffset),
                });
            }
        };

        initPosition();
        window.addEventListener('resize', initPosition);
        return () => window.removeEventListener('resize', initPosition);
    }, []);

    // Close on outside click or escape key
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                popoverRef.current &&
                !popoverRef.current.contains(e.target as Node) &&
                buttonRef.current &&
                !buttonRef.current.contains(e.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setIsOpen(false);
                setShowContactModal(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            document.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    if (!role || !coords) {
        return null;
    }

    const ticketBadgeCount = Number(navigationBadges['maintenanceTickets'] || 0);

    // Pointer drag handlers (touch & mouse)
    const handlePointerDown = (e: React.PointerEvent) => {
        dragData.current = {
            startX: e.clientX,
            startY: e.clientY,
            initialX: coords.x,
            initialY: coords.y,
            isDragging: true,
            hasMoved: false,
        };
        setIsInteracting(true);
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (!dragData.current.isDragging) return;

        const deltaX = e.clientX - dragData.current.startX;
        const deltaY = e.clientY - dragData.current.startY;

        if (Math.hypot(deltaX, deltaY) > 6) {
            dragData.current.hasMoved = true;
            if (isOpen) {
                setIsOpen(false);
            }
        }

        const buttonSize = 40;
        const minX = 10;
        const maxX = window.innerWidth - buttonSize - 10;
        const minY = 64; // Below top header
        const maxY = window.innerHeight - buttonSize - 70; // Above bottom nav

        const nextX = Math.max(minX, Math.min(maxX, dragData.current.initialX + deltaX));
        const nextY = Math.max(minY, Math.min(maxY, dragData.current.initialY + deltaY));

        setCoords({ x: nextX, y: nextY });
    };

    const handlePointerUp = (e: React.PointerEvent) => {
        if (!dragData.current.isDragging) return;
        dragData.current.isDragging = false;
        setIsInteracting(false);

        try {
            (e.target as HTMLElement).releasePointerCapture(e.pointerId);
        } catch {}

        // Snap smoothly to nearest screen edge (left or right)
        const buttonSize = 40;
        const snapLeft = 12;
        const snapRight = window.innerWidth - buttonSize - 12;
        const targetX = coords.x < window.innerWidth / 2 ? snapLeft : snapRight;

        setCoords((prev) => (prev ? { ...prev, x: targetX } : null));
    };

    const handleButtonClick = () => {
        // Only toggle if user didn't drag the button
        if (!dragData.current.hasMoved) {
            setIsOpen((prev) => !prev);
        }
    };

    // Role-specific help configuration
    const getRoleConfig = () => {
        switch (role) {
            case 'revenue_clerk_collector':
                return {
                    title: 'Collector Help',
                    badge: 'Collection Desk',
                    guideLabel: 'Collector Guide',
                    guideDesc: 'Receipt issuance & collections',
                    guideHref: '/help',
                    actionLabel: 'Payment Ledgers',
                    actionDesc: 'Search stall dues',
                    actionHref: '/rcc/payments-history',
                    actionIcon: Receipt,
                };
            case 'market_supervisor':
                return {
                    title: 'Supervisor Help',
                    badge: 'Operations Desk',
                    guideLabel: 'Supervisor SOP',
                    guideDesc: 'Approvals & terminations',
                    guideHref: '/help',
                    actionLabel: 'Stall Mapping',
                    actionDesc: 'Floor plan inspection',
                    actionHref: '/market-supervisor/stall-mapping',
                    actionIcon: Map,
                };
            case 'head':
                return {
                    title: 'Executive Help',
                    badge: 'Administration',
                    guideLabel: 'Admin Guidelines',
                    guideDesc: 'Policies & compliance',
                    guideHref: '/help',
                    actionLabel: 'Revenue Reports',
                    actionDesc: 'Collection summaries',
                    actionHref: '/head/reports',
                    actionIcon: FileChartPie,
                };
            case 'vendor':
            default:
                return {
                    title: 'Vendor Help',
                    badge: 'Stallholder Desk',
                    guideLabel: 'Vendor FAQs',
                    guideDesc: 'Stalls, bills & dues',
                    guideHref: '/help',
                    actionLabel: 'Report Issue',
                    actionDesc: 'Maintenance ticket',
                    actionHref: '/vendor/maintenance-tickets',
                    actionIcon: Wrench,
                    actionBadge: ticketBadgeCount,
                };
        }
    };

    const config = getRoleConfig();
    const ActionIcon = config.actionIcon;

    const isDockedLeft = coords.x < window.innerWidth / 2;
    // If button is dragged into top 40% of screen, open popover downwards; otherwise open upwards
    const openDownwards = coords.y < (typeof window !== 'undefined' ? window.innerHeight * 0.45 : 300);

    return (
        <>
            {/* Dismiss overlay when open to prevent clicks underneath and dismiss on tap */}
            {isOpen && (
                <div
                    className="md:hidden fixed inset-0 z-40 bg-slate-950/40 dark:bg-slate-950/60 animate-in fade-in duration-150"
                    onClick={() => setIsOpen(false)}
                />
            )}

            <div
                style={{
                    left: `${coords.x}px`,
                    top: `${coords.y}px`,
                }}
                className={`md:hidden fixed z-40 flex flex-col pointer-events-auto select-none ${
                    isInteracting ? 'transition-none' : 'transition-[left,top] duration-200 ease-out'
                }`}
            >
                {/* Compact Popover Menu with collision avoidance */}
                {isOpen && (
                    <div
                        ref={popoverRef}
                        style={{
                            ...(openDownwards ? { top: '48px' } : { bottom: '48px' }),
                            ...(isDockedLeft
                                ? { left: 0 }
                                : { right: 0 }),
                        }}
                        className={`absolute w-56 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-[0_12px_36px_rgba(0,0,0,0.22)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.7)] p-2 space-y-1 animate-in fade-in zoom-in-95 duration-150 ${
                            openDownwards
                                ? isDockedLeft
                                    ? 'origin-top-left'
                                    : 'origin-top-right'
                                : isDockedLeft
                                  ? 'origin-bottom-left'
                                  : 'origin-bottom-right'
                        }`}
                    >
                        {/* Header with Title & Close */}
                        <div className="px-1.5 py-1 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                            <div className="flex flex-col min-w-0">
                                <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1">
                                    <Sparkles className="size-2.5 text-blue-500" />
                                    {config.title}
                                </span>
                                <span className="text-[8.5px] text-slate-400 dark:text-slate-500 font-medium">
                                    {config.badge}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                aria-label="Close"
                                className="size-5 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                                <X className="size-3" />
                            </button>
                        </div>

                        {/* 1. Primary Role Help Guide Link */}
                        <Link
                            href={config.guideHref}
                            onClick={() => setIsOpen(false)}
                            className="flex items-center gap-2 p-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-blue-600 dark:hover:text-blue-400 active:bg-blue-100 dark:active:bg-blue-900/80 transition-colors min-h-[38px]"
                        >
                            <div className="size-7 rounded-lg bg-blue-100/80 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-200/50 dark:border-blue-800/40">
                                <CircleHelp className="size-3.5" />
                            </div>
                            <div className="flex flex-col min-w-0 leading-tight">
                                <span className="text-[11px] truncate">{config.guideLabel}</span>
                                <span className="text-[9px] font-normal text-slate-400 dark:text-slate-500 truncate">
                                    {config.guideDesc}
                                </span>
                            </div>
                        </Link>

                        {/* 2. Role-Specific High Priority Quick Action */}
                        <Link
                            href={config.actionHref}
                            onClick={() => setIsOpen(false)}
                            className="flex items-center justify-between p-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:text-emerald-600 dark:hover:text-emerald-400 active:bg-emerald-100 dark:active:bg-emerald-900/80 transition-colors min-h-[38px]"
                        >
                            <div className="flex items-center gap-2 min-w-0">
                                <div className="size-7 rounded-lg bg-emerald-100/80 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-200/50 dark:border-emerald-800/40">
                                    <ActionIcon className="size-3.5" />
                                </div>
                                <div className="flex flex-col min-w-0 leading-tight">
                                    <span className="text-[11px] truncate">{config.actionLabel}</span>
                                    <span className="text-[9px] font-normal text-slate-400 dark:text-slate-500 truncate">
                                        {config.actionDesc}
                                    </span>
                                </div>
                            </div>
                            {config.actionBadge && config.actionBadge > 0 ? (
                                <span className="px-1.5 py-0.2 rounded-full text-[8.5px] font-extrabold bg-amber-500 text-white ring-1 ring-white dark:ring-slate-900">
                                    {config.actionBadge}
                                </span>
                            ) : null}
                        </Link>

                        {/* 3. Activity & Audit Logs Link */}
                        <Link
                            href="/archive"
                            onClick={() => setIsOpen(false)}
                            className="flex items-center gap-2 p-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/60 hover:text-purple-600 dark:hover:text-purple-400 active:bg-purple-100 dark:active:bg-purple-900/80 transition-colors min-h-[38px]"
                        >
                            <div className="size-7 rounded-lg bg-purple-100/80 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 border border-purple-200/50 dark:border-purple-800/40">
                                <Archive className="size-3.5" />
                            </div>
                            <div className="flex flex-col min-w-0 leading-tight">
                                <span className="text-[11px]">Activity Logs</span>
                                <span className="text-[9px] font-normal text-slate-400 dark:text-slate-500">
                                    Recent history
                                </span>
                            </div>
                        </Link>

                        {/* 4. MEEDO Office Hotline & Contact Trigger */}
                        <button
                            type="button"
                            onClick={() => {
                                setIsOpen(false);
                                setShowContactModal(true);
                            }}
                            className="w-full flex items-center justify-between p-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors min-h-[38px] cursor-pointer"
                        >
                            <div className="flex items-center gap-2 min-w-0">
                                <div className="size-7 rounded-lg bg-amber-100/80 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-200/50 dark:border-amber-800/40">
                                    <PhoneCall className="size-3.5" />
                                </div>
                                <div className="flex flex-col text-left min-w-0 leading-tight">
                                    <span className="text-[11px]">MEEDO Hotline</span>
                                    <span className="text-[9px] font-normal text-slate-400 dark:text-slate-500">
                                        Market Admin
                                    </span>
                                </div>
                            </div>
                            <span className="text-[8.5px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300">
                                Call
                            </span>
                        </button>
                    </div>
                )}

                {/* Compact Draggable Floating Action Trigger Button */}
                <button
                    ref={buttonRef}
                    type="button"
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onClick={handleButtonClick}
                    aria-label={isOpen ? 'Close Support Menu' : 'Open Quick Help & Support'}
                    className={`size-10 rounded-full shadow-[0_4px_16px_rgba(37,99,235,0.35)] dark:shadow-[0_4px_20px_rgba(37,99,235,0.5)] flex items-center justify-center cursor-grab active:cursor-grabbing border-2 border-white dark:border-slate-900 touch-none ${
                        isOpen
                            ? 'bg-slate-900 text-white dark:bg-slate-800 scale-95'
                            : 'bg-gradient-to-tr from-blue-600 via-indigo-600 to-blue-500 text-white hover:scale-105 active:scale-95'
                    }`}
                >
                    {isOpen ? (
                        <X className="size-4.5 transition-transform duration-200" />
                    ) : (
                        <Headphones className="size-4.5 transition-transform duration-200" />
                    )}
                </button>
            </div>

            {/* Compact MEEDO Office Hotline Modal */}
            {showContactModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 animate-in fade-in duration-150"
                    onClick={() => setShowContactModal(false)}
                >
                    <div
                        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-xs w-full p-4.5 space-y-3.5 animate-in zoom-in-95 duration-200"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="size-8 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                                    <PhoneCall className="size-4.5" />
                                </div>
                                <div>
                                    <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                                        MEEDO Office
                                    </h3>
                                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                        Municipality of Balingasag
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowContactModal(false)}
                                className="size-6 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                            >
                                <X className="size-3.5" />
                            </button>
                        </div>

                        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2.5 space-y-2 border border-slate-100 dark:border-slate-800 text-[11px]">
                            <div>
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                                    Location
                                </span>
                                <p className="font-semibold text-slate-800 dark:text-slate-200 leading-tight">
                                    2nd Floor, MEEDO Admin Office, Balingasag Public Market
                                </p>
                            </div>
                            <div>
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                                    Hours
                                </span>
                                <p className="font-semibold text-slate-800 dark:text-slate-200">
                                    Mon – Fri: 8:00 AM – 5:00 PM
                                </p>
                            </div>
                            <div>
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                                    Hotline
                                </span>
                                <p className="font-semibold text-blue-600 dark:text-blue-400">
                                    (088) 323-1234
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <a
                                href="tel:0883231234"
                                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-colors min-h-[38px]"
                            >
                                <PhoneCall className="size-3.5" />
                                Call Office
                            </a>
                            <button
                                type="button"
                                onClick={() => setShowContactModal(false)}
                                className="py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors min-h-[38px]"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
