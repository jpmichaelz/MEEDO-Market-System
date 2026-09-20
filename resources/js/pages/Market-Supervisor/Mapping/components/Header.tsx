import { memo } from 'react';
import type { Section } from '../types';
import EstablishmentFilter from './EstablishmentFilter';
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
        <>
            {/* Responsive Top Bar Container */}
            <div className="absolute top-2 sm:top-3 inset-x-2 sm:inset-x-4 z-30 pointer-events-none flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-1.5 sm:gap-2">
                {/* Left Pod: Establishment & Section Filters */}
                <div className="pointer-events-auto bg-white/95 dark:bg-gray-900/95 rounded-xl shadow-md border border-gray-200/80 dark:border-gray-700/80 p-1 backdrop-blur-md flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto shrink-0">
                    <EstablishmentFilter
                        selectedEstablishment={selectedEstablishment}
                        setSelectedEstablishment={setSelectedEstablishment}
                        availableEstablishments={availableEstablishments}
                    />

                    {selectedEstablishment === 'public_market' &&
                        sections &&
                        sections.length > 0 &&
                        setSelectedSectionId && (
                            <select
                                value={selectedSectionId ?? ''}
                                onChange={(e) =>
                                    setSelectedSectionId(
                                        e.target.value
                                            ? Number(e.target.value)
                                            : null,
                                    )
                                }
                                className={`h-8 text-xs font-semibold rounded-lg border px-2 py-1 focus:ring-2 focus:ring-blue-500 transition-all shadow-xs cursor-pointer max-w-[130px] sm:max-w-none truncate ${
                                    selectedSectionId
                                        ? 'border-blue-500 bg-blue-50 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200 dark:border-blue-400 font-bold ring-2 ring-blue-500/20'
                                        : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200'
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
                        )}
                </div>

                {/* Right Pod: Search & Multi-Select Controls */}
                <div className="pointer-events-auto bg-white/95 dark:bg-gray-900/95 rounded-xl shadow-md border border-gray-200/80 dark:border-gray-700/80 p-1 backdrop-blur-md flex items-center justify-between sm:justify-end gap-1.5 w-full sm:w-auto">
                    <div className="flex-1 sm:flex-none">
                        <StallSearchFilter
                            searchQuery={searchQuery}
                            setSearchQuery={setSearchQuery}
                        />
                    </div>

                    {/* Bulk Edit Controls */}
                    <div className="flex items-center gap-1.5 shrink-0">
                        {isBulkEditMode && (
                            <div className="flex items-center gap-1 bg-blue-50 dark:bg-blue-900/40 px-2 py-1 rounded-lg border border-blue-200 dark:border-blue-800 transition-all">
                                <span className="text-[11px] font-bold text-blue-700 dark:text-blue-300">
                                    {selectedStalls.size}
                                </span>
                                <button
                                    onClick={clearBulkSelection}
                                    className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                                >
                                    Clear
                                </button>
                            </div>
                        )}

                        <button
                            onClick={toggleBulkEditMode}
                            className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all duration-200 h-8 cursor-pointer shrink-0 ${
                                isBulkEditMode
                                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-xs'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-600'
                            }`}
                        >
                            {isBulkEditMode ? (
                                <span className="flex items-center gap-1">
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
                                    <span className="hidden xs:inline">
                                        Exit
                                    </span>
                                </span>
                            ) : (
                                <span className="flex items-center gap-1">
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
                                            d="M4 6h16M4 10h16M4 14h16M4 18h16"
                                        />
                                    </svg>
                                    <span className="hidden xs:inline">
                                        Select
                                    </span>
                                </span>
                            )}
                        </button>
                    </div>

                    {isBulkEditMode && selectedStalls.size > 0 && (
                        <div className="flex items-center gap-1.5 shrink-0">
                            {/* 1. Assign Stalls Button */}
                            {setIsAssignStallsModalOpen && (
                                <button
                                    onClick={() =>
                                        setIsAssignStallsModalOpen(true)
                                    }
                                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-all duration-200 shadow-xs flex items-center gap-1.5 h-8 cursor-pointer"
                                    title="Assign selected cells to stalls with auto-incrementing numbers"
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
                                            d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                                        />
                                    </svg>
                                    Assign Stalls ({selectedStalls.size})
                                </button>
                            )}

                            {/* 2. Bulk Edit Button */}
                            <button
                                onClick={() => setIsBulkEditModalOpen(true)}
                                className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-white text-xs font-semibold rounded-lg transition-all duration-200 shadow-xs flex items-center gap-1.5 h-8 cursor-pointer"
                                title="Bulk edit rates and status for existing stalls"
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
                                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                    />
                                </svg>
                                <span>Edit ({selectedStalls.size})</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

export default memo(Header);
