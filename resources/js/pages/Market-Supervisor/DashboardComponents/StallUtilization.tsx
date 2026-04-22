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

    return (
        <div className="bg-slate-50/80 dark:bg-gray-800/80 p-3 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
            <h2 className="font-semibold mb-3 text-gray-900 dark:text-white">
                Stall Utilization
            </h2>

            <div className="relative h-64">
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
                            innerRadius={65} // makes it donut (modern)
                            outerRadius={90}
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
                                borderRadius: '10px',
                                border: 'none',
                                boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
                            }}
                        />
                    </PieChart>
                </ResponsiveContainer>

                {/* CENTER LABEL */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <p className="text-2xl font-bold text-gray-900">
                        {Math.round(
                            (stallUtilizationData[0].value /
                                stallUtilizationData.reduce(
                                    (sum, item) => sum + item.value,
                                    0,
                                )) *
                                100,
                        )}
                        %
                    </p>
                    <p className="text-xs text-gray-500">Occupied</p>
                </div>
            </div>

            {/* SIMPLE LEGEND */}
            <div className="flex justify-center gap-6 mt-4">
                {stallUtilizationData.map((item, index) => (
                    <div key={item.name} className="flex items-center gap-2">
                        <div
                            className="w-3 h-3 rounded-full"
                            style={{
                                background:
                                    index === 0
                                        ? 'linear-gradient(135deg,#3b82f6,#1d4ed8)'
                                        : 'linear-gradient(135deg,#93c5fd,#60a5fa)',
                            }}
                        />
                        <span className="text-sm text-gray-700">
                            {item.name} ({item.value})
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
