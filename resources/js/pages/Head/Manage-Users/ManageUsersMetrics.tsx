import { CreditCard, Shield, Store, Users } from 'lucide-react';
import type { User } from './types';

interface ManageUsersMetricsProps {
    users: User[];
    activeRole: string;
    onSelectRole: (role: string) => void;
}

export default function ManageUsersMetrics({
    users,
    activeRole,
    onSelectRole,
}: ManageUsersMetricsProps) {
    const totalUsers = users.length;
    const totalSupervisors = users.filter(
        (u) => u.role === 'market_supervisor',
    ).length;
    const totalCollectors = users.filter(
        (u) => u.role === 'revenue_clerk_collector',
    ).length;
    const totalVendors = users.filter((u) => u.role === 'vendor').length;

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Card 1: All Users */}
            <div
                onClick={() => onSelectRole('')}
                className={`relative cursor-pointer rounded-xl p-3.5 border transition-all duration-200 overflow-hidden group ${
                    activeRole === ''
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md scale-[1.01]'
                        : 'bg-white dark:bg-[#161B26] text-slate-900 dark:text-white border-slate-200 dark:border-white/5 shadow-xs hover:border-blue-400 dark:hover:border-blue-500/50 hover:shadow-md'
                }`}
            >
                <div className="flex items-center justify-between">
                    <div>
                        <p
                            className={`text-xs font-semibold uppercase tracking-wider ${
                                activeRole === ''
                                    ? 'text-blue-100'
                                    : 'text-slate-500 dark:text-gray-400'
                            }`}
                        >
                            Total Accounts
                        </p>
                        <p className="text-2xl font-bold mt-0.5">
                            {totalUsers.toLocaleString()}
                        </p>
                    </div>
                    <div
                        className={`p-2.5 rounded-lg ${
                            activeRole === ''
                                ? 'bg-white/20 text-white'
                                : 'bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400'
                        }`}
                    >
                        <Users className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {/* Card 2: Market Supervisors */}
            <div
                onClick={() => onSelectRole('market_supervisor')}
                className={`relative cursor-pointer rounded-xl p-3.5 border transition-all duration-200 overflow-hidden group ${
                    activeRole === 'market_supervisor'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md scale-[1.01]'
                        : 'bg-white dark:bg-[#161B26] text-slate-900 dark:text-white border-slate-200 dark:border-white/5 shadow-xs hover:border-indigo-400 dark:hover:border-indigo-500/50 hover:shadow-md'
                }`}
            >
                <div className="flex items-center justify-between">
                    <div>
                        <p
                            className={`text-xs font-semibold uppercase tracking-wider ${
                                activeRole === 'market_supervisor'
                                    ? 'text-indigo-100'
                                    : 'text-slate-500 dark:text-gray-400'
                            }`}
                        >
                            Supervisors
                        </p>
                        <p className="text-2xl font-bold mt-0.5">
                            {totalSupervisors.toLocaleString()}
                        </p>
                    </div>
                    <div
                        className={`p-2.5 rounded-lg ${
                            activeRole === 'market_supervisor'
                                ? 'bg-white/20 text-white'
                                : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
                        }`}
                    >
                        <Shield className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {/* Card 3: RCC */}
            <div
                onClick={() => onSelectRole('revenue_clerk_collector')}
                className={`relative cursor-pointer rounded-xl p-3.5 border transition-all duration-200 overflow-hidden group ${
                    activeRole === 'revenue_clerk_collector'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-md scale-[1.01]'
                        : 'bg-white dark:bg-[#161B26] text-slate-900 dark:text-white border-slate-200 dark:border-white/5 shadow-xs hover:border-emerald-400 dark:hover:border-emerald-500/50 hover:shadow-md'
                }`}
            >
                <div className="flex items-center justify-between">
                    <div>
                        <p
                            className={`text-xs font-semibold uppercase tracking-wider ${
                                activeRole === 'revenue_clerk_collector'
                                    ? 'text-emerald-100'
                                    : 'text-slate-500 dark:text-gray-400'
                            }`}
                        >
                            RCC Collectors
                        </p>
                        <p className="text-2xl font-bold mt-0.5">
                            {totalCollectors.toLocaleString()}
                        </p>
                    </div>
                    <div
                        className={`p-2.5 rounded-lg ${
                            activeRole === 'revenue_clerk_collector'
                                ? 'bg-white/20 text-white'
                                : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400'
                        }`}
                    >
                        <CreditCard className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {/* Card 4: Vendors */}
            <div
                onClick={() => onSelectRole('vendor')}
                className={`relative cursor-pointer rounded-xl p-3.5 border transition-all duration-200 overflow-hidden group ${
                    activeRole === 'vendor'
                        ? 'bg-amber-600 text-white border-amber-600 shadow-md scale-[1.01]'
                        : 'bg-white dark:bg-[#161B26] text-slate-900 dark:text-white border-slate-200 dark:border-white/5 shadow-xs hover:border-amber-400 dark:hover:border-amber-500/50 hover:shadow-md'
                }`}
            >
                <div className="flex items-center justify-between">
                    <div>
                        <p
                            className={`text-xs font-semibold uppercase tracking-wider ${
                                activeRole === 'vendor'
                                    ? 'text-amber-100'
                                    : 'text-slate-500 dark:text-gray-400'
                            }`}
                        >
                            Vendors
                        </p>
                        <p className="text-2xl font-bold mt-0.5">
                            {totalVendors.toLocaleString()}
                        </p>
                    </div>
                    <div
                        className={`p-2.5 rounded-lg ${
                            activeRole === 'vendor'
                                ? 'bg-white/20 text-white'
                                : 'bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400'
                        }`}
                    >
                        <Store className="w-5 h-5" />
                    </div>
                </div>
            </div>
        </div>
    );
}
