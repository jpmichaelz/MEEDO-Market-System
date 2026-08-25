export interface LogEntry {
    id: number;
    action: string;
    formatted_action: string;
    description: string;
    subject_name?: string;
    subject_id?: number;
    user: {
        id: number;
        username: string;
    };
    created_at: string;
    action_badge_color: string;
    is_critical: boolean;
}

export interface FilterOptions {
    actions: Record<string, string>;
    subject_types: Array<{ value: string; label: string }>;
    users: Array<{ value: number; label: string }>;
}

export interface ActivityLogsPageProps {
    logs: {
        data: LogEntry[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    filters: FilterOptions;
    currentFilters: {
        action?: string;
        subject_type?: string;
        user_id?: number;
        start_date?: string;
        end_date?: string;
        search?: string;
    };
    permissions: {
        can_view_all: boolean;
        can_export: boolean;
        can_clear_logs: boolean;
    };
}
