import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts';

interface EstablishmentOccupancyChartProps {
    data: { name: string; Occupied: number; Vacant: number }[];
}

export function EstablishmentOccupancyChart({ data }: EstablishmentOccupancyChartProps) {
    return (
        <div className="lg:col-span-3 bg-white dark:bg-gray-900 p-5 rounded-2xl border border-slate-200/60 dark:border-gray-800/60 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-gray-800 pb-3">
                <h2 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">
                    Stalls Occupancy Status
                </h2>
            </div>
            <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-gray-800" />
                        <XAxis
                            dataKey="name"
                            stroke="#94a3b8"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#0f172a',
                                borderRadius: '12px',
                                border: 'none',
                                color: '#fff',
                                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                            }}
                        />
                        <Bar dataKey="Occupied" stackId="a" radius={[4, 4, 0, 0]}>
                            {data.map((_, index) => (
                                <Cell key={`occupied-${index}`} fill="#10b981" />
                            ))}
                        </Bar>
                        <Bar dataKey="Vacant" stackId="a" radius={[4, 4, 0, 0]}>
                            {data.map((_, index) => (
                                <Cell key={`vacant-${index}`} fill="#64748b" />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
