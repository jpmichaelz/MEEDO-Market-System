import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

interface StallUtilizationData {
    name: string;
    value: number;
}

interface StallUtilizationChartProps {
    data: StallUtilizationData[];
}

export default function StallUtilizationChart({
    data,
}: StallUtilizationChartProps) {
    return (
        <ResponsiveContainer width="100%" height="100%">
            <PieChart>
                <defs>
                    {/* Blue Gradients */}
                    <linearGradient
                        id="occupiedBlue"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                    >
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#1d4ed8" />
                    </linearGradient>

                    <linearGradient id="vacantBlue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#93c5fd" />
                        <stop offset="100%" stopColor="#60a5fa" />
                    </linearGradient>
                </defs>

                <Pie
                    data={data}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    innerRadius={36}
                    outerRadius={54}
                    paddingAngle={3}
                    stroke="none"
                >
                    {data.map((entry, index) => (
                        <Cell
                            key={index}
                            fill={
                                index === 0
                                    ? 'url(#occupiedBlue)'
                                    : 'url(#vacantBlue)'
                            }
                            className="hover:opacity-80 transition"
                        />
                    ))}
                </Pie>

                <Tooltip
                    contentStyle={{
                        borderRadius: '8px',
                        border: 'none',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        fontSize: '11px',
                        padding: '4px 8px',
                    }}
                />
            </PieChart>
        </ResponsiveContainer>
    );
}
