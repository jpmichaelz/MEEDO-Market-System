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
        { name: 'Paid', value: stats.paidPayments, color: '#10b981', bgClass: 'bg-emerald-500' },
        { name: 'Partial', value: stats.partialPayments, color: '#f59e0b', bgClass: 'bg-amber-500' },
        { name: 'Overdue', value: stats.overduePayments, color: '#ef4444', bgClass: 'bg-rose-500' },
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
        <div className="bg-white dark:bg-[#161B26] p-3.5 sm:p-4.5 rounded-2xl shadow-sm border border-slate-200/90 dark:border-slate-800 transition-all duration-200 flex flex-col justify-between">
            <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                    <h2 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                        Payment Distribution
                    </h2>
                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200/60 dark:border-emerald-800/40">
                        {paidRate}% Paid Rate
                    </span>
                </div>

                {/* Donut Chart */}
                <div className="relative h-40 md:h-44">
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
                                    borderRadius: '12px',
                                    border: '1px solid rgba(148, 163, 184, 0.2)',
                                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                                    color: '#fff',
                                    fontSize: '12px',
                                    padding: '8px 12px',
                                }}
                                itemStyle={{ color: '#fff' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>

                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <p className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                            {paidRate}%
                        </p>
                        <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                            Paid Rate
                        </p>
                    </div>
                </div>
            </div>

            {/* Summary Breakdown Table */}
            <div className="mt-3 overflow-hidden rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
                <table className="w-full text-[11px] text-left">
                    <thead className="bg-slate-100/70 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 font-semibold border-b border-slate-200/60 dark:border-slate-800">
                        <tr>
                            <th className="px-2.5 py-1.5">Status</th>
                            <th className="px-2.5 py-1.5 text-center">Count</th>
                            <th className="px-2.5 py-1.5 text-right">Share</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                        {paymentDistributionData.map((item) => {
                            const pct =
                                total > 0
                                    ? Math.round((item.value / total) * 100)
                                    : 0;
                            return (
                                <tr
                                    key={item.name}
                                    className="hover:bg-white/60 dark:hover:bg-slate-800/40 transition-colors"
                                >
                                    <td className="px-2.5 py-1.5 font-medium text-slate-800 dark:text-slate-200">
                                        <div className="flex items-center gap-1.5">
                                            <span
                                                className={`w-2 h-2 rounded-full shrink-0 ${item.bgClass}`}
                                            />
                                            <span>{item.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-2.5 py-1.5 text-center font-bold text-slate-900 dark:text-white font-mono">
                                        {item.value.toLocaleString()}
                                    </td>
                                    <td className="px-2.5 py-1.5 text-right font-mono font-semibold text-slate-600 dark:text-slate-400">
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
