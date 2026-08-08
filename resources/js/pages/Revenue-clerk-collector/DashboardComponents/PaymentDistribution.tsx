import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

interface DashboardStats {
    paidPayments: number;
    partialPayments: number;
    overduePayments: number;
}

interface PaymentDistributionProps {
    stats: DashboardStats;
}

export default function PaymentDistribution({
    stats,
}: PaymentDistributionProps) {
    const paymentDistributionData = [
        { name: 'Paid', value: stats.paidPayments },
        { name: 'Partial', value: stats.partialPayments },
        { name: 'Overdue', value: stats.overduePayments },
    ];

    const total = paymentDistributionData.reduce(
        (sum, item) => sum + item.value,
        0,
    );
    const paidRate =
        total > 0
            ? Math.round((paymentDistributionData[0].value / total) * 100)
            : 0;

    return (
        <div className="bg-slate-50/80 dark:bg-gray-800/80 p-2.5 sm:p-3 rounded-xl shadow-2xs border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
            <h2 className="font-bold text-xs sm:text-sm mb-2 text-gray-900 dark:text-white">
                Payment Distribution
            </h2>

            <div className="relative h-44 md:h-48">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <defs>
                            <linearGradient
                                id="paidGreen"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >
                                <stop offset="0%" stopColor="#10b981" />
                                <stop offset="100%" stopColor="#059669" />
                            </linearGradient>

                            <linearGradient
                                id="partialAmber"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >
                                <stop offset="0%" stopColor="#f59e0b" />
                                <stop offset="100%" stopColor="#d97706" />
                            </linearGradient>

                            <linearGradient
                                id="overdueRed"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >
                                <stop offset="0%" stopColor="#f87171" />
                                <stop offset="100%" stopColor="#ef4444" />
                            </linearGradient>
                        </defs>

                        <Pie
                            data={paymentDistributionData}
                            dataKey="value"
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={70}
                            paddingAngle={3}
                            stroke="none"
                        >
                            {paymentDistributionData.map((_, index) => (
                                <Cell
                                    key={index}
                                    fill={
                                        index === 0
                                            ? 'url(#paidGreen)'
                                            : index === 1
                                              ? 'url(#partialAmber)'
                                              : 'url(#overdueRed)'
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

                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                        {paidRate}%
                    </p>
                    <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">
                        Paid Rate
                    </p>
                </div>
            </div>

            {/* Structured Summary Breakdown Table */}
            <div className="mt-2.5 overflow-hidden rounded-lg border border-slate-200/80 dark:border-gray-700/80 bg-white dark:bg-gray-900/60">
                <table className="w-full text-[11px] text-left">
                    <thead className="bg-slate-100/70 dark:bg-gray-800/60 text-slate-600 dark:text-gray-400 font-semibold border-b border-slate-200/60 dark:border-gray-700/60">
                        <tr>
                            <th className="px-2.5 py-1.5">Status</th>
                            <th className="px-2.5 py-1.5 text-center">Count</th>
                            <th className="px-2.5 py-1.5 text-right">Share</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
                        {paymentDistributionData.map((item, index) => {
                            const pct =
                                total > 0
                                    ? Math.round((item.value / total) * 100)
                                    : 0;
                            return (
                                <tr
                                    key={item.name}
                                    className="hover:bg-slate-50/50 dark:hover:bg-gray-800/40 transition-colors"
                                >
                                    <td className="px-2.5 py-1.5 font-medium text-slate-800 dark:text-gray-200">
                                        <div className="flex items-center gap-1.5">
                                            <span
                                                className="w-2 h-2 rounded-full shrink-0"
                                                style={{
                                                    background:
                                                        index === 0
                                                            ? '#10b981'
                                                            : index === 1
                                                              ? '#f59e0b'
                                                              : '#ef4444',
                                                }}
                                            />
                                            <span>{item.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-2.5 py-1.5 text-center font-bold text-slate-900 dark:text-white">
                                        {item.value}
                                    </td>
                                    <td className="px-2.5 py-1.5 text-right font-mono font-semibold text-slate-600 dark:text-gray-300">
                                        {pct}%
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
