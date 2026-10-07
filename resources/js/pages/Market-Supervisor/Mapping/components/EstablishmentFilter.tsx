import { Building2 } from 'lucide-react';
import { getEstablishmentDisplayName } from '@/consts/establishments';

interface EstablishmentFilterProps {
    selectedEstablishment: string;
    setSelectedEstablishment: (value: string) => void;
    availableEstablishments: string[];
    className?: string;
}

const DEFAULT_ESTABLISHMENT_LIST = [
    'public_gymnasium',
    'public_market',
    'bus_terminal',
    'lambago_cafe_barangay_6',
    'lambago_cafe_barangay_3',
    'memory_square',
];

export default function EstablishmentFilter({
    selectedEstablishment = 'public_gymnasium',
    setSelectedEstablishment,
    availableEstablishments,
    className = '',
}: EstablishmentFilterProps) {
    const list =
        availableEstablishments && availableEstablishments.length > 0
            ? availableEstablishments
            : DEFAULT_ESTABLISHMENT_LIST;

    return (
        <div className={`relative flex items-center ${className || 'w-auto min-w-[140px] sm:min-w-[170px]'}`}>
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
                {list.map((establishment: string) => (
                    <option key={establishment} value={establishment}>
                        {getEstablishmentDisplayName(establishment)}
                    </option>
                ))}
            </select>
        </div>
    );
}
