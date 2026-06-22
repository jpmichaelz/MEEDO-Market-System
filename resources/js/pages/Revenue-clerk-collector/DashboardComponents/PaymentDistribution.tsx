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
        <div className="bg-slate-50/80 dark:bg-gray-800/80 p-3 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
            <h2 className="font-semibold mb-3 text-gray-900 dark:text-white">
                Payment Distribution
            </h2>

            <div className="relative h-64">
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
                            innerRadius={65}
                            outerRadius={90}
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
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {paidRate}%
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        Paid Rate
                    </p>
                </div>
            </div>

            <div className="flex flex-wrap justify-center gap-6 mt-4">
                {paymentDistributionData.map((item, index) => (
                    <div key={item.name} className="flex items-center gap-2">
                        <div
                            className="w-3 h-3 rounded-full"
                            style={{
                                background:
                                    index === 0
                                        ? 'linear-gradient(135deg,#10b981,#059669)'
                                        : index === 1
                                          ? 'linear-gradient(135deg,#f59e0b,#d97706)'
                                          : 'linear-gradient(135deg,#f87171,#ef4444)',
                            }}
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                            {item.name} ({item.value})
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
