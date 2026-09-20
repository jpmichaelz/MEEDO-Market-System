import React, { Suspense } from 'react';

const StallUtilizationChart = React.lazy(
    () => import('./StallUtilizationChart'),
);

interface StallUtilizationData {
    name: string;
    value: number;
}

interface StallUtilizationProps {
    occupied: number;
    available: number;
}

export default function StallUtilization({
    occupied,
    available,
}: StallUtilizationProps) {
    const stallUtilizationData: StallUtilizationData[] = [
        { name: 'Occupied', value: occupied },
        { name: 'Vacant', value: available },
    ];

    const total = stallUtilizationData.reduce(
        (sum, item) => sum + item.value,
        0,
    );
    const occupancyPercentage =
        total > 0
            ? Math.round((stallUtilizationData[0].value / total) * 100)
            : 0;

    return (
        <div className="bg-slate-50 dark:bg-[#161B26] p-3.5 sm:p-4.5 rounded-2xl shadow-sm border border-slate-200/90 dark:border-slate-800 transition-all duration-200 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                <h2 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                    Stall Utilization
                </h2>
                <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-md">
                    {occupancyPercentage}% Occupied
                </span>
            </div>

            <div className="relative h-36 md:h-40">
                <Suspense
                    fallback={
                        <div className="w-full h-full flex items-center justify-center">
                            <div className="size-24 rounded-full border-4 border-slate-200 dark:border-slate-800 border-t-blue-500 animate-spin" />
                        </div>
                    }
                >
                    <StallUtilizationChart data={stallUtilizationData} />
                </Suspense>

                {/* CENTER LABEL */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <p className="text-base md:text-lg font-bold text-gray-900 dark:text-white leading-none">
                        {occupancyPercentage}%
                    </p>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                        Occupied
                    </p>
                </div>
            </div>

            {/* SIMPLE LEGEND */}
            <div className="flex justify-center gap-3 mt-1.5">
                {stallUtilizationData.map((item, index) => (
                    <div key={item.name} className="flex items-center gap-1.5">
                        <div
                            className="w-2 h-2 rounded-full"
                            style={{
                                background:
                                    index === 0
                                        ? 'linear-gradient(135deg,#3b82f6,#1d4ed8)'
                                        : 'linear-gradient(135deg,#93c5fd,#60a5fa)',
                            }}
                        />
                        <span className="text-[11px] text-gray-700 dark:text-gray-300">
                            {item.name} ({item.value})
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
