import { useEffect, useMemo, useRef, useState } from 'react';
import type { Stall } from '../../types';

interface StallSearchFilterProps {
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    stalls?: Stall[];
    selectedStall?: string;
    onSelectStall?: (stall: Stall) => void;
    occupiedStalls?: string[];
}

export default function StallSearchFilter({
    searchQuery,
    setSearchQuery,
    stalls = [],
    selectedStall,
    onSelectStall,
    occupiedStalls = [],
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

    // Filter available stalls
    const availableStalls = useMemo(() => {
        if (!stalls || stalls.length === 0) return [];
        const occupiedSet = new Set(occupiedStalls);
        return stalls.filter((stall) => {
            const isOccupied =
                stall.status === 'occupied' ||
                stall.occupied === true ||
                occupiedSet.has(stall.svg_cell_id || '') ||
                occupiedSet.has(stall.stall_number || '') ||
                occupiedSet.has(stall.id.toString());
            return (
                !isOccupied && (stall.status === 'available' || !stall.status)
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
            return (
                num.includes(query) ||
                name.includes(query) ||
                est.includes(query) ||
                cat.includes(query)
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
            className="relative w-full sm:flex-1 sm:min-w-[180px] md:min-w-[210px]"
        >
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
                    <svg
                        className="h-4 w-4"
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
                    className="w-full pl-9 pr-8 py-2 h-10 sm:h-9 bg-white dark:bg-gray-800 border border-gray-300/80 dark:border-gray-600/80 text-gray-900 dark:text-gray-100 text-xs sm:text-sm font-medium rounded-lg shadow-xs focus:ring-2 focus:ring-blue-500/80 focus:border-blue-500 transition-all duration-200"
                />
                {searchQuery ? (
                    <button
                        type="button"
                        onClick={() => {
                            setSearchQuery('');
                            setIsOpen(true);
                        }}
                        className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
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
                    <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-gray-400">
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
                <div className="absolute top-full left-0 right-0 mt-1.5 z-50 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl overflow-hidden max-h-72 overflow-y-auto animate-in fade-in slide-in-from-top-1 duration-150">
                    {/* Header */}
                    <div className="px-3 py-2 bg-gray-50/90 dark:bg-gray-900/90 border-b border-gray-100 dark:border-gray-700/80 flex items-center justify-between sticky top-0 z-10 backdrop-blur-xs">
                        <span className="text-[11px] font-semibold tracking-wide uppercase text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            Available Stalls
                        </span>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60">
                            {filteredAvailableStalls.length} found
                        </span>
                    </div>

                    {/* Stall List */}
                    {filteredAvailableStalls.length > 0 ? (
                        <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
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
                                        className={`w-full text-left px-3 py-2.5 flex items-center justify-between transition-colors ${
                                            isCurrentSelected
                                                ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-900 dark:text-blue-100 font-medium'
                                                : 'hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-800 dark:text-gray-200'
                                        }`}
                                    >
                                        <div className="flex flex-col min-w-0 pr-2">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-xs sm:text-sm truncate">
                                                    {stall.stall_number ||
                                                        stall.name ||
                                                        `Stall ${stall.id}`}
                                                </span>
                                                {isCurrentSelected && (
                                                    <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-blue-600 text-white">
                                                        Selected
                                                    </span>
                                                )}
                                            </div>
                                            {stall.establishment && (
                                                <span className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                                                    {formatEstablishment(
                                                        stall.establishment,
                                                    )}
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                            {stall.rental_rate !==
                                                undefined && (
                                                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                                    {formatPrice(
                                                        stall.rental_rate,
                                                    )}
                                                </span>
                                            )}
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/80">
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
                                className="w-8 h-8 mx-auto text-gray-300 dark:text-gray-600 mb-2"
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
                            <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                No available stalls found
                            </p>
                            {searchQuery && (
                                <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5 truncate">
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
