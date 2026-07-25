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
    searchQuery: string;
    setSearchQuery: (query: string) => void;
}

export default function Header({
    isBulkEditMode,
    selectedStalls,
    selectedEstablishment,
    setSelectedEstablishment,
    availableEstablishments,
    toggleBulkEditMode,
    clearBulkSelection,
    setIsBulkEditModalOpen,
    searchQuery,
    setSearchQuery,
}: HeaderProps) {
    return (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 transition-colors duration-300">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Stall Mapping
                    </h1>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Filter by establishment to view specific floor plans
                    </p>
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                    {/* Bulk Edit Controls */}
                    <div className="flex items-center gap-2">
                        {isBulkEditMode && (
                            <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 px-3 py-2 rounded-lg border border-blue-200 dark:border-blue-800 transition-all duration-200">
                                <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                                    {selectedStalls.size} selected
                                </span>
                                <button
                                    onClick={clearBulkSelection}
                                    className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200 transition-colors duration-150"
                                >
                                    Clear
                                </button>
                            </div>
                        )}
                        <button
                            onClick={toggleBulkEditMode}
                            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 transform hover:scale-105 ${
                                isBulkEditMode
                                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-600'
                            }`}
                        >
                            {isBulkEditMode ? (
                                <span className="flex items-center gap-2">
                                    <svg
                                        className="w-4 h-4"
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
                                    Exit Bulk Edit
                                </span>
                            ) : (
                                <span className="flex items-center gap-2">
                                    <svg
                                        className="w-4 h-4"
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
                                    Bulk Edit Stalls
                                </span>
                            )}
                        </button>
                        {isBulkEditMode && selectedStalls.size > 0 && (
                            <button
                                onClick={() => setIsBulkEditModalOpen(true)}
                                className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-all duration-200 transform hover:scale-105 shadow-sm flex items-center gap-2"
                            >
                                <svg
                                    className="w-4 h-4"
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
                                Edit Selected ({selectedStalls.size})
                            </button>
                        )}
                    </div>

                    {/* Search & Filter Controls */}
                    <div className="flex flex-wrap items-center gap-3">
                        <StallSearchFilter
                            searchQuery={searchQuery}
                            setSearchQuery={setSearchQuery}
                        />
                        <EstablishmentFilter
                            selectedEstablishment={selectedEstablishment}
                            setSelectedEstablishment={setSelectedEstablishment}
                            availableEstablishments={availableEstablishments}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
