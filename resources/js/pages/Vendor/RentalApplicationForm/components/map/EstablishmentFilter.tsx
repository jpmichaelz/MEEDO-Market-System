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
        <div
            className={`relative ${className || 'w-auto min-w-[140px] sm:min-w-[170px]'}`}
        >
            <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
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
                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                </svg>
            </div>
            <select
                id="establishment-filter"
                value={selectedEstablishment}
                onChange={(e) => setSelectedEstablishment(e.target.value)}
                className="w-full pl-8 pr-7 py-1.5 h-8.5 sm:h-9 text-xs font-bold bg-slate-100/90 dark:bg-slate-800/90 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 border border-slate-200/80 dark:border-slate-700/80 text-slate-800 dark:text-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/80 focus:border-blue-500 transition-all duration-200 appearance-none cursor-pointer truncate"
            >
                {list.map((establishment: string) => (
                    <option key={establishment} value={establishment}>
                        {getEstablishmentDisplayName(establishment)}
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
    );
}
