import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts';

interface EstablishmentOccupancyChartProps {
    data: { name: string; Occupied: number; Vacant: number }[];
}

export function EstablishmentOccupancyChart({ data }: EstablishmentOccupancyChartProps) {
    return (
        <div className="lg:col-span-3 bg-slate-50/80 dark:bg-slate-900/80 p-3.5 rounded-xl border border-slate-200/60 dark:border-slate-800 shadow-xs backdrop-blur-sm transition-colors duration-300 space-y-2">
            <div className="flex items-center justify-between">
                <h2 className="font-semibold text-xs uppercase tracking-wide text-slate-700 dark:text-slate-200">
                    Stalls Occupancy Status
                </h2>
                <span className="text-[11px] font-medium text-slate-500">
                    By Establishment
                </span>
            </div>
            <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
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
                                borderRadius: '8px',
                                border: 'none',
                                color: '#fff',
                                fontSize: '12px',
                            }}
                        />
                        <Bar dataKey="Occupied" stackId="a" radius={[4, 4, 0, 0]}>
                            {data.map((_, index) => (
                                <Cell key={`occupied-${index}`} fill="#3b82f6" />
                            ))}
                        </Bar>
                        <Bar dataKey="Vacant" stackId="a" radius={[4, 4, 0, 0]}>
                            {data.map((_, index) => (
                                <Cell key={`vacant-${index}`} fill="#93c5fd" />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
