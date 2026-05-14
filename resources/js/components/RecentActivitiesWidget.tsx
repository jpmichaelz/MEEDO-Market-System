import { Link } from '@inertiajs/react';
import { Activity, Clock, ExternalLink, User } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

interface ActivityItem {
    id: number;
    action: string;
    formatted_action: string;
    description: string;
    subject_name?: string;
    user: {
        id: number;
        username: string;
    };
    created_at: string;
    action_badge_color: string;
    is_critical: boolean;
}

interface RecentActivitiesWidgetProps {
    title?: string;
    limit?: number;
    showViewAll?: boolean;
    className?: string;
}

const RecentActivitiesWidget: React.FC<RecentActivitiesWidgetProps> = ({
    title = 'Recent Activities',
    limit = 5,
    showViewAll = true,
    className = '',
}) => {
    const [activities, setActivities] = useState<ActivityItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchRecentActivities = React.useCallback(async () => {
        try {
            setLoading(true);
            const response = await fetch('/activity-logs/recent');

            if (!response.ok) {
                throw new Error('Failed to fetch recent activities');
            }

            const data = await response.json();
            setActivities(data.slice(0, limit));
        } catch (err) {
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
            green: 'bg-green-100 text-green-800',
            blue: 'bg-blue-100 text-blue-800',
            red: 'bg-red-100 text-red-800',
            emerald: 'bg-emerald-100 text-emerald-800',
            gray: 'bg-gray-100 text-gray-800',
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
        if (diffMins < 60) return `${diffMins} min ago`;
        if (diffHours < 24)
            return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        if (diffDays < 7)
            return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

        return date.toLocaleDateString();
    };

    if (loading) {
        return (
            <Card className={className}>
                <CardHeader>
                    <CardTitle className="flex items-center">
                        <Activity className="h-5 w-5 mr-2" />
                        {title}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {[...Array(limit)].map((_, index) => (
                            <div key={index} className="animate-pulse">
                                <div className="flex items-start space-x-3">
                                    <div className="h-2 w-2 bg-gray-200 rounded-full mt-2"></div>
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (error) {
        return (
            <Card className={className}>
                <CardHeader>
                    <CardTitle className="flex items-center">
                        <Activity className="h-5 w-5 mr-2" />
                        {title}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-4">
                        <Activity className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p className="text-gray-500">
                            Unable to load activities
                        </p>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={fetchRecentActivities}
                            className="mt-2"
                        >
                            Retry
                        </Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className={className}>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <CardTitle className="flex items-center">
                        <Activity className="h-5 w-5 mr-2" />
                        {title}
                    </CardTitle>
                    {showViewAll && (
                        <Link href="/activity-logs">
                            <Button variant="ghost" size="sm">
                                <ExternalLink className="h-4 w-4 mr-1" />
                                View All
                            </Button>
                        </Link>
                    )}
                </div>
                <CardDescription>
                    Latest system activities filtered by your role
                </CardDescription>
            </CardHeader>
            <CardContent>
                {activities.length === 0 ? (
                    <div className="text-center py-4">
                        <Activity className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p className="text-gray-500">No recent activities</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {activities.map((activity) => (
                            <div
                                key={activity.id}
                                className="flex items-start space-x-3"
                            >
                                <div
                                    className={`mt-1 w-2 h-2 rounded-full ${
                                        activity.is_critical
                                            ? 'bg-red-400'
                                            : 'bg-blue-400'
                                    }`}
                                ></div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center space-x-2 mb-1">
                                        <Badge
                                            variant="secondary"
                                            className={`text-xs ${getBadgeColorClass(activity.action_badge_color)}`}
                                        >
                                            {activity.formatted_action}
                                        </Badge>
                                        <span className="text-xs text-gray-500 flex items-center">
                                            <Clock className="h-3 w-3 mr-1" />
                                            {formatRelativeTime(
                                                activity.created_at,
                                            )}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-700 truncate">
                                        {activity.description}
                                    </p>
                                    <div className="flex items-center mt-1 text-xs text-gray-500">
                                        <User className="h-3 w-3 mr-1" />
                                        {activity.user.username}
                                        {activity.subject_name && (
                                            <>
                                                <span className="mx-1">•</span>
                                                <span>
                                                    {activity.subject_name}
                                                </span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default RecentActivitiesWidget;
