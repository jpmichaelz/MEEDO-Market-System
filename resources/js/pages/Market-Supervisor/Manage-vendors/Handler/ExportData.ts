import Swal from 'sweetalert2';
import type { SweetAlertResult } from 'sweetalert2';
import { toast } from 'sonner';
import type { vendor } from '../type';

export class ExportDataHandler {
    static handleExportClick(vendors: vendor[], onOpenModal: () => void): void {
        if (!vendors || vendors.length === 0) {
            toast.error('No vendors available to export.');
            return;
        }
        onOpenModal();
    }

    static confirmAndExport(
        vendors: vendor[],
        onExported?: () => void,
    ): void {
        if (!vendors || vendors.length === 0) {
            toast.error('No vendors available to export.');
            return;
        }

        const count = vendors.length;
        const vendorLabel = count === 1 ? 'vendor' : 'vendors';

        Swal.fire({
            title: 'Export vendor data?',
            text: `You are about to export ${count} ${vendorLabel} to a CSV file.`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#059669',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, export',
        }).then((result: SweetAlertResult) => {
            if (result.isConfirmed) {
                ExportDataHandler.exportVendorsToCSV(vendors);
                onExported?.();
            }
        });
    }

    static exportVendorsToCSV(vendors: vendor[]): void {
        if (!vendors || vendors.length === 0) {
            toast.error('No vendors available to export.');
            return;
        }

        try {
            const headers = [
                'Vendor ID',
                'Full Name',
                'First Name',
                'Last Name',
                'Email',
                'Contact Number',
                'Role',
                'Approval Status',
                'Stall Number',
                'Establishment',
                'Rental Status',
                'Home Address',
                'Residence',
                'Age',
                'Sex',
                'Civil Status',
                'Occupation',
                'Annual Gross Income (PHP)',
                'Registration Date',
            ];

            const escapeCSV = (val: unknown): string => {
                if (val === null || val === undefined) return '';
                const str = String(val).trim();
                if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                    return `"${str.replace(/"/g, '""')}"`;
                }
                return str;
            };

            const rows = vendors.map((v) => {
                const firstName = v.vendor_first_name ?? v.vendor?.first_name ?? v.first_name ?? '';
                const lastName = v.vendor_last_name ?? v.vendor?.last_name ?? v.last_name ?? '';
                const fullName = `${firstName} ${lastName}`.trim();
                const email = v.email ?? v.vendor?.email ?? 'N/A';
                const contactNumber = v.contact_number ?? v.vendor?.contact_number ?? 'N/A';
                const role = v.role ?? 'vendor';
                const approvalStatus = v.vendor?.approval_status ?? v.approval_status ?? 'pending';
                const stallNumber = v.stall_number ?? v.vendor?.stall_number ?? 'Not yet applied';
                const establishment = v.establishment ?? 'N/A';
                const rentalStatus = v.rental_status ?? 'N/A';
                const address = v.address ?? v.vendor?.address ?? 'N/A';
                const residence = v.residence ?? v.vendor?.residence ?? 'N/A';
                const age = v.age ?? 'N/A';
                const sex = v.sex ?? v.vendor?.sex ?? 'N/A';
                const civilStatus = v.civil_status ?? v.vendor?.civil_status ?? 'N/A';
                const occupation = v.occupation ?? v.vendor?.occupation ?? 'N/A';
                const annualIncome = v.annual_gross_income ?? v.vendor?.annual_gross_income ?? 'N/A';
                const regDate = v.created_at ? new Date(v.created_at).toLocaleDateString() : 'N/A';

                return [
                    v.user_id,
                    fullName,
                    firstName,
                    lastName,
                    email,
                    contactNumber,
                    role,
                    approvalStatus,
                    stallNumber,
                    establishment,
                    rentalStatus,
                    address,
                    residence,
                    age,
                    sex,
                    civilStatus,
                    occupation,
                    annualIncome,
                    regDate,
                ].map(escapeCSV).join(',');
            });

            const csvContent = [headers.join(','), ...rows].join('\n');

            // Add BOM for proper UTF-8 handling in Excel and other spreadsheet apps
            const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const timestamp = new Date().toISOString().split('T')[0];
            a.download = `vendors-export-${timestamp}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);

            toast.success(`Successfully exported ${vendors.length} vendors.`);
        } catch (error) {
            console.error('Export error:', error);
            toast.error('Failed to export vendor data.');
        }
    }
}
