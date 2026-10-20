export interface LogUser {
    id?: number;
    user_id?: number;
    username: string;
    email?: string;
    role?: string;
}

export interface LogEntry {
    id: number;
    user_id?: number | null;
    action: string;
    formatted_action?: string;
    description: string;
    subject_type?: string | null;
    subject_name?: string | null;
    subject_id?: number | null;
    user_agent?: string | null;
    ip_address?: string | null;
    properties?: {
        old?: Record<string, any>;
        new?: Record<string, any>;
    } | null;
    user?: LogUser | null;
    created_at: string;
    updated_at?: string;
    action_badge_color?: string;
    is_critical?: boolean;
}

export interface FilterOptions {
    actions: Record<string, string>;
    subject_types: Array<{ value: string; label: string }>;
    users: Array<{ value: number; label: string }>;
}

export interface ActivityLogsPageProps {
    logs:
        | {
              data: LogEntry[];
              current_page?: number;
              last_page?: number;
              per_page?: number;
              total?: number;
              from?: number | null;
              to?: number | null;
              links?: Array<{ url: string | null; label: string; active: boolean; page?: number }>;
          }
        | LogEntry[];
    filters: FilterOptions;
    currentFilters?: {
        action?: string;
        subject_type?: string;
        user_id?: number | string;
        start_date?: string;
        end_date?: string;
        search?: string;
    };
    permissions: {
        role?: string;
        can_view_all: boolean;
        can_export: boolean;
        can_clear_logs: boolean;
    };
}
