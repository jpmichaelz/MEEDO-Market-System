export type * from './auth';
export type * from './maintenance';
export type * from './navigation';
export type * from './ui';

import type { Auth } from './auth';

export type SharedData = {
    name: string;
    auth: Auth;
    sidebarOpen: boolean;
    navigationBadges?: Record<string, number | string>;
    unread_notifications_count?: number;
    pending_toasts?: Array<{
        id: string;
        type: string;
        title: string;
        message: string;
        url: string | null;
        priority: string;
    }>;
    [key: string]: unknown;
};
