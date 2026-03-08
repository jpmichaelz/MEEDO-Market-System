import { Badge } from '@/components/ui/badge';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';

export interface Notification {
    id: number;
    title: string;
    message: string;
    time: string;
    type: 'new' | 'payment' | 'system' | 'report';
    read: boolean;
}

interface NotificationItemProps {
    notification: Notification;
    onClick?: () => void;
}

export default function NotificationItem({ notification, onClick }: NotificationItemProps) {
    const getNotificationColor = (type: Notification['type']) => {
        switch (type) {
            case 'new':
                return 'bg-blue-500';
            case 'payment':
                return 'bg-green-500';
            case 'system':
                return 'bg-gray-500';
            case 'report':
                return 'bg-purple-500';
            default:
                return 'bg-gray-500';
        }
    };

    const getBadgeVariant = (type: Notification['type']) => {
        switch (type) {
            case 'new':
                return 'default';
            case 'payment':
                return 'outline';
            case 'system':
                return 'outline';
            case 'report':
                return 'outline';
            default:
                return 'outline';
        }
    };

    const getBadgeText = (type: Notification['type']) => {
        switch (type) {
            case 'new':
                return 'New';
            case 'payment':
                return 'Payment';
            case 'system':
                return 'System';
            case 'report':
                return 'Report';
            default:
                return 'Info';
        }
    };

    const getBadgeClass = (type: Notification['type']) => {
        switch (type) {
            case 'payment':
                return 'border-green-500 text-green-600';
            default:
                return '';
        }
    };

    return (
        <DropdownMenuItem 
            className={`flex flex-col items-start p-3 cursor-pointer ${
                !notification.read ? 'bg-blue-50/50' : 'opacity-70'
            }`}
            onClick={onClick}
        >
            <div className="flex items-start justify-between w-full">
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                        {!notification.read && (
                            <div className={`w-2 h-2 ${getNotificationColor(notification.type)} rounded-full`}></div>
                        )}
                        <span className="font-medium text-sm">{notification.title}</span>
                        <Badge
                            variant={getBadgeVariant(notification.type)}
                            className={`text-xs ${getBadgeClass(notification.type)}`}
                        >
                            {getBadgeText(notification.type)}
                        </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">
                        {notification.message}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {notification.time}
                    </p>
                </div>
            </div>
        </DropdownMenuItem>
    );
}
