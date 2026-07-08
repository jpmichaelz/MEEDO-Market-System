import { TrendingUp } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ChartDataItem } from '../type';

interface RevenueTrendChartProps {
    data: ChartDataItem[];
}

export function RevenueTrendChart({ data }: RevenueTrendChartProps) {
    return (
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 p-5 rounded-2xl border border-slate-200/60 dark:border-gray-800/60 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-gray-800 pb-3">
                <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400 animate-bounce" />
                <h2 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">
                    Revenue Trend
                </h2>
            </div>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="revenueBlue" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.2} />
                                <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-gray-800" />
                        <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis
                            tickFormatter={(v) => `₱${(v / 1000).toFixed(0)}k`}
                            stroke="#94a3b8"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#0f172a',
                                borderRadius: '12px',
                                border: 'none',
                                color: '#fff',
                                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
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
                            strokeWidth={3}
                            fill="url(#revenueBlue)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
