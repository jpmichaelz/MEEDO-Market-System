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
        <div className="flex items-center gap-2">
            <label
                htmlFor="establishment-filter"
                className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap"
            >
                Establishment:
            </label>
            <select
                id="establishment-filter"
                value={selectedEstablishment}
                onChange={(e) => setSelectedEstablishment(e.target.value)}
                className="px-3 py-2 text-sm border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:focus:ring-blue-400 dark:focus:border-blue-400 transition-all duration-200"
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
        </div>
    );
}
