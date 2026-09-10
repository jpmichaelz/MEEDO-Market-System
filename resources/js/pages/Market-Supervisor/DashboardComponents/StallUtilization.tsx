import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

interface StallUtilizationData {
    name: string;
    value: number;
}

interface StallUtilizationProps {
    occupied: number;
    available: number;
}

export default function StallUtilization({
    occupied,
    available,
}: StallUtilizationProps) {
    const stallUtilizationData: StallUtilizationData[] = [
        { name: 'Occupied', value: occupied },
        { name: 'Vacant', value: available },
    ];

    const total = stallUtilizationData.reduce(
        (sum, item) => sum + item.value,
        0,
    );
    const occupancyPercentage =
        total > 0
            ? Math.round((stallUtilizationData[0].value / total) * 100)
            : 0;

    return (
        <div className="bg-white dark:bg-[#161B26] p-3.5 sm:p-4.5 rounded-2xl shadow-sm border border-slate-200/90 dark:border-slate-800 transition-all duration-200 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                <h2 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                    Stall Utilization
                </h2>
                <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-md">
                    {occupancyPercentage}% Occupied
                </span>
            </div>

            <div className="relative h-36 md:h-40">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <defs>
                            {/* Blue Gradients */}
                            <linearGradient
                                id="occupiedBlue"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >
                                <stop offset="0%" stopColor="#3b82f6" />
                                <stop offset="100%" stopColor="#1d4ed8" />
                            </linearGradient>

                            <linearGradient
                                id="vacantBlue"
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
                            data={stallUtilizationData}
                            dataKey="value"
                            cx="50%"
                            cy="50%"
                            innerRadius={36}
                            outerRadius={54}
                            paddingAngle={3}
                            stroke="none"
                        >
                            {stallUtilizationData.map((entry, index) => (
                                <Cell
                                    key={index}
                                    fill={
                                        index === 0
                                            ? 'url(#occupiedBlue)'
                                            : 'url(#vacantBlue)'
                                    }
                                    className="hover:opacity-80 transition"
                                />
                            ))}
                        </Pie>

                        <Tooltip
                            contentStyle={{
                                borderRadius: '8px',
                                border: 'none',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                                fontSize: '11px',
                                padding: '4px 8px',
                            }}
                        />
                    </PieChart>
                </ResponsiveContainer>

                {/* CENTER LABEL */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <p className="text-base md:text-lg font-bold text-gray-900 dark:text-white leading-none">
                        {occupancyPercentage}%
                    </p>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                        Occupied
                    </p>
                </div>
            </div>

            {/* SIMPLE LEGEND */}
            <div className="flex justify-center gap-3 mt-1.5">
                {stallUtilizationData.map((item, index) => (
                    <div key={item.name} className="flex items-center gap-1.5">
                        <div
                            className="w-2 h-2 rounded-full"
                            style={{
                                background:
                                    index === 0
                                        ? 'linear-gradient(135deg,#3b82f6,#1d4ed8)'
                                        : 'linear-gradient(135deg,#93c5fd,#60a5fa)',
                            }}
                        />
                        <span className="text-[11px] text-gray-700 dark:text-gray-300">
                            {item.name} ({item.value})
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
