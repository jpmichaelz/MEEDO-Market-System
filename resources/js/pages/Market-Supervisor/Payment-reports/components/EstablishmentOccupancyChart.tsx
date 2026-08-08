import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export interface EstablishmentChartItem {
    name: string;
    Occupied: number;
    Vacant: number;
}

interface EstablishmentOccupancyChartProps {
    data: EstablishmentChartItem[];
}

export function EstablishmentOccupancyChart({ data }: EstablishmentOccupancyChartProps) {
    return (
        <div className="lg:col-span-2 bg-slate-50/80 dark:bg-slate-900/80 p-2.5 sm:p-3 rounded-lg border border-slate-200/60 dark:border-slate-800 shadow-xs backdrop-blur-sm transition-colors duration-300 space-y-1.5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
                <h2 className="font-semibold text-[11px] uppercase tracking-wide text-slate-700 dark:text-slate-200">
                    Occupancy by Establishment
                </h2>
                <span className="text-[10px] sm:text-[11px] font-medium text-slate-500">
                    Stall Capacity Split
                </span>
            </div>
            <div className="h-36 md:h-40">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#0f172a',
                                borderRadius: '8px',
                                border: 'none',
                                color: '#fff',
                                fontSize: '11px',
                                padding: '4px 8px',
                            }}
                        />
                        <Bar dataKey="Occupied" name="Occupied" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Vacant" name="Vacant" fill="#93c5fd" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
