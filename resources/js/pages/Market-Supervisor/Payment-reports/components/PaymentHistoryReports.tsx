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
    // Total Collected is the amount of 'payment' items + amount_paid on 'bill' items
    // (Note: in controller map, bills returned amount_paid in the 'amount' field, and payments returned payment amount in 'amount' field)
    const totalCollected = data.reduce((sum, item) => {
        if (item.type === 'payment') {
            return sum + item.amount;
        } else {
            // For bills, the 'amount' field in our updated controller is set to amount_paid
            return sum + item.amount;
        }
    }, 0);

    const totalOutstanding = data.reduce((sum, item) => {
        return sum + (item.balance || 0);
    }, 0);

    const supervisorName = currentUser
        ? `${currentUser.first_name || ''} ${currentUser.last_name || ''}`.trim()
        : 'Market Supervisor';

    const currentDate = new Date().toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    return (
        <div className="print-only w-full bg-white text-black p-6 font-serif">
            {/* Document Header */}
            <div className="text-center mb-8 border-b border-black pb-4">
                <h1 className="text-2xl font-bold uppercase tracking-wider">MEEDO Market System</h1>
                <h2 className="text-lg font-semibold tracking-wide mt-1">Payment Transaction History</h2>
                <div className="text-sm mt-2 flex justify-between px-2 font-mono">
                    <span>Period: <span className="capitalize font-bold">{period}</span></span>
                    <span>Date Generated: {currentDate}</span>
                </div>
            </div>

            {/* Main Table */}
            <table className="print-table w-full border-collapse border border-black mb-8 text-[12px]">
                <thead>
                    <tr className="bg-gray-100 border-b border-black">
                        <th className="border border-black px-3 py-2 text-left font-bold uppercase">Date</th>
                        <th className="border border-black px-3 py-2 text-left font-bold uppercase">Vendor Name</th>
                        <th className="border border-black px-3 py-2 text-center font-bold uppercase">Stall No.</th>
                        <th className="border border-black px-3 py-2 text-right font-bold uppercase">Amount Paid</th>
                        <th className="border border-black px-3 py-2 text-center font-bold uppercase">Payment Method</th>
                        <th className="border border-black px-3 py-2 text-right font-bold uppercase">Balance</th>
                        <th className="border border-black px-3 py-2 text-center font-bold uppercase">Status</th>
                    </tr>
                </thead>
                <tbody>
                    {data.length === 0 ? (
                        <tr>
                            <td colSpan={7} className="border border-black px-3 py-4 text-center font-medium italic">
                                No payment transaction history records found for this period.
                            </td>
                        </tr>
                    ) : (
                        data.map((item) => (
                            <tr key={`${item.type}-${item.id}`} className="page-break-avoid">
                                <td className="border border-black px-3 py-2 font-mono">{item.date}</td>
                                <td className="border border-black px-3 py-2 font-medium">{item.vendor}</td>
                                <td className="border border-black px-3 py-2 text-center font-mono">{item.stall_number}</td>
                                <td className="border border-black px-3 py-2 text-right font-mono">
                                    {formatPHP(item.amount)}
                                </td>
                                <td className="border border-black px-3 py-2 text-center font-mono">{item.payment_method}</td>
                                <td className="border border-black px-3 py-2 text-right font-mono">
                                    {item.balance > 0 ? formatPHP(item.balance) : '—'}
                                </td>
                                <td className="border border-black px-3 py-2 text-center font-semibold uppercase">
                                    {item.status === 'Overdue' ? (
                                        <strong>OVERDUE</strong>
                                    ) : item.status === 'Partial Pay' ? (
                                        <span>PARTIAL</span>
                                    ) : (
                                        <span>PAID</span>
                                    )}
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>

            {/* Financial Summary */}
            <div className="w-full mb-12 flex justify-end">
                <table className="border border-black text-[12px] w-80 font-mono">
                    <tbody>
                        <tr className="border-b border-black">
                            <td className="px-3 py-2 font-semibold">Total Collected:</td>
                            <td className="px-3 py-2 text-right font-bold">{formatPHP(totalCollected)}</td>
                        </tr>
                        <tr>
                            <td className="px-3 py-2 font-semibold">Total Outstanding:</td>
                            <td className="px-3 py-2 text-right font-bold">{formatPHP(totalOutstanding)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Signatures Section */}
            <div className="grid grid-cols-3 gap-8 mt-16 page-break-avoid text-[12px]">
                <div>
                    <p className="mb-12">Prepared by:</p>
                    <div className="border-b border-black w-48 text-center pb-1 font-bold">
                        {supervisorName}
                    </div>
                    <p className="text-[10px] text-gray-500 mt-1">Market Supervisor</p>
                </div>
                <div>
                    <p className="mb-12">Received by:</p>
                    <div className="border-b border-black w-48 text-center pb-1">
                        &nbsp;
                    </div>
                    <p className="text-[10px] text-gray-500 mt-1">Revenue Clerk / Collector</p>
                </div>
                <div>
                    <p className="mb-12">Approved by:</p>
                    <div className="border-b border-black w-48 text-center pb-1">
                        &nbsp;
                    </div>
                    <p className="text-[10px] text-gray-500 mt-1">Market Administrator / Head</p>
                </div>
            </div>

            {/* Fixed Print Footer */}
            <div className="print-footer text-[9px] text-gray-400 mt-12 border-t border-gray-300 pt-2 flex justify-between font-mono">
                <div>Generated by MEEDO Market System</div>
                <div className="print-footer-right"></div>
            </div>
        </div>
    );
}
