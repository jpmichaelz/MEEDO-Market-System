import { useEffect, useMemo, useRef, useState } from 'react';
import type { Stall } from '../../types';

interface StallSearchFilterProps {
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    stalls?: Stall[];
    selectedStall?: string;
    onSelectStall?: (stall: Stall) => void;
    occupiedStalls?: string[];
    className?: string;
}

export default function StallSearchFilter({
    searchQuery,
    setSearchQuery,
    stalls = [],
    selectedStall,
    onSelectStall,
    occupiedStalls = [],
    className = '',
}: StallSearchFilterProps) {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Format establishment names (e.g. public_gymnasium -> Public Gymnasium)
    const formatEstablishment = (est?: string) => {
        if (!est) return '';
        return est
            .replace(/_/g, ' ')
            .replace(/\b\w/g, (l: string) => l.toUpperCase());
    };

    // Format currency (e.g. 1500 -> ₱1,500)
    const formatPrice = (rate?: number | string) => {
        if (rate === undefined || rate === null || rate === '') return '';
        if (typeof rate === 'number') return `₱${rate.toLocaleString()}`;
        if (typeof rate === 'string' && rate.startsWith('₱')) return rate;
        const num = Number(rate);
        return isNaN(num) ? String(rate) : `₱${num.toLocaleString()}`;
    };

    // Filter available stalls for the currently passed stalls
    const availableStalls = useMemo(() => {
        if (!stalls || stalls.length === 0) return [];
        const occupiedSet = new Set(occupiedStalls);
        return stalls.filter((stall) => {
            const status = (stall.status || '').toLowerCase();
            const isOccupied =
                status === 'occupied' ||
                status === 'under_maintenance' ||
                stall.occupied === true ||
                occupiedSet.has(stall.svg_cell_id || '') ||
                occupiedSet.has(stall.stall_number || '') ||
                occupiedSet.has(stall.id.toString());
            return (
                !isOccupied && (status === 'available' || status === 'vacant' || !status)
            );
        });
    }, [stalls, occupiedStalls]);

    // Filter available stalls matching search query
    const filteredAvailableStalls = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return availableStalls;
        return availableStalls.filter((stall) => {
            const num = (stall.stall_number || '').toLowerCase();
            const name = (stall.name || '').toLowerCase();
            const est = (stall.establishment || '').toLowerCase();
            const cat = (stall.category || '').toLowerCase();
            const sec = (stall.section_name || '').toLowerCase();
            return (
                num.includes(query) ||
                name.includes(query) ||
                est.includes(query) ||
                cat.includes(query) ||
                sec.includes(query)
            );
        });
    }, [availableStalls, searchQuery]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                wrapperRef.current &&
                !wrapperRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Close on Escape key
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Escape') {
            setIsOpen(false);
        }
    };

    const handleSelect = (stall: Stall) => {
        const stallNum =
            stall.stall_number || stall.name || stall.id.toString();
        setSearchQuery(stallNum);
        onSelectStall?.(stall);
        setIsOpen(false);
    };

    return (
        <div
            ref={wrapperRef}
            className={`relative ${className || 'w-auto min-w-[150px] sm:min-w-[190px]'}`}
        >
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                    <svg
                        className="h-3.5 w-3.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                    </svg>
                </div>
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    onKeyDown={handleKeyDown}
                    placeholder="Search available stalls..."
                    className="w-full pl-8 pr-7 py-1.5 h-8.5 sm:h-9 bg-slate-100/90 dark:bg-slate-800/90 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 border border-slate-200/80 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 text-xs font-bold rounded-xl focus:ring-2 focus:ring-blue-500/80 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-all duration-200 placeholder:text-slate-400 placeholder:font-medium truncate"
                />
                {searchQuery ? (
                    <button
                        type="button"
                        onClick={() => {
                            setSearchQuery('');
                            setIsOpen(true);
                        }}
                        className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                        title="Clear search"
                    >
                        <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                ) : (
                    <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-slate-400">
                        <svg
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                isOpen ? 'rotate-180' : ''
                            }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 9l-7 7-7-7"
                            />
                        </svg>
                    </div>
                )}
            </div>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute top-full left-0 sm:left-auto sm:right-0 mt-2 z-50 w-[290px] sm:w-[340px] md:w-[380px] bg-white dark:bg-[#111622] border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden max-h-80 overflow-y-auto animate-in fade-in slide-in-from-top-1 duration-150 backdrop-blur-2xl">
                    {/* Header */}
                    <div className="px-3.5 py-2 bg-slate-50/90 dark:bg-slate-900/90 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between sticky top-0 z-10 backdrop-blur-xs">
                        <span className="text-[11px] font-bold tracking-wide uppercase text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            Available Stalls
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60">
                            {filteredAvailableStalls.length} found
                        </span>
                    </div>

                    {/* Stall List */}
                    {filteredAvailableStalls.length > 0 ? (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                            {filteredAvailableStalls.map((stall) => {
                                const stallIdentifier =
                                    stall.stall_number ||
                                    stall.svg_cell_id ||
                                    stall.id.toString();
                                const isCurrentSelected =
                                    selectedStall === stallIdentifier ||
                                    selectedStall === stall.stall_number ||
                                    selectedStall === stall.svg_cell_id ||
                                    selectedStall === stall.id.toString();

                                return (
                                    <button
                                        key={stall.id || stallIdentifier}
                                        type="button"
                                        onClick={() => handleSelect(stall)}
                                        className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between transition-colors cursor-pointer ${
                                            isCurrentSelected
                                                ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-900 dark:text-blue-100 font-bold'
                                                : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                                        }`}
                                    >
                                        <div className="flex flex-col min-w-0 pr-2">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-xs sm:text-sm truncate">
                                                    {stall.stall_number ||
                                                        stall.name ||
                                                        `Stall ${stall.id}`}
                                                </span>
                                                {isCurrentSelected && (
                                                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-blue-600 text-white">
                                                        Selected
                                                    </span>
                                                )}
                                            </div>
                                            {(stall.section_name || stall.category || stall.establishment) && (
                                                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                                                    {stall.section_name || stall.category || formatEstablishment(stall.establishment)}
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                            {stall.rental_rate !==
                                                undefined && (
                                                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                                    {formatPrice(
                                                        stall.rental_rate,
                                                    )}
                                                </span>
                                            )}
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/80">
                                                Available
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="p-5 text-center">
                            <svg
                                className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-2"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                />
                            </svg>
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                No available stalls found
                            </p>
                            {searchQuery && (
                                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 truncate">
                                    No matches for "{searchQuery}"
                                </p>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

