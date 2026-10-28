import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

interface StallUtilizationProps {
    total?: number;
    occupied: number;
    available: number;
}

export default function StallUtilization({
    total: totalStalls,
    occupied,
    available,
}: StallUtilizationProps) {
    const total = totalStalls ?? occupied + available;
    const occupiedPercent =
        total > 0 ? Math.round((occupied / total) * 100) : 0;

    const data = [
        { name: 'Occupied', value: occupied },
        { name: 'Vacant', value: available },
    ];

    return (
        <div className="rounded-xl border border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#161B26] p-3 sm:p-4 shadow-2xs transition-colors duration-300">
            <div className="flex items-center justify-between mb-1.5">
                <div>
                    <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        Stall Utilization
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-gray-400">
                        Breakdown of active vs vacant market stalls
                    </p>
                </div>
            </div>

            <div
                className="relative h-40 sm:h-44 my-1"
                role="img"
                aria-label={`Stall Utilization chart: ${occupiedPercent}% Occupied`}
            >
                <div className="sr-only">
                    <p>
                        Stall utilization: {occupiedPercent}% occupied (
                        {occupied} occupied, {available} vacant out of {total}{' '}
                        stalls).
                    </p>
                </div>
                <ResponsiveContainer
                    width="100%"
                    height="100%"
                    minWidth={0}
                    minHeight={160}
                >
                    <PieChart>
                        <defs>
                            <linearGradient
                                id="headOccupiedBlue"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >
                                <stop offset="0%" stopColor="#2563eb" />
                                <stop offset="100%" stopColor="#1d4ed8" />
                            </linearGradient>

                            <linearGradient
                                id="headVacantBlue"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >
                                <stop offset="0%" stopColor="#93c5fd" />
                                <stop offset="100%" stopColor="#60a5fa" />
                            </linearGradient>
                        </defs>

                        <Pie
                            data={data}
                            dataKey="value"
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={70}
                            paddingAngle={4}
                            stroke="none"
                        >
                            {data.map((_, index) => (
                                <Cell
                                    key={index}
                                    fill={
                                        index === 0
                                            ? 'url(#headOccupiedBlue)'
                                            : 'url(#headVacantBlue)'
                                    }
                                />
                            ))}
                        </Pie>

                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#1e293b',
                                color: '#f8fafc',
                                borderRadius: '8px',
                                border: 'none',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                                fontSize: '12px',
                            }}
                        />
                    </PieChart>
                </ResponsiveContainer>

                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                        {occupiedPercent}%
                    </span>
                    <span className="text-[10px] sm:text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Occupied
                    </span>
                </div>
            </div>

            <div className="flex justify-center items-center gap-5 pt-2 border-t border-slate-100 dark:border-gray-800">
                <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-600"></div>
                    <span className="text-xs font-medium text-slate-700 dark:text-gray-300">
                        Occupied ({occupied})
                    </span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-300"></div>
                    <span className="text-xs font-medium text-slate-700 dark:text-gray-300">
                        Vacant ({available})
                    </span>
                </div>
            </div>
        </div>
    );
}
