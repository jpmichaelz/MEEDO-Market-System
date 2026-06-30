import { Link } from '@inertiajs/react';
import { Activity, ExternalLink } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';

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

const CompactRecentActivities: React.FC<CompactRecentActivitiesProps> = ({
    limit = 3,
    className = '',
}) => {
    const [activities, setActivities] = useState<ActivityItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchRecentActivities = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            console.log('Fetching recent activities...');
            const response = await fetch('/activity-logs/recent');

            console.log('Response status:', response.status);

            if (!response.ok) {
                throw new Error(
                    `Failed to fetch recent activities: ${response.status}`,
                );
            }

            const data = await response.json();
            console.log('Received data:', data);

            setActivities(data.slice(0, limit));
        } catch (err) {
            console.error('Error fetching recent activities:', err);
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    }, [limit]);

    useEffect(() => {
        fetchRecentActivities();
    }, [fetchRecentActivities]);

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
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;

        return date.toLocaleDateString();
    };

    if (loading) {
        return (
            <div
                className={`bg-white rounded-lg border border-gray-200 p-4 ${className}`}
            >
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-gray-800 flex items-center">
                        <Activity className="h-4 w-4 mr-2" />
                        Recent Activities
                    </h3>
                </div>
                <div className="space-y-2">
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
                className={`bg-white rounded-lg border border-gray-200 p-4 ${className}`}
            >
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-gray-800 flex items-center">
                        <Activity className="h-4 w-4 mr-2" />
                        Recent Activities
                    </h3>
                </div>
                <div className="text-center py-3 sm:py-4">
                    <Activity className="h-6 w-6 sm:h-8 sm:w-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-red-500 text-sm">Error: {error}</p>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={fetchRecentActivities}
                        className="mt-2"
                    >
                        Retry
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div
            className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3 sm:p-4 ${className}`}
        >
            <div className="flex items-center justify-between mb-3 sm:mb-4">
                <h3 className="text-sm font-semibold text-gray-800 dark:text-white flex items-center">
                    <Activity className="h-4 w-4 mr-2" />
                    Recent Activities ({activities.length})
                </h3>
                <Link href="/activity-logs">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-xs"
                    >
                        <ExternalLink className="h-3 w-3 mr-1" />
                        <span className="hidden sm:inline">View All</span>
                        <span className="sm:hidden">All</span>
                    </Button>
                </Link>
            </div>

            {activities.length === 0 ? (
                <div className="text-center py-4 sm:py-6">
                    <Activity className="h-6 w-6 sm:h-8 sm:w-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-gray-500 text-sm">
                        No recent activities
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {/* Mobile Card View */}
                    <div className="sm:hidden">
                        {activities.map((activity) => (
                            <div
                                key={`mobile-${activity.id}`}
                                className="bg-gray-50 rounded-lg p-3 border border-gray-200"
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center space-x-2 flex-1 min-w-0">
                                        <div
                                            className={`w-2 h-2 rounded-full flex-shrink-0 mt-1 ${
                                                activity.is_critical
                                                    ? 'bg-red-400'
                                                    : 'bg-blue-400'
                                            }`}
                                        ></div>
                                        <Badge
                                            variant="outline"
                                            className={`text-xs px-2 py-1 ${getBadgeColorClass(activity.action_badge_color)}`}
                                        >
                                            {activity.formatted_action}
                                        </Badge>
                                    </div>
                                    <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                                        {formatRelativeTime(
                                            activity.created_at,
                                        )}
                                    </span>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-gray-700 break-words">
                                        {activity.description}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        by{' '}
                                        {activity.user?.username || 'Unknown'}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Desktop Table View */}
                    <div className="hidden sm:block overflow-x-auto">
                        <table className="w-full min-w-[600px] table-fixed">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th
                                        className="text-left px-3 py-2 text-xs font-medium text-gray-500 uppercase"
                                        style={{ width: '25%' }}
                                    >
                                        Action
                                    </th>
                                    <th
                                        className="text-left px-3 py-2 text-xs font-medium text-gray-500 uppercase"
                                        style={{ width: '15%' }}
                                    >
                                        Date
                                    </th>
                                    <th
                                        className="text-left px-3 py-2 text-xs font-medium text-gray-500 uppercase"
                                        style={{ width: '20%' }}
                                    >
                                        User
                                    </th>
                                    <th
                                        className="text-left px-3 py-2 text-xs font-medium text-gray-500 uppercase"
                                        style={{ width: '40%' }}
                                    >
                                        Description
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {activities.map((activity) => (
                                    <tr key={`desktop-${activity.id}`}>
                                        <td className="px-3 py-2">
                                            <div className="flex items-center space-x-2">
                                                <div
                                                    className={`w-2 h-2 rounded-full flex-shrink-0 ${
                                                        activity.is_critical
                                                            ? 'bg-red-400'
                                                            : 'bg-blue-400'
                                                    }`}
                                                ></div>
                                                <Badge
                                                    variant="outline"
                                                    className={`text-xs px-2 py-1 ${getBadgeColorClass(activity.action_badge_color)}`}
                                                >
                                                    {activity.formatted_action}
                                                </Badge>
                                            </div>
                                        </td>
                                        <td className="px-3 py-2 text-xs text-gray-500">
                                            {formatRelativeTime(
                                                activity.created_at,
                                            )}
                                        </td>
                                        <td className="px-3 py-2 text-xs text-gray-500">
                                            {activity.user?.username ||
                                                'Unknown'}
                                        </td>
                                        <td className="px-3 py-2 text-xs text-gray-700">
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
