import React, { useMemo } from 'react';
import type { RentalLedgerData as SupervisorRentalLedgerData } from '@/pages/Market-Supervisor/Manage-payments/payment_types';
import type {
    RentalLedgerData,
    StallPaymentDetailed,
    RentalBillDetail,
    PaymentAllocationItem,
} from '@/pages/Vendor/PaymentHistory/types';

interface MarketRentalLedgerSheetProps {
    rental: RentalLedgerData | SupervisorRentalLedgerData;
    isPrintOnly?: boolean;
    id?: string;
    className?: string;
    suppressPrint?: boolean;
}

interface LedgerTableRow {
    id: string;
    date: string;
    orNumber: string;
    amountPaid: string;
    periodCovered: string;
    rentDue: string;
    balance: string;
    postedBy: string;
}

/**
 * Format raw number to standard financial ledger format (e.g., 9,000.00).
 */
function formatLedgerAmount(val: number | string | null | undefined): string {
    if (val === null || val === undefined || val === '') return '';
    const num = typeof val === 'string' ? parseFloat(val) : val;
    if (isNaN(num)) return '';
    return num.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

/**
 * Format dates matching the reference ledger format: M-DD-YYYY or M-D-YYYY (e.g. 9-26-2025).
 */
function formatLedgerDate(dateStr: string | null | undefined): string {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const month = d.getMonth() + 1;
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    return `${month}-${day}-${year}`;
}

/**
 * Format period matching the reference ledger format: e.g. "Sept. 2025", "Oct. 2023", "Nov. 2024".
 */
function formatLedgerPeriod(dateStr: string | null | undefined): string {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const months = [
        'Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.',
        'Jul.', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'
    ];
    return `${months[d.getMonth()]} ${d.getFullYear()}`;
}

export default function MarketRentalLedgerSheet({
    rental,
    isPrintOnly = false,
    id = 'market-rental-ledger-sheet',
    className = '',
    suppressPrint = false,
}: MarketRentalLedgerSheetProps) {
    // 1. Resolve Lessee Information
    const lesseeName = useMemo(() => {
        if (rental.vendor?.full_name) return rental.vendor.full_name.toUpperCase();
        const first = rental.vendor?.first_name || '';
        const last = rental.vendor?.last_name || '';
        const combined = `${first} ${last}`.trim();
        return combined ? combined.toUpperCase() : 'VENDOR';
    }, [rental.vendor]);

    const address = useMemo(() => {
        return (rental.vendor?.address || 'Balingasag, Misamis Oriental').toUpperCase();
    }, [rental.vendor?.address]);

    // 2. Resolve Collector
    const collectorName = useMemo(() => {
        const paymentWithCollector = (rental.payments || []).find(
            (p: StallPaymentDetailed) => p.recorded_by?.full_name || p.recorded_by?.username
        );
        const name = paymentWithCollector?.recorded_by?.full_name ||
            paymentWithCollector?.recorded_by?.username;
        return name ? name.toUpperCase() : '';
    }, [rental.payments]);

    // 3. Resolve Stall Metadata
    const stallNumber = rental.stall?.stall_number || '-';
    const sectionName = (rental.stall?.section?.section_name || 'MARKET SECTION').toUpperCase();
    const monthlyRentFormatted = formatLedgerAmount(rental.monthly_rent || rental.stall?.rental_rate);

    // 4. Construct Authentic Main Ledger Rows
    const ledgerRows = useMemo<LedgerTableRow[]>(() => {
        const rows: LedgerTableRow[] = [];
        const bills = [...(rental.bills || [])].sort((a, b) => {
            const timeA = new Date(a.billing_month || a.due_date || '').getTime() || 0;
            const timeB = new Date(b.billing_month || b.due_date || '').getTime() || 0;
            return timeA - timeB;
        });

        // Track matched payments to avoid double-entry
        const matchedPaymentIds = new Set<number>();

        // Process bills chronologically
        bills.forEach((bill: RentalBillDetail) => {
            // Find payments associated with this bill
            const billPayments = (rental.payments || []).filter((p: StallPaymentDetailed) => {
                if (p.payment_status === 'voided') return false;
                const hasAlloc = p.allocations?.some((a: PaymentAllocationItem) => a.bill_id === bill.id);
                return hasAlloc || (bill.payment && bill.payment.id === p.id);
            });

            const billDueFormatted = formatLedgerAmount(bill.amount_due || rental.monthly_rent);
            const periodStr = formatLedgerPeriod(bill.billing_month || bill.due_date);

            if (billPayments.length > 0) {
                billPayments.forEach((p: StallPaymentDetailed, idx: number) => {
                    matchedPaymentIds.add(p.id);
                    const alloc = p.allocations?.find((a: PaymentAllocationItem) => a.bill_id === bill.id);
                    const paidAmt = alloc ? alloc.amount_applied : (p.amount || bill.amount_paid);

                    // If bill is paid or remaining balance is 0, use '-0-'
                    const isFullySettled = bill.status === 'paid' || (bill.amount_due - bill.amount_paid <= 0);
                    const remainingBal = Math.max(0, bill.amount_due - bill.amount_paid);
                    const balanceDisplay = isFullySettled ? '-0-' : formatLedgerAmount(remainingBal);

                    rows.push({
                        id: `bill-${bill.id}-pay-${p.id}`,
                        date: formatLedgerDate(p.payment_date || p.created_at),
                        orNumber: p.or_number || p.payment_tracking_number || String(p.id),
                        amountPaid: formatLedgerAmount(paidAmt),
                        periodCovered: periodStr,
                        rentDue: idx === 0 ? billDueFormatted : '',
                        balance: balanceDisplay,
                        postedBy: p.recorded_by?.full_name || p.recorded_by?.username || collectorName || '',
                    });
                });
            } else {
                // Unpaid / upcoming bill cycle (e.g. Nov. 2024 line in reference image)
                const isPaid = bill.status === 'paid';
                const remainingBal = Math.max(0, bill.amount_due - bill.amount_paid);
                rows.push({
                    id: `bill-${bill.id}`,
                    date: bill.due_date ? formatLedgerDate(bill.due_date) : '',
                    orNumber: '',
                    amountPaid: bill.amount_paid > 0 ? formatLedgerAmount(bill.amount_paid) : '',
                    periodCovered: periodStr,
                    rentDue: billDueFormatted,
                    balance: isPaid ? '-0-' : formatLedgerAmount(remainingBal || bill.amount_due),
                    postedBy: '',
                });
            }
        });

        // Add any remaining payments not tied to a specific bill (e.g. security deposit)
        (rental.payments || []).forEach((p: StallPaymentDetailed) => {
            if (matchedPaymentIds.has(p.id) || p.payment_status === 'voided') return;
            const isDeposit = p.payment_type === 'security_deposit';
            rows.push({
                id: `pay-${p.id}`,
                date: formatLedgerDate(p.payment_date || p.created_at),
                orNumber: p.or_number || p.payment_tracking_number || String(p.id),
                amountPaid: formatLedgerAmount(p.amount),
                periodCovered: isDeposit ? 'Sec. Deposit' : formatLedgerPeriod(p.payment_date || p.created_at),
                rentDue: formatLedgerAmount(p.amount),
                balance: '-0-',
                postedBy: p.recorded_by?.full_name || p.recorded_by?.username || collectorName || '',
            });
        });

        return rows;
    }, [rental.bills, rental.payments, rental.monthly_rent, collectorName]);

    // 5. Blank Rows Calculation: Maintain physical ledger appearance (~34 rows total for full page coverage)
    const TARGET_ROW_COUNT = 34;
    const blankRowsCount = Math.max(4, TARGET_ROW_COUNT - ledgerRows.length);

    return (
        <div
            id={id}
            className={`bg-white text-black font-serif select-none ${
                isPrintOnly ? 'hidden print:flex' : 'flex'
            } flex-col flex-1 h-full min-h-full ${className}`}
            style={{
                width: '100%',
                maxWidth: '1050px',
                margin: '0 auto',
                boxSizing: 'border-box',
            }}
        >
            {/* Print CSS Rules (Only injected when printing this ledger) */}
            {!suppressPrint && (
                <style>{`
                    @page {
                        size: auto;
                        margin: 8mm;
                    }
                    @media print {
                        html, body {
                            background: #ffffff !important;
                            color: #000000 !important;
                            margin: 0 !important;
                            padding: 0 !important;
                            -webkit-print-color-adjust: exact !important;
                            print-color-adjust: exact !important;
                            width: 100% !important;
                            height: 100% !important;
                            min-height: 100% !important;
                        }
                        /* Hide web interface during print */
                        body * {
                            visibility: hidden !important;
                        }
                        /* Isolate printable ledger sheet */
                        #${id}, #${id} * {
                            visibility: visible !important;
                        }
                        #${id} {
                            position: fixed !important;
                            left: 0 !important;
                            top: 0 !important;
                            right: 0 !important;
                            bottom: 0 !important;
                            width: 100% !important;
                            height: 100% !important;
                            min-height: 100% !important;
                            max-width: 100% !important;
                            margin: 0 !important;
                            padding: 0 !important;
                            border: none !important;
                            box-shadow: none !important;
                            background: #ffffff !important;
                            z-index: 99999 !important;
                            display: flex !important;
                            flex-direction: column !important;
                        }
                        #${id} .ledger-outer-border {
                            height: 100% !important;
                            min-height: 100% !important;
                            display: flex !important;
                            flex-direction: column !important;
                            flex: 1 1 100% !important;
                            box-sizing: border-box !important;
                        }
                        #${id} .ledger-table-container {
                            flex: 1 1 auto !important;
                            display: flex !important;
                            flex-direction: column !important;
                            min-height: 0 !important;
                            overflow: visible !important;
                        }
                        #${id} table {
                            width: 100% !important;
                            height: 100% !important;
                            flex: 1 1 auto !important;
                            table-layout: fixed !important;
                        }
                        #${id} tbody {
                            height: 100% !important;
                        }
                    }
                `}</style>
            )}

            {/* MAIN OUTER BORDER (Exact Government Perimeter - Full Height) */}
            <div className="ledger-outer-border border border-black p-4 sm:p-6 print:p-3.5 bg-white flex-1 flex flex-col justify-between h-full min-h-full">
                {/* 1. HEADER (Center-Aligned, Formal Typography) */}
                <div className="text-center mb-4 sm:mb-5 leading-tight shrink-0">
                    <h1 className="text-sm sm:text-base font-bold tracking-wider uppercase text-black font-sans">
                        ECONOMIC ENTERPRISE AND MANAGEMENT OFFICE
                    </h1>
                    <p className="text-xs sm:text-sm font-normal text-black font-sans mt-0.5">
                        Balingasag, Misamis Oriental
                    </p>
                    <h2 className="text-sm sm:text-base font-bold tracking-widest uppercase text-black font-sans mt-3">
                        MARKET RENTAL LEDGER
                    </h2>
                </div>

                {/* 2. LESSEE / STALL INFORMATION SECTION (Two-Sided Underline Layout) */}
                <div className="grid grid-cols-2 gap-x-8 gap-y-2 mb-4 text-xs sm:text-sm font-sans shrink-0">
                    {/* Left Column */}
                    <div className="space-y-1.5">
                        <div className="flex items-end">
                            <span className="font-bold tracking-wider w-24 shrink-0 text-black">
                                LESSEE:
                            </span>
                            <span className="flex-1 border-b border-black font-semibold uppercase px-1 pb-0.5 text-black truncate min-h-[1.25rem]">
                                {lesseeName}
                            </span>
                        </div>
                        <div className="flex items-end">
                            <span className="font-bold tracking-wider w-24 shrink-0 text-black">
                                ADDRESS:
                            </span>
                            <span className="flex-1 border-b border-black font-medium uppercase px-1 pb-0.5 text-black truncate min-h-[1.25rem]">
                                {address}
                            </span>
                        </div>
                        <div className="flex items-end">
                            <span className="font-bold tracking-wider w-24 shrink-0 text-black">
                                COLLECTOR:
                            </span>
                            <span className="flex-1 border-b border-black font-medium uppercase px-1 pb-0.5 text-black truncate min-h-[1.25rem]">
                                {collectorName || <>&nbsp;</>}
                            </span>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-1.5">
                        <div className="flex items-end">
                            <span className="font-bold tracking-wider w-28 shrink-0 text-black">
                                STALL NO.:
                            </span>
                            <span className="flex-1 border-b border-black font-semibold uppercase px-1 pb-0.5 text-black truncate min-h-[1.25rem]">
                                {stallNumber}
                            </span>
                        </div>
                        <div className="flex items-end">
                            <span className="font-bold tracking-wider w-28 shrink-0 text-black">
                                SECTION:
                            </span>
                            <span className="flex-1 border-b border-black font-medium uppercase px-1 pb-0.5 text-black truncate min-h-[1.25rem]">
                                {sectionName}
                            </span>
                        </div>
                        <div className="flex items-end">
                            <span className="font-bold tracking-wider w-28 shrink-0 text-black">
                                RENTAL/MO.:
                            </span>
                            <span className="flex-1 border-b border-black font-semibold px-1 pb-0.5 text-black truncate min-h-[1.25rem]">
                                {monthlyRentFormatted || <>&nbsp;</>}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 3. MAIN LEDGER TABLE (7 Formal Grid Columns - Full Height Distribution) */}
                <div className="ledger-table-container w-full flex-1 flex flex-col min-h-0 overflow-x-auto print:overflow-visible">
                    <table className="w-full flex-1 h-full border-collapse border border-black text-[11px] sm:text-xs text-black font-sans table-fixed">
                        <thead>
                            <tr className="border-b border-black text-center font-bold bg-white">
                                <th scope="col" className="border-r border-black p-1 sm:p-1.5 w-[11%]">DATE</th>
                                <th scope="col" className="border-r border-black p-1 sm:p-1.5 w-[13%]">OR NO.</th>
                                <th scope="col" className="border-r border-black p-1 sm:p-1.5 w-[13%]">AMT. PAID</th>
                                <th scope="col" className="border-r border-black p-1 sm:p-1.5 w-[17%]">PERIOD COVERED</th>
                                <th scope="col" className="border-r border-black p-1 sm:p-1.5 w-[13%]">RENT DUE</th>
                                <th scope="col" className="border-r border-black p-1 sm:p-1.5 w-[13%]">BALANCE</th>
                                <th scope="col" className="p-1 sm:p-1.5 w-[20%]">Posted by</th>
                            </tr>
                        </thead>
                        <tbody className="h-full">
                            {/* Render Actual Database Records */}
                            {ledgerRows.map((row) => (
                                <tr key={row.id} className="border-b border-black text-center h-[22px] print:h-[22px] hover:bg-slate-50/40">
                                    <td className="border-r border-black px-1 sm:px-1.5 py-0.5 font-medium whitespace-nowrap">
                                        {row.date}
                                    </td>
                                    <td className="border-r border-black px-1 sm:px-1.5 py-0.5 font-medium whitespace-nowrap">
                                        {row.orNumber}
                                    </td>
                                    <td className="border-r border-black px-1 sm:px-1.5 py-0.5 font-medium whitespace-nowrap">
                                        {row.amountPaid}
                                    </td>
                                    <td className="border-r border-black px-1 sm:px-1.5 py-0.5 font-medium whitespace-nowrap">
                                        {row.periodCovered}
                                    </td>
                                    <td className="border-r border-black px-1 sm:px-1.5 py-0.5 font-medium whitespace-nowrap">
                                        {row.rentDue}
                                    </td>
                                    <td className="border-r border-black px-1 sm:px-1.5 py-0.5 font-semibold whitespace-nowrap">
                                        {row.balance}
                                    </td>
                                    <td className="px-1 sm:px-1.5 py-0.5 text-center font-medium truncate">
                                        {row.postedBy}
                                    </td>
                                </tr>
                            ))}

                            {/* Render Blank Rows to Preserve Authentic Physical Ledger Structure */}
                            {Array.from({ length: blankRowsCount }).map((_, index) => (
                                <tr key={`blank-${index}`} className="border-b border-black h-[22px] print:h-[22px]">
                                    <td className="border-r border-black px-1.5 py-0.5">&nbsp;</td>
                                    <td className="border-r border-black px-1.5 py-0.5">&nbsp;</td>
                                    <td className="border-r border-black px-1.5 py-0.5">&nbsp;</td>
                                    <td className="border-r border-black px-1.5 py-0.5">&nbsp;</td>
                                    <td className="border-r border-black px-1.5 py-0.5">&nbsp;</td>
                                    <td className="border-r border-black px-1.5 py-0.5">&nbsp;</td>
                                    <td className="px-1.5 py-0.5">&nbsp;</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
