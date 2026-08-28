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
    vendor?: {
        address: string;
        approval_status: string;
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
