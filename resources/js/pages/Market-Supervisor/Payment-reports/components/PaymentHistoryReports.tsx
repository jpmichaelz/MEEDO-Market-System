import React from 'react';
import type { PaymentHistoryItem } from '../type';
import { formatPHP } from '../utils';

interface PaymentHistoryReportsProps {
    data: PaymentHistoryItem[];
    period: string;
    currentUser: {
        first_name?: string;
        last_name?: string;
        [key: string]: any;
    } | null;
}

export default function PaymentHistoryReports({
    data,
    period,
    currentUser,
}: PaymentHistoryReportsProps) {
    const totalCollected = data.reduce((sum, item) => {
        return sum + (item.amount || 0);
    }, 0);

    const totalOutstanding = data.reduce((sum, item) => {
        return sum + (item.balance || 0);
    }, 0);

    const grossAssessed = totalCollected + totalOutstanding;
    const collectionEfficiency = grossAssessed > 0 ? ((totalCollected / grossAssessed) * 100).toFixed(1) : '100.0';

    const supervisorName = currentUser
        ? `${currentUser.first_name || ''} ${currentUser.last_name || ''}`.trim()
        : 'Market Supervisor';

    const currentDate = new Date().toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    const currentTime = new Date().toLocaleTimeString('en-PH', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });

    return (
        <div className="print-only w-full bg-white text-black p-8 font-serif leading-relaxed">
            {/* LGU Official Header */}
            <div className="text-center mb-6 border-b-2 border-black pb-4">
                <p className="text-[11px] uppercase tracking-widest font-semibold text-gray-700">
                    Republic of the Philippines
                </p>
                <p className="text-[12px] uppercase tracking-wider font-bold text-gray-800">
                    Province of Bukidnon
                </p>
                <p className="text-[13px] uppercase tracking-wider font-bold text-gray-900">
                    Municipality of Maramag
                </p>
                <h1 className="text-sm font-extrabold uppercase tracking-wide mt-1 text-black">
                    MUNICIPAL ECONOMIC ENTERPRISE DEVELOPMENT OFFICE (MEEDO)
                </h1>
                <p className="text-[10px] text-gray-600 italic">Official Public Market & Commercial Center Operations</p>

                <div className="mt-4 pt-2 border-t border-black/40">
                    <h2 className="text-base font-black uppercase tracking-wider underline">
                        OFFICIAL STATEMENT OF REVENUE COLLECTIONS
                    </h2>
                    <p className="text-xs font-medium italic text-gray-700 mt-0.5">
                        Payment Transaction & Assessment Audit Report
                    </p>
                </div>
            </div>

            {/* Official Report Metadata Control Box */}
            <div className="border border-black p-3 mb-6 bg-gray-50/50 text-[11px] font-mono grid grid-cols-2 gap-2">
                <div>
                    <p><span className="font-bold">CONTROL NO:</span> MEEDO-RPT-{new Date().getFullYear()}-{new Date().getMonth() + 1}</p>
                    <p><span className="font-bold">REPORT PERIOD:</span> <span className="uppercase font-bold">{period}</span> ASSESSMENT</p>
                </div>
                <div className="text-right">
                    <p><span className="font-bold">DATE GENERATED:</span> {currentDate} AT {currentTime}</p>
                    <p><span className="font-bold">ISSUING OFFICE:</span> MEEDO RECORDS & REVENUE SECTION</p>
                </div>
            </div>

            {/* Main Transaction Audit Table */}
            <table className="print-table w-full border-collapse border border-black mb-6 text-[11px]">
                <thead>
                    <tr className="bg-gray-200 border-b border-black text-black">
                        <th className="border border-black px-2.5 py-1.5 text-left font-bold uppercase w-24">Date</th>
                        <th className="border border-black px-2.5 py-1.5 text-left font-bold uppercase">Ref No.</th>
                        <th className="border border-black px-2.5 py-1.5 text-left font-bold uppercase">Vendor / Taxpayer</th>
                        <th className="border border-black px-2.5 py-1.5 text-center font-bold uppercase w-20">Stall No.</th>
                        <th className="border border-black px-2.5 py-1.5 text-right font-bold uppercase w-28">Amount Paid</th>
                        <th className="border border-black px-2.5 py-1.5 text-center font-bold uppercase w-24">Method</th>
                        <th className="border border-black px-2.5 py-1.5 text-right font-bold uppercase w-28">Balance</th>
                        <th className="border border-black px-2.5 py-1.5 text-center font-bold uppercase w-20">Status</th>
                    </tr>
                </thead>
                <tbody>
                    {data.length === 0 ? (
                        <tr>
                            <td colSpan={8} className="border border-black px-3 py-4 text-center font-medium italic">
                                No payment transaction history records found for this reporting period.
                            </td>
                        </tr>
                    ) : (
                        data.map((item) => (
                            <tr key={`${item.type}-${item.id}`} className="page-break-avoid">
                                <td className="border border-black px-2.5 py-1 font-mono">{item.date}</td>
                                <td className="border border-black px-2.5 py-1 font-mono text-[10px]">{item.ref}</td>
                                <td className="border border-black px-2.5 py-1 font-medium">{item.vendor}</td>
                                <td className="border border-black px-2.5 py-1 text-center font-mono font-semibold">{item.stall_number}</td>
                                <td className="border border-black px-2.5 py-1 text-right font-mono font-bold">
                                    {formatPHP(item.amount)}
                                </td>
                                <td className="border border-black px-2.5 py-1 text-center font-mono uppercase text-[10px]">{item.payment_method}</td>
                                <td className="border border-black px-2.5 py-1 text-right font-mono">
                                    {item.balance > 0 ? formatPHP(item.balance) : '₱0'}
                                </td>
                                <td className="border border-black px-2.5 py-1 text-center font-bold text-[10px] uppercase">
                                    {item.status === 'Overdue' ? (
                                        <span className="text-red-700">OVERDUE</span>
                                    ) : item.status === 'Partial Pay' ? (
                                        <span className="text-amber-800">PARTIAL</span>
                                    ) : (
                                        <span className="text-green-800">PAID</span>
                                    )}
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>

            {/* Financial Summary Matrix */}
            <div className="w-full mb-8 flex justify-end">
                <div className="border border-black p-3 bg-gray-50/50 w-96 text-[11px] font-mono">
                    <h3 className="font-bold border-b border-black pb-1 mb-2 text-center uppercase tracking-wider font-sans">
                        Financial Summary Matrix
                    </h3>
                    <div className="space-y-1">
                        <div className="flex justify-between">
                            <span>Total Gross Assessed Fees:</span>
                            <span className="font-bold">{formatPHP(grossAssessed)}</span>
                        </div>
                        <div className="flex justify-between text-green-900">
                            <span>Total Actual Collections:</span>
                            <span className="font-bold">{formatPHP(totalCollected)}</span>
                        </div>
                        <div className="flex justify-between text-red-900 border-b border-black/40 pb-1">
                            <span>Total Outstanding Receivables:</span>
                            <span className="font-bold">{formatPHP(totalOutstanding)}</span>
                        </div>
                        <div className="flex justify-between pt-1 font-bold text-xs font-sans">
                            <span>Collection Efficiency Rate:</span>
                            <span>{collectionEfficiency}%</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Statutory Compliance Certification Clause */}
            <div className="mb-10 text-[11px] italic leading-tight text-gray-800 border-l-2 border-black pl-3">
                <p>
                    <strong>CERTIFICATION OF OFFICIAL RECORD:</strong> I hereby certify that the payment transactions and market assessments listed herein are true, correct, and accurate excerpts from the official revenue ledgers of the Municipal Economic Enterprise Development Office (MEEDO), generated in accordance with Local Revenue Codes and COA auditing standards.
                </p>
            </div>

            {/* Official LGU Signatory Block */}
            <div className="grid grid-cols-3 gap-6 mt-12 page-break-avoid text-[11px]">
                <div>
                    <p className="mb-10 font-bold uppercase tracking-wider text-[10px]">Prepared & Submitted By:</p>
                    <div className="border-b border-black text-center pb-0.5 font-bold uppercase">
                        {supervisorName}
                    </div>
                    <p className="text-[10px] text-gray-700 text-center mt-0.5">Market Supervisor / Revenue Officer</p>
                </div>
                <div>
                    <p className="mb-10 font-bold uppercase tracking-wider text-[10px]">Checked & Audited By:</p>
                    <div className="border-b border-black text-center pb-0.5 font-bold uppercase">
                        _______________________
                    </div>
                    <p className="text-[10px] text-gray-700 text-center mt-0.5">Municipal Accountant / Auditor</p>
                </div>
                <div>
                    <p className="mb-10 font-bold uppercase tracking-wider text-[10px]">Approved & Noted By:</p>
                    <div className="border-b border-black text-center pb-0.5 font-bold uppercase">
                        _______________________
                    </div>
                    <p className="text-[10px] text-gray-700 text-center mt-0.5">MEEDO Administrator / Municipal Head</p>
                </div>
            </div>

            {/* Official Footer Branding */}
            <div className="text-[9px] text-gray-500 mt-12 border-t border-gray-400 pt-2 flex justify-between font-mono">
                <div>MEEDO Official LGU Report • Municipality of Maramag</div>
                <div>Page 1 of 1</div>
            </div>
        </div>
    );
}
