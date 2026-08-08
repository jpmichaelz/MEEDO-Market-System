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
        <div className="bg-slate-50/80 dark:bg-slate-900/80 p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800 shadow-xs backdrop-blur-sm transition-colors duration-300 flex flex-col justify-between">
            <h2 className="font-semibold text-[11px] uppercase tracking-wide text-slate-700 dark:text-slate-200">
                Payment Status
            </h2>

            <div className="relative h-36 md:h-40 my-0.5">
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
                            innerRadius={36}
                            outerRadius={54}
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
                                fontSize: '11px',
                                padding: '4px 8px',
                            }}
                        />
                    </PieChart>
                </ResponsiveContainer>

                {/* CENTER LABEL */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <p className="text-base md:text-lg font-bold text-slate-900 dark:text-white leading-none">
                        {completionRate}%
                    </p>
                    <p className="text-[9px] text-slate-500 font-medium uppercase tracking-wider mt-0.5">
                        Collected
                    </p>
                </div>
            </div>

            {/* COMPACT LEGEND */}
            <div className="flex justify-center gap-3 pt-0.5">
                {data.map((item, index) => (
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
                        <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                            {item.name} ({item.value})
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
