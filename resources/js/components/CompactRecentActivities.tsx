import { Link } from '@inertiajs/react';
import { useQuery } from '@tanstack/react-query';
import { Activity, ExternalLink } from 'lucide-react';
import React from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface ActivityItem {
    id: number;
    action: string;
    formatted_action: string;
    description: string;
    subject_name?: string;
    user: {
        user_id: number;
        username: string;
    };
    created_at: string;
    action_badge_color: string;
    is_critical: boolean;
}

interface CompactRecentActivitiesProps {
    limit?: number;
    className?: string;
}

const fetchRecentActivities = async (): Promise<ActivityItem[]> => {
    const response = await fetch('/activity-logs/recent');
    if (!response.ok) {
        throw new Error(
            `Failed to fetch recent activities: ${response.status}`,
        );
    }
    return response.json();
};

const CompactRecentActivities: React.FC<CompactRecentActivitiesProps> = ({
    limit = 3,
    className = '',
}) => {
    const {
        data: allActivities = [],
        isLoading: loading,
        error: queryError,
        refetch,
    } = useQuery({
        queryKey: ['activity-logs', 'recent'],
        queryFn: fetchRecentActivities,
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false,
    });

    const activities = allActivities.slice(0, limit);
    const error =
        queryError instanceof Error
            ? queryError.message
            : queryError
              ? 'An error occurred'
              : null;

    const getBadgeColorClass = (color: string) => {
        const colorMap: Record<string, string> = {
            green: 'bg-green-100 text-green-700 border-green-200',
            blue: 'bg-blue-100 text-blue-700 border-blue-200',
            red: 'bg-red-100 text-red-700 border-red-200',
            emerald: 'bg-emerald-100 text-emerald-700 border-emerald-200',
            gray: 'bg-gray-100 text-gray-700 border-gray-200',
        };
        return colorMap[color] || colorMap.gray;
    };

    const formatRelativeTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        if (diffMs < 60000) return 'Just now';
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;

        return date.toLocaleDateString();
    };

    if (loading) {
        return (
            <div
                className={`bg-slate-50 dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-800 p-2.5 ${className}`}
            >
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-semibold text-gray-800 flex items-center">
                        <Activity className="h-3.5 w-3.5 mr-1.5" />
                        Recent Activities
                    </h3>
                </div>
                <div className="space-y-1.5">
                    {[...Array(limit)].map((_, index) => (
                        <div key={index} className="animate-pulse">
                            <div className="h-2 bg-gray-200 rounded w-full mb-1"></div>
                            <div className="h-2 bg-gray-200 rounded w-3/4"></div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div
                className={`bg-slate-50 dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-800 p-2.5 ${className}`}
            >
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-semibold text-gray-800 flex items-center">
                        <Activity className="h-3.5 w-3.5 mr-1.5" />
                        Recent Activities
                    </h3>
                </div>
                <div className="text-center py-2">
                    <Activity className="h-5 w-5 mx-auto mb-1 text-gray-300" />
                    <p className="text-red-500 text-xs">Error: {error}</p>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => refetch()}
                        className="mt-1 h-6 px-2 text-xs"
                    >
                        Retry
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div
            className={`bg-slate-50 dark:bg-zinc-900 rounded-2xl border border-slate-200/90 dark:border-zinc-800 p-4 sm:p-5.5 shadow-sm transition-colors duration-300 ${className}`}
        >
            <div className="flex items-center justify-between mb-3.5">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center tracking-tight">
                    <Activity className="h-4 w-4 mr-2 text-blue-600 dark:text-blue-400" />
                    Recent Activities ({activities.length})
                </h3>
                <Link href="/activity-logs">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-7.5 px-3 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400 rounded-lg cursor-pointer"
                    >
                        <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                        <span className="hidden sm:inline">View All</span>
                        <span className="sm:hidden">All</span>
                    </Button>
                </Link>
            </div>

            {activities.length === 0 ? (
                <div className="text-center py-3">
                    <Activity className="h-5 w-5 mx-auto mb-1 text-gray-300" />
                    <p className="text-gray-500 text-xs">
                        No recent activities
                    </p>
                </div>
            ) : (
                <div className="space-y-2">
                    {/* Mobile Card View */}
                    <div className="sm:hidden space-y-2">
                        {activities.map((activity) => (
                            <div
                                key={`mobile-${activity.id}`}
                                className="bg-white dark:bg-zinc-800/80 rounded-xl p-2.5 border border-slate-200/80 dark:border-zinc-700/80 shadow-2xs"
                            >
                                <div className="flex items-start justify-between mb-1">
                                    <div className="flex items-center space-x-1.5 flex-1 min-w-0">
                                        <div
                                            className={`w-1.5 h-1.5 rounded-full flex-shrink-0 mt-0.5 ${
                                                activity.is_critical
                                                    ? 'bg-red-400'
                                                    : 'bg-blue-400'
                                            }`}
                                        ></div>
                                        <Badge
                                            variant="outline"
                                            className={`text-[10px] px-1.5 py-0.2 ${getBadgeColorClass(activity.action_badge_color)}`}
                                        >
                                            {activity.formatted_action}
                                        </Badge>
                                    </div>
                                    <span className="text-[10px] text-slate-500 dark:text-zinc-400 flex-shrink-0 ml-2">
                                        {formatRelativeTime(
                                            activity.created_at,
                                        )}
                                    </span>
                                </div>
                                <div className="space-y-0.5">
                                    <p className="text-xs text-slate-700 dark:text-zinc-200 break-words">
                                        {activity.description}
                                    </p>
                                    <p className="text-[10px] text-slate-500 dark:text-zinc-400">
                                        by{' '}
                                        {activity.user?.username || 'Unknown'}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Desktop Table View */}
                    <div className="hidden sm:block overflow-x-auto">
                        <table className="w-full min-w-[550px] table-fixed">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                                <tr>
                                    <th scope="col"
                                        className="text-left px-2.5 py-1 text-[11px] font-medium text-gray-500 dark:text-gray-400 uppercase"
                                        style={{ width: '25%' }}
                                    >
                                        Action
                                    </th>
                                    <th scope="col"
                                        className="text-left px-2.5 py-1 text-[11px] font-medium text-gray-500 dark:text-gray-400 uppercase"
                                        style={{ width: '15%' }}
                                    >
                                        Date
                                    </th>
                                    <th scope="col"
                                        className="text-left px-2.5 py-1 text-[11px] font-medium text-gray-500 dark:text-gray-400 uppercase"
                                        style={{ width: '20%' }}
                                    >
                                        User
                                    </th>
                                    <th scope="col"
                                        className="text-left px-2.5 py-1 text-[11px] font-medium text-gray-500 dark:text-gray-400 uppercase"
                                        style={{ width: '40%' }}
                                    >
                                        Description
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {activities.map((activity) => (
                                    <tr key={`desktop-${activity.id}`}>
                                        <td className="px-2.5 py-1.5">
                                            <div className="flex items-center space-x-1.5">
                                                <div
                                                    className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                                                        activity.is_critical
                                                            ? 'bg-red-400'
                                                            : 'bg-blue-400'
                                                    }`}
                                                ></div>
                                                <Badge
                                                    variant="outline"
                                                    className={`text-[10px] px-1.5 py-0.2 ${getBadgeColorClass(activity.action_badge_color)}`}
                                                >
                                                    {activity.formatted_action}
                                                </Badge>
                                            </div>
                                        </td>
                                        <td className="px-2.5 py-1.5 text-xs text-gray-500 dark:text-gray-400">
                                            {formatRelativeTime(
                                                activity.created_at,
                                            )}
                                        </td>
                                        <td className="px-2.5 py-1.5 text-xs text-gray-500 dark:text-gray-400">
                                            {activity.user?.username ||
                                                'Unknown'}
                                        </td>
                                        <td className="px-2.5 py-1.5 text-xs text-gray-700 dark:text-gray-300">
                                            <div
                                                className="whitespace-normal break-words"
                                                title={activity.description}
                                            >
                                                {activity.description}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CompactRecentActivities;
