interface StallSearchFilterProps {
    searchQuery: string;
    setSearchQuery: (query: string) => void;
}

export default function StallSearchFilter({
    searchQuery,
    setSearchQuery,
}: StallSearchFilterProps) {
    return (
        <div className="relative flex-1 min-w-[180px] sm:min-w-[210px]">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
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
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search stall number..."
                className="w-full pl-9 pr-8 py-2 h-9 bg-white dark:bg-gray-800 border border-gray-300/80 dark:border-gray-600/80 text-gray-900 dark:text-gray-100 text-xs sm:text-sm font-medium rounded-lg shadow-xs focus:ring-2 focus:ring-blue-500/80 focus:border-blue-500 transition-all duration-200"
            />
            {searchQuery && (
                <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            )}
        </div>
    );
}
