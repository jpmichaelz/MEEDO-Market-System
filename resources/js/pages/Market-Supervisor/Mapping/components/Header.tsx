import { Link } from '@inertiajs/react';
import { ArrowLeft, Edit, Layers, PlusCircle, X } from 'lucide-react';
import { memo } from 'react';
import type { Section } from '../types';
import EstablishmentFilter from './EstablishmentFilter';
import MapLegendPopover from './MapLegendPopover';
import StallSearchFilter from './StallSearchFilter';

interface HeaderProps {
    isBulkEditMode: boolean;
    selectedStalls: Set<string>;
    selectedEstablishment: string;
    setSelectedEstablishment: (value: string) => void;
    availableEstablishments: string[];
    toggleBulkEditMode: () => void;
    clearBulkSelection: () => void;
    setIsBulkEditModalOpen: (open: boolean) => void;
    setIsAssignStallsModalOpen?: (open: boolean) => void;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    sections?: Section[];
    selectedSectionId?: number | null;
    setSelectedSectionId?: (id: number | null) => void;
}

function Header({
    isBulkEditMode,
    selectedStalls,
    selectedEstablishment,
    setSelectedEstablishment,
    availableEstablishments,
    toggleBulkEditMode,
    clearBulkSelection,
    setIsBulkEditModalOpen,
    setIsAssignStallsModalOpen,
    searchQuery,
    setSearchQuery,
    sections,
    selectedSectionId,
    setSelectedSectionId,
}: HeaderProps) {
    return (
        <header className="absolute top-2 sm:top-3 inset-x-2 sm:inset-x-4 z-40 pointer-events-none flex justify-center">
            <div className="pointer-events-auto w-full max-w-7xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-1.5 sm:p-2 shadow-lg shadow-black/5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
                {/* Row 1 on Mobile / Left Section on Desktop */}
                <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto">
                    {/* Exit to Dashboard Button */}
                    <Link
                        href="/market-supervisor/dashboard"
                        className="h-8.5 px-2 sm:px-3 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer flex items-center gap-1.5 transition-all shrink-0"
                        title="Back to Dashboard"
                    >
                        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
                        <span className="hidden sm:inline">Dashboard</span>
                    </Link>

                    <div className="hidden sm:block w-px h-5 bg-slate-200 dark:bg-slate-700 mx-0.5 shrink-0" />

                    {/* Establishment Selector */}
                    <EstablishmentFilter
                        selectedEstablishment={selectedEstablishment}
                        setSelectedEstablishment={setSelectedEstablishment}
                        availableEstablishments={availableEstablishments}
                        className="flex-1 sm:flex-none sm:min-w-[150px] md:min-w-[170px]"
                    />

                    {/* Mobile Bulk Edit Mode Toggle Button */}
                    <button
                        type="button"
                        onClick={toggleBulkEditMode}
                        className={`sm:hidden h-8.5 px-2.5 text-xs font-bold rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                            isBulkEditMode
                                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 border-blue-600 text-white shadow-xs'
                                : 'border-slate-200/80 dark:border-slate-700/80 bg-slate-100/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200'
                        }`}
                        title="Toggle bulk select mode"
                    >
                        <Layers className="w-3.5 h-3.5 shrink-0" />
                        <span>Select</span>
                        {isBulkEditMode && (
                            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-white/25 text-white">
                                {selectedStalls.size}
                            </span>
                        )}
                    </button>

                    {/* Mobile Legend Popover */}
                    <div className="sm:hidden shrink-0">
                        <MapLegendPopover />
                    </div>
                </div>

                {/* Row 2 on Mobile (Search & Section) / Middle on Desktop */}
                <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:flex-1 sm:max-w-md justify-center">
                    {/* Public Market Section Filter */}
                    {selectedEstablishment === 'public_market' &&
                        sections &&
                        sections.length > 0 &&
                        setSelectedSectionId && (
                            <div className="relative shrink-0 w-auto min-w-[105px] sm:min-w-[130px]">
                                <select
                                    value={selectedSectionId ?? ''}
                                    onChange={(e) =>
                                        setSelectedSectionId(
                                            e.target.value
                                                ? Number(e.target.value)
                                                : null,
                                        )
                                    }
                                    className={`w-full pl-2.5 pr-7 py-1.5 h-8.5 sm:h-9 text-xs font-bold rounded-xl border focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer truncate appearance-none ${
                                        selectedSectionId
                                            ? 'border-blue-500 bg-blue-50 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200 dark:border-blue-400 ring-2 ring-blue-500/20'
                                            : 'border-slate-200/80 dark:border-slate-700/80 bg-slate-100/90 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-700/70'
                                    }`}
                                    title="Filter by market section"
                                >
                                    <option value="">All Sections</option>
                                    {sections.map((sec) => (
                                        <option
                                            key={sec.section_id}
                                            value={sec.section_id}
                                        >
                                            {sec.section_name}
                                        </option>
                                    ))}
                                </select>
                                <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none text-slate-400">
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
                                            d="M19 9l-7 7-7-7"
                                        />
                                    </svg>
                                </div>
                            </div>
                        )}

                    <div className="flex-1 sm:flex-initial w-full">
                        <StallSearchFilter
                            searchQuery={searchQuery}
                            setSearchQuery={setSearchQuery}
                        />
                    </div>
                </div>

                {/* Right Section: Bulk Edit Toggle & Action Buttons */}
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 justify-end w-full sm:w-auto">
                    {/* Desktop Legend Popover */}
                    <div className="hidden sm:block shrink-0">
                        <MapLegendPopover />
                    </div>

                    {/* Desktop Bulk Edit Toggle */}
                    <button
                        type="button"
                        onClick={toggleBulkEditMode}
                        className={`hidden sm:flex h-8.5 sm:h-9 px-3 text-xs font-bold rounded-xl border transition-all items-center gap-1.5 cursor-pointer shadow-2xs active:scale-[0.98] ${
                            isBulkEditMode
                                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 border-blue-600 text-white shadow-blue-500/25 shadow-sm'
                                : 'border-slate-200/80 dark:border-slate-700/80 bg-slate-100/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 dark:hover:bg-slate-700/80 dark:hover:text-blue-400'
                        }`}
                        title="Toggle bulk select mode"
                    >
                        <Layers className="w-3.5 h-3.5 shrink-0" />
                        <span>Bulk Mode</span>
                        {isBulkEditMode && (
                            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-white/25 text-white">
                                {selectedStalls.size}
                            </span>
                        )}
                    </button>

                    {/* Bulk Selection Actions (Assign / Edit / Clear) */}
                    {isBulkEditMode && selectedStalls.size > 0 && (
                        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 animate-in fade-in duration-150">
                            {/* Clear Selection */}
                            <button
                                type="button"
                                onClick={clearBulkSelection}
                                className="h-8 sm:h-8.5 px-2 text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                                title="Clear selection"
                            >
                                Clear ({selectedStalls.size})
                            </button>

                            {/* Assign Stalls Modal Trigger */}
                            {setIsAssignStallsModalOpen && (
                                <button
                                    type="button"
                                    onClick={() => setIsAssignStallsModalOpen(true)}
                                    className="h-8 sm:h-8.5 px-2.5 sm:px-3 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-[0.98]"
                                    title="Assign selected cells to stalls"
                                >
                                    <PlusCircle className="w-3.5 h-3.5 shrink-0" />
                                    <span className="hidden md:inline">Assign</span>
                                </button>
                            )}

                            {/* Bulk Edit Modal Trigger */}
                            <button
                                type="button"
                                onClick={() => setIsBulkEditModalOpen(true)}
                                className="h-8 sm:h-8.5 px-2.5 sm:px-3 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white dark:bg-slate-700 dark:hover:bg-slate-600 rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-[0.98]"
                                title="Bulk edit rates and status"
                            >
                                <Edit className="w-3.5 h-3.5 shrink-0" />
                                <span className="hidden md:inline">Edit</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

export default memo(Header);
