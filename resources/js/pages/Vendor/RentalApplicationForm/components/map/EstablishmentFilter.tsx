interface EstablishmentFilterProps {
    selectedEstablishment: string;
    setSelectedEstablishment: (value: string) => void;
    availableEstablishments: string[];
}

export default function EstablishmentFilter({
    selectedEstablishment,
    setSelectedEstablishment,
    availableEstablishments,
}: EstablishmentFilterProps) {
    return (
        <div className="relative w-full sm:w-auto sm:min-w-[190px] md:min-w-[210px]">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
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
                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                </svg>
            </div>
            <select
                id="establishment-filter"
                value={selectedEstablishment}
                onChange={(e) => setSelectedEstablishment(e.target.value)}
                className="w-full pl-9 pr-8 py-2 h-10 sm:h-9 text-xs sm:text-sm bg-white dark:bg-gray-800 border border-gray-300/80 dark:border-gray-600/80 text-gray-800 dark:text-gray-200 font-medium rounded-lg shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/80 focus:border-blue-500 transition-all duration-200 appearance-none cursor-pointer"
            >
                <option value="all">All Establishments</option>
                {availableEstablishments.map((establishment: string) => (
                    <option key={establishment} value={establishment}>
                        {establishment
                            .replace(/_/g, ' ')
                            .replace(/\b\w/g, (l: string) => l.toUpperCase())}
                    </option>
                ))}
            </select>
            <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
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
    );
}
