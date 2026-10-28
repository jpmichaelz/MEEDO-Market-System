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
        {
            name: 'Paid',
            value: stats.paidPayments,
            color: '#10b981',
            bgClass: 'bg-emerald-500',
        },
        {
            name: 'Partial',
            value: stats.partialPayments,
            color: '#f59e0b',
            bgClass: 'bg-amber-500',
        },
        {
            name: 'Overdue',
            value: stats.overduePayments,
            color: '#ef4444',
            bgClass: 'bg-rose-500',
        },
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
        <div className="bg-white dark:bg-[#161B26] p-3.5 sm:p-4 rounded-xl shadow-md border border-slate-200/90 dark:border-slate-800 transition-all duration-200 flex flex-col justify-between">
            <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                    <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                        Payment Status
                    </h2>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {total.toLocaleString()} total bills
                    </span>
                </div>

                {/* Donut Chart */}
                <div
                    className="relative h-40 md:h-44"
                    role="img"
                    aria-label={`Payment Distribution chart: ${paidRate}% Paid Rate`}
                >
                    <div className="sr-only">
                        <p>
                            Payment distribution: {paidRate}% paid rate across{' '}
                            {total.toLocaleString()} total bills.
                        </p>
                        <ul>
                            {paymentDistributionData.map((item) => (
                                <li key={item.name}>
                                    {item.name}: {item.value} bills
                                </li>
                            ))}
                        </ul>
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
                                innerRadius={48}
                                outerRadius={68}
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
                                        className="hover:opacity-85 transition-opacity"
                                    />
                                ))}
                            </Pie>

                            <Tooltip
                                contentStyle={{
                                    borderRadius: '8px',
                                    border: '1px solid rgba(148, 163, 184, 0.2)',
                                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                                    color: '#fff',
                                    fontSize: '12px',
                                    padding: '6px 10px',
                                }}
                                itemStyle={{ color: '#fff' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>

                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <p className="text-xl sm:text-2xl font-bold font-mono text-slate-900 dark:text-white tracking-tight">
                            {paidRate}%
                        </p>
                        <p className="text-[10px] font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
                            Paid Rate
                        </p>
                    </div>
                </div>
            </div>

            {/* Compact Breakdown Grid */}
            <div className="grid grid-cols-3 gap-1.5 mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                {paymentDistributionData.map((item) => {
                    const pct =
                        total > 0 ? Math.round((item.value / total) * 100) : 0;
                    return (
                        <div
                            key={item.name}
                            className="p-1.5 rounded-lg bg-slate-50/70 dark:bg-slate-900/40 text-center"
                        >
                            <div className="flex items-center justify-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                                <span
                                    className={`w-1.5 h-1.5 rounded-full ${item.bgClass}`}
                                />
                                <span>{item.name}</span>
                            </div>
                            <p className="text-xs sm:text-sm font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                                {item.value.toLocaleString()}
                            </p>
                            <p className="text-[10px] text-slate-400 font-mono">
                                {pct}%
                            </p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
