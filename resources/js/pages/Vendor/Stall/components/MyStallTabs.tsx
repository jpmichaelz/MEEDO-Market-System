import { History, Store } from 'lucide-react';
import React from 'react';

interface MyStallTabsProps {
    activeTab: 'active' | 'history';
    onTabChange: (tab: 'active' | 'history') => void;
    totalActiveStalls: number;
    totalTerminatedStalls: number;
}

export const MyStallTabs: React.FC<MyStallTabsProps> = ({
    activeTab,
    onTabChange,
    totalActiveStalls,
    totalTerminatedStalls,
}) => {
    return (
        <div role="tablist" aria-label="Stall Status Filter" className="flex items-center gap-2">
            <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'active'}
                onClick={() => onTabChange('active')}
                className={`flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer active:scale-95 ${
                    activeTab === 'active'
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
                        : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-900 dark:hover:text-white'
                }`}
            >
                <Store size={14} />
                <span>Active Stalls</span>
                <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        activeTab === 'active'
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-200 dark:bg-zinc-700 text-slate-700 dark:text-slate-300'
                    }`}
                >
                    {totalActiveStalls}
                </span>
            </button>

            {totalTerminatedStalls > 0 && (
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'history'}
                    onClick={() => onTabChange('history')}
                    className={`flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer active:scale-95 ${
                        activeTab === 'history'
                            ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs'
                            : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-rose-600 dark:hover:text-rose-400'
                    }`}
                >
                    <History size={14} />
                    <span>Lease History</span>
                    <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                            activeTab === 'history'
                                ? 'bg-white/20 text-white'
                                : 'bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                        }`}
                    >
                        {totalTerminatedStalls}
                    </span>
                </button>
            )}
        </div>
    );
};
