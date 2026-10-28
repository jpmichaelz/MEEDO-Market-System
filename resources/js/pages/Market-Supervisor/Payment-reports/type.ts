export type Period = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'all';

export type ReportType =
    | 'rcd'
    | 'daily_collection'
    | 'monthly_revenue'
    | 'vendor_delinquency'
    | 'stall_inventory';

export interface FinancialMetrics {
    total_collected: number;
    total_billed: number;
    total_outstanding: number;
    total_overdue: number;
    collection_rate: number;
    collection_growth_percent: number;
    completed_transactions_count: number;
    overdue_accounts_count: number;
    or_audit_summary?: {
        total_or_issued: number;
        earliest_or: string | null;
        latest_or: string | null;
        voided_count: number;
    };
}

export interface MonthlyTrendItem {
    label: string;
    month_num: number;
    revenue: number;
    collected: number;
    billed: number;
    balance: number;
}

export interface RevenueBySectionItem {
    section_id: number;
    section_name: string;
    revenue: number;
    total_stalls: number;
    occupied_stalls: number;
    occupancy_rate: number;
}

export interface RevenueByEstablishmentItem {
    establishment_id: number;
    name: string;
    revenue: number;
    total_stalls: number;
    occupied_stalls: number;
    vacant_stalls: number;
    maintenance_stalls?: number;
    occupancy_rate: number;
}

export interface OccupancyMetrics {
    total_stalls: number;
    occupied_stalls: number;
    vacant_stalls: number;
    maintenance_stalls: number;
    reserved_stalls: number;
    occupancy_rate: number;
}

export interface DelinquentAccountItem {
    rental_id: number;
    vendor_id: number;
    vendor_name: string;
    contact_number: string;
    stall_number: string;
    section_name: string;
    establishment_name: string;
    overdue_bills_count: number;
    oldest_due_date: string;
    days_overdue: number;
    aging_bucket?: 'days_1_30' | 'days_31_60' | 'days_61_90' | 'over_90';
    total_overdue_amount: number;
}

export interface RecentCollectionItem {
    payment_id: number;
    or_number: string;
    payment_tracking_number: string;
    vendor_name: string;
    stall_number: string;
    amount: number;
    payment_method: string;
    payment_date: string;
    collector_name: string;
}

export interface GeneratedReport {
    report_type: ReportType;
    report_title: string;
    reporting_period: string;
    filter_summary: string;
    records: Record<string, any>[];
    summary: Record<string, any>;
    fund?: string;
    date_formatted?: string;
    raw_date?: string;
    report_no?: string;
    accountable_officer?: {
        name: string;
        position: string;
    };
    liquidating_officer?: {
        name: string;
        position: string;
    };
    collections_section?: {
        af51: {
            type: string;
            serial_from: string;
            serial_to: string;
            amount: number;
        };
        total_amount: number;
    };
    accountability_forms?: {
        af51: {
            name: string;
            beginning: { qty: string | number; from: string; to: string };
            receipts: { qty: string | number; from: string; to: string };
            issued: { qty: string | number; from: string; to: string };
            ending: { qty: string | number; from: string; to: string };
        };
    };
    summary_collections?: {
        beginning_balance?: number | null;
        cash: number;
        checks?: number | null;
        total: number;
        remittance: number;
        balance?: number | null;
    };
    checks_list?: Array<{
        check_no: string;
        payee: string;
        amount: number;
    }>;
    amount_in_words?: string;
}

export interface ReportFilters {
    period: Period;
    year: number;
    month: number;
    date: string;
    establishment: string;
    section: string;
    report_type: ReportType;
    stall_status: string;
    payment_method: string;
    collector_id?: string;
    fund?: string;
    report_no?: string;
}

export interface ReferenceData {
    establishments: string[];
    sections: { section_id: number; section_name: string }[];
    collectors: { staff_id: number; first_name: string; last_name: string }[];
}

export interface AgingBucketItem {
    code: 'days_1_30' | 'days_31_60' | 'days_61_90' | 'over_90';
    label: string;
    sublabel: string;
    amount: number;
    accounts_count: number;
    percent_of_total: number;
    severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface AgingOfReceivables {
    total_arrears: number;
    critical_default_count: number;
    buckets: AgingBucketItem[];
}

export interface RevenueLeakageMetrics {
    monthly_potential: number;
    contracted_monthly: number;
    vacancy_loss: number;
    maintenance_loss: number;
    reserved_pipeline: number;
    total_leakage: number;
    utilization_yield_rate: number;
    leakage_rate: number;
}

export interface CollectorPerformanceItem {
    user_id: number;
    collector_name: string;
    position: string;
    total_collected: number;
    cash_collected: number;
    digital_collected: number;
    transactions_count: number;
    voided_count: number;
    share_percent: number;
}

export interface OperationalMetrics {
    maintenance: {
        total_tickets: number;
        open_tickets: number;
        resolved_tickets: number;
        urgent_open_count: number;
        avg_resolution_hours: number;
        issue_breakdown: Array<{
            issue_type: string;
            label: string;
            count: number;
        }>;
    };
    tenancy: {
        pending_applications: number;
        contested_stalls: number;
        pending_terminations: number;
        terminated_this_year: number;
    };
}

export interface ClientFilterDataset {
    stalls: Array<{
        stall_id: number;
        status: string;
        section_id: number;
        section_name: string;
        establishment_name: string;
    }>;
    payments: Array<{
        payment_id: number;
        amount: number;
        payment_date: string;
        payment_date_label: string;
        payment_method: string;
        or_number: string;
        vendor_name: string;
        stall_number: string;
        section_id?: number;
        section_name: string;
        establishment_name: string;
        collector_user_id: number;
        collector_name: string;
        collector_position: string;
    }>;
    bills: Array<{
        bill_id: number;
        rental_id: number;
        billing_date: string;
        due_date: string;
        amount_due: number;
        amount_paid: number;
        balance: number;
        status: string;
        is_overdue: boolean;
        days_overdue: number;
        aging_bucket: 'days_1_30' | 'days_31_60' | 'days_61_90' | 'over_90';
        vendor_name: string;
        stall_number: string;
        section_name: string;
        establishment_name: string;
    }>;
}

export interface AnalyticsProps {
    financialMetrics: FinancialMetrics;
    monthlyTrend: MonthlyTrendItem[];
    revenueBySection: RevenueBySectionItem[];
    revenueByEstablishment?: RevenueByEstablishmentItem[];
    occupancyMetrics: OccupancyMetrics;
    delinquentAccounts: DelinquentAccountItem[];
    recentCollections: RecentCollectionItem[];
    agingOfReceivables?: AgingOfReceivables;
    revenueLeakage?: RevenueLeakageMetrics;
    collectorPerformance?: CollectorPerformanceItem[];
    operationalMetrics?: OperationalMetrics;
    clientDataset?: ClientFilterDataset;
}

export interface PageProps {
    analytics: AnalyticsProps;
    generatedReport: GeneratedReport;
    filters: ReportFilters;
    referenceData: ReferenceData;
    auth: {
        user: {
            user_id?: number;
            first_name: string;
            last_name: string;
            username?: string;
            role: string | { value: string };
            [key: string]: any;
        };
    };
    [key: string]: unknown;
}
