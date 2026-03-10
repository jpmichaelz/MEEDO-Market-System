export interface vendor {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    contact_number: string;
    role: string;
    image_url: string;
    vendor?: {
        first_name?: string;
        last_name?: string;
        contact?: string;
        email?: string;
        address?: string;
        age?: number;
        sex?: 'male' | 'female';
        residence?: string;
        civil_status?: string;
        occupation?: string;
        annual_gross_income?: number;
        stall_name?: string;
        stall_number?: string;
        account_status?: string;
        approval_status?: string;
        rejection_reason?: string;
        letter_of_intent?: {
            file_path?: string;
            reviewed_by?: number;
            review_date?: string;
            reviewer?: {
                user_id: number;
                first_name: string;
                last_name: string;
            };
        } | null;
    } | null;
    created_at: string;
}

export type Filters = {
    search: string;
    role: string;
    supervisor_id: string;
    sort: string;
    sortBy: string; // 'name' or 'date'
    approval_status: string;
};

export type PaginatedUsers = {
    data: vendor[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
};

export type RoleBadgeVariant =
    | 'default'
    | 'secondary'
    | 'outline'
    | 'destructive';
