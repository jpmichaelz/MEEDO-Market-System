import { PieChartIcon } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

interface PaymentStatusPieChartProps {
    totalCompleted: number;
    totalPending: number;
}

export function PaymentStatusPieChart({
    totalCompleted,
    totalPending,
}: PaymentStatusPieChartProps) {
    const COLORS = ['#10b981', '#f59e0b', '#ef4444'];

    return (
        <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-slate-200/60 dark:border-gray-800/60 shadow-sm space-y-4 flex flex-col justify-between">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-gray-800 pb-3">
                <PieChartIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <h2 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">
                    Payment Status
                </h2>
            </div>
            <div className="relative h-48 flex-1 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={[
                                { name: 'Paid', value: totalCompleted },
                                { name: 'Partial Pay', value: totalPending },
                                { name: 'Overdue', value: 2 },
                            ]}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={90}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {[
                                { name: 'Paid', value: totalCompleted },
                                { name: 'Partial Pay', value: totalPending },
                                { name: 'Overdue', value: 2 },
                            ].map((_, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={COLORS[index % COLORS.length]}
                                />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#0f172a',
                                borderRadius: '12px',
                                border: 'none',
                                color: '#fff',
                                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                            }}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-2 text-xs">
                {[
                    { name: 'Paid', value: totalCompleted, color: '#10b981' },
                    {
                        name: 'Partial Pay',
                        value: totalPending,
                        color: '#f59e0b',
                    },
                    { name: 'Overdue', value: 2, color: '#ef4444' },
                ].map((item) => (
                    <div
                        key={item.name}
                        className="flex items-center justify-between px-2"
                    >
                        <div className="flex items-center gap-2">
                            <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: item.color }}
                            />
                            <span className="text-slate-600 dark:text-slate-300 font-medium">
                                {item.name}
                            </span>
                        </div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                            {item.value}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
