import { Building2 } from 'lucide-react';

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
        <div className="relative flex items-center">
            <div className="absolute left-2.5 pointer-events-none text-blue-600 dark:text-blue-400">
                <Building2 className="w-3.5 h-3.5" />
            </div>
            <select
                id="establishment-filter"
                value={selectedEstablishment}
                onChange={(e) => setSelectedEstablishment(e.target.value)}
                className="h-8 pl-8 pr-3 text-xs font-semibold rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 focus:ring-2 focus:ring-blue-500 transition-colors shadow-xs cursor-pointer"
                title="Select establishment floor plan"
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
