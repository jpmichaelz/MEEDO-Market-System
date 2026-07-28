import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

interface PaymentStatusPieChartProps {
    totalCompleted: number;
    totalPending: number;
}

export function PaymentStatusPieChart({
    totalCompleted,
    totalPending,
}: PaymentStatusPieChartProps) {
    const totalCount = totalCompleted + totalPending;
    const completionRate =
        totalCount > 0 ? Math.round((totalCompleted / totalCount) * 100) : 0;

    const data = [
        { name: 'Paid', value: totalCompleted },
        { name: 'Partial Pay', value: totalPending },
    ];

    return (
        <div className="bg-slate-50/80 dark:bg-slate-900/80 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800 shadow-xs backdrop-blur-sm transition-colors duration-300 flex flex-col justify-between">
            <h2 className="font-semibold text-xs uppercase tracking-wide text-slate-700 dark:text-slate-200">
                Payment Status
            </h2>

            <div className="relative h-44 my-1">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <defs>
                            <linearGradient
                                id="completedBlue"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >
                                <stop offset="0%" stopColor="#3b82f6" />
                                <stop offset="100%" stopColor="#1d4ed8" />
                            </linearGradient>

                            <linearGradient
                                id="pendingBlue"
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
                            paddingAngle={3}
                            stroke="none"
                        >
                            {data.map((_, index) => (
                                <Cell
                                    key={index}
                                    fill={
                                        index === 0
                                            ? 'url(#completedBlue)'
                                            : 'url(#pendingBlue)'
                                    }
                                    className="hover:opacity-80 transition"
                                />
                            ))}
                        </Pie>

                        <Tooltip
                            contentStyle={{
                                borderRadius: '8px',
                                border: 'none',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                fontSize: '12px',
                            }}
                        />
                    </PieChart>
                </ResponsiveContainer>

                {/* CENTER LABEL */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <p className="text-xl font-bold text-slate-900 dark:text-white">
                        {completionRate}%
                    </p>
                    <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                        Collected
                    </p>
                </div>
            </div>

            {/* COMPACT LEGEND */}
            <div className="flex justify-center gap-4 pt-1">
                {data.map((item, index) => (
                    <div key={item.name} className="flex items-center gap-1.5">
                        <div
                            className="w-2.5 h-2.5 rounded-full"
                            style={{
                                background:
                                    index === 0
                                        ? 'linear-gradient(135deg,#3b82f6,#1d4ed8)'
                                        : 'linear-gradient(135deg,#93c5fd,#60a5fa)',
                            }}
                        />
                        <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                            {item.name} ({item.value})
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
