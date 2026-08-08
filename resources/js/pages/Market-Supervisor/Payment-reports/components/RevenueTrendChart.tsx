import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ChartDataItem } from '../type';

interface RevenueTrendChartProps {
    data: ChartDataItem[];
}

export function RevenueTrendChart({ data }: RevenueTrendChartProps) {
    return (
        <div className="lg:col-span-2 bg-slate-50/80 dark:bg-slate-900/80 p-2.5 sm:p-3 rounded-lg border border-slate-200/60 dark:border-slate-800 shadow-xs backdrop-blur-sm transition-colors duration-300 space-y-1.5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
                <h2 className="font-semibold text-[11px] uppercase tracking-wide text-slate-700 dark:text-slate-200">
                    Revenue Trend
                </h2>
                <span className="text-[10px] sm:text-[11px] font-medium text-slate-500">
                    Collections Overview
                </span>
            </div>
            <div className="h-36 md:h-40">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="revenueBlue" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                                <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0.05} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                        <XAxis dataKey="label" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                        <YAxis
                            tickFormatter={(v) => `₱${(v / 1000).toFixed(0)}k`}
                            stroke="#94a3b8"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#0f172a',
                                borderRadius: '8px',
                                border: 'none',
                                color: '#fff',
                                fontSize: '11px',
                                padding: '4px 8px',
                            }}
                            formatter={(value) => [
                                `₱${typeof value === 'number' ? value.toLocaleString() : '0'}`,
                                'Revenue',
                            ]}
                        />
                        <Area
                            type="monotone"
                            dataKey="revenue"
                            stroke="#3b82f6"
                            strokeWidth={2}
                            fill="url(#revenueBlue)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
