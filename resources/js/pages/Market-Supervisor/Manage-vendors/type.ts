export interface vendor {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    contact_number: string;
    role: string;
    vendor?: {
        stall_name?: string;
        stall_number?: string;
        account_status?: string;
        approval_status?: string;
    } | null;
    created_at: string;
}

export type Filters = {
    search: string;
    role: string;
    supervisor_id: string;
    sort: string;
};

export type PaginatedUsers = {
    data: vendor[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
};

export type RoleBadgeVariant = 'default' | 'secondary' | 'outline' | 'destructive';
