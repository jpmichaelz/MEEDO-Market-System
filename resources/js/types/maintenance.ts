export type TicketIssueType =
    | 'electrical'
    | 'plumbing'
    | 'roof_leak'
    | 'structural'
    | 'pest_control'
    | 'cleanliness'
    | 'other';

export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';

export type TicketStatus = 'pending' | 'in_progress' | 'resolved' | 'cancelled';

export interface MaintenanceStaff {
    staff_id: number;
    first_name: string;
    last_name: string;
    position?: string;
    contact_number?: string;
}

export interface MaintenanceStall {
    stall_id: number;
    stall_number: string;
    establishment?: {
        id: number;
        name: string;
    };
    section?: {
        section_id: number;
        section_name: string;
    };
}

export interface MaintenanceTicket {
    ticket_id: number;
    ticket_number: string;
    stall_id: number;
    vendor_id: number;
    issue_type: TicketIssueType;
    title: string;
    description: string;
    photo_path?: string | null;
    photo_url?: string | null;
    priority: TicketPriority;
    status: TicketStatus;
    assigned_staff_id?: number | null;
    resolution_notes?: string | null;
    resolved_at?: string | null;
    created_at: string;
    updated_at: string;
    stall?: MaintenanceStall;
    vendor?: {
        vendor_id: number;
        first_name: string;
        last_name: string;
        contact_number?: string;
        user?: {
            user_id: number;
            email: string;
        };
    };
    assigned_staff?: MaintenanceStaff;
}

export interface MaintenanceCounts {
    total: number;
    pending: number;
    in_progress: number;
    resolved: number;
    urgent?: number;
}
