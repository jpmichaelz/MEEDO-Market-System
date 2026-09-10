export type User = {
    user_id: number;
    username: string;
    first_name: string | null;
    last_name: string | null;
    email: string | null;
    role: string;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    unread_notifications_count?: number;
    pending_toasts?: Array<{
        id: string;
        type: string;
        title: string;
        message: string;
        url: string | null;
        priority: string;
    }>;
    vendor?: {
        vendor_id: number;
        first_name?: string;
        last_name?: string;
        email?: string;
        contact_number?: string;
        account_status?: string;
        address: string;
        approval_status: string;
        loi_status?: string | null;
        [key: string]: unknown;
    } | null;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
