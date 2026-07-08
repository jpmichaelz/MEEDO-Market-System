import React from 'react';
import type { StallOccupancyItem } from '../type';

interface VendorOccupancyViewProps {
    data: StallOccupancyItem[];
    establishmentFilter: string;
    sectionFilter: string;
    currentUser: {
        first_name?: string;
        last_name?: string;
        [key: string]: any;
    } | null;
}

export default function VendorOccupancyView({
    data,
    establishmentFilter,
    sectionFilter,
    currentUser,
}: VendorOccupancyViewProps) {
    const totalStalls = data.length;
    const occupiedCount = data.filter((s) => s.status === 'occupied').length;
    const vacantCount = totalStalls - occupiedCount;

    // Group stalls by section
    const groupedStalls = data.reduce(
        (acc, stall) => {
            const section = stall.section_name || 'N/A';
            if (!acc[section]) {
                acc[section] = [];
            }
            acc[section].push(stall);
            return acc;
        },
        {} as Record<string, StallOccupancyItem[]>,
    );

    const supervisorName = currentUser
        ? `${currentUser.first_name || ''} ${currentUser.last_name || ''}`.trim()
        : 'Market Supervisor';

    const currentDate = new Date().toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    const formatLocation = () => {
        const parts = [];
        if (establishmentFilter && establishmentFilter !== 'all') {
            // Capitalize / replace underscore
            parts.push(
                establishmentFilter
                    .replace(/_/g, ' ')
                    .replace(/\b\w/g, (c) => c.toUpperCase()),
            );
        } else {
            parts.push('All Establishments');
        }

        if (sectionFilter && sectionFilter !== 'all') {
            parts.push(`Section ID: ${sectionFilter}`);
        }

        return parts.join(' - ');
    };

    return (
        <div className="print-only w-full bg-white text-black p-6 font-serif">
            {/* Document Header */}
            <div className="text-center mb-8 border-b border-black pb-4">
                <h1 className="text-2xl font-bold uppercase tracking-wider">
                    MEEDO Market System
                </h1>
                <h2 className="text-lg font-semibold tracking-wide mt-1">
                    Vendor Occupancy Report
                </h2>
                <div className="text-sm mt-2 flex justify-between px-2 font-mono">
                    <span>
                        Location:{' '}
                        <span className="font-bold">{formatLocation()}</span>
                    </span>
                    <span>Date Generated: {currentDate}</span>
                </div>
            </div>

            {/* Main Table */}
            <table className="print-table w-full border-collapse border border-black mb-8 text-[12px]">
                <thead>
                    <tr className="bg-gray-100 border-b border-black">
                        <th className="border border-black px-3 py-2 text-center font-bold uppercase w-24">
                            Stall No.
                        </th>
                        <th className="border border-black px-3 py-2 text-left font-bold uppercase">
                            Vendor Name
                        </th>
                        <th className="border border-black px-3 py-2 text-left font-bold uppercase">
                            Section
                        </th>
                        <th className="border border-black px-3 py-2 text-center font-bold uppercase w-28">
                            Status
                        </th>
                        <th className="border border-black px-3 py-2 text-center font-bold uppercase w-36">
                            Contact No.
                        </th>
                        <th className="border border-black px-3 py-2 text-center font-bold uppercase w-32">
                            Date Occupied
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {data.length === 0 ? (
                        <tr>
                            <td
                                colSpan={6}
                                className="border border-black px-3 py-4 text-center font-medium italic"
                            >
                                No stalls matching filters found.
                            </td>
                        </tr>
                    ) : (
                        Object.keys(groupedStalls)
                            .sort()
                            .map((sectionName) => (
                                <React.Fragment key={sectionName}>
                                    {/* Section Header Row */}
                                    <tr className="bg-gray-50 page-break-avoid">
                                        <td
                                            colSpan={6}
                                            className="border border-black px-3 py-1.5 font-bold italic text-slate-800"
                                        >
                                            Section: {sectionName}
                                        </td>
                                    </tr>
                                    {groupedStalls[sectionName].map((stall) => (
                                        <tr
                                            key={stall.stall_id}
                                            className="page-break-avoid"
                                        >
                                            <td className="border border-black px-3 py-2 text-center font-mono font-semibold">
                                                {stall.stall_number}
                                            </td>
                                            <td className="border border-black px-3 py-2">
                                                {stall.vendor_name || '—'}
                                            </td>
                                            <td className="border border-black px-3 py-2">
                                                {stall.section_name}
                                            </td>
                                            <td className="border border-black px-3 py-2 text-center font-semibold uppercase">
                                                {stall.status === 'occupied' ? (
                                                    <strong>OCCUPIED</strong>
                                                ) : stall.status ===
                                                  'reserved' ? (
                                                    <span>RESERVED</span>
                                                ) : (
                                                    <span>VACANT</span>
                                                )}
                                            </td>
                                            <td className="border border-black px-3 py-2 text-center font-mono">
                                                {stall.contact_no}
                                            </td>
                                            <td className="border border-black px-3 py-2 text-center font-mono">
                                                {stall.date_occupied}
                                            </td>
                                        </tr>
                                    ))}
                                </React.Fragment>
                            ))
                    )}
                </tbody>
            </table>

            {/* Summary Statistics Table */}
            <div className="w-full mb-12 flex justify-end">
                <table className="border border-black text-[12px] w-80 font-mono">
                    <tbody>
                        <tr className="border-b border-black">
                            <td className="px-3 py-2 font-semibold">
                                Total Stalls:
                            </td>
                            <td className="px-3 py-2 text-right font-bold">
                                {totalStalls}
                            </td>
                        </tr>
                        <tr className="border-b border-black">
                            <td className="px-3 py-2 font-semibold">
                                Occupied Stalls:
                            </td>
                            <td className="px-3 py-2 text-right font-bold">
                                {occupiedCount}
                            </td>
                        </tr>
                        <tr>
                            <td className="px-3 py-2 font-semibold">
                                Vacant Stalls:
                            </td>
                            <td className="px-3 py-2 text-right font-bold">
                                {vacantCount}
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Signatures Section */}
            <div className="grid grid-cols-2 gap-16 mt-16 page-break-avoid text-[12px]">
                <div>
                    <p className="mb-12">Prepared by:</p>
                    <div className="border-b border-black w-56 text-center pb-1 font-bold">
                        {supervisorName}
                    </div>
                    <p className="text-[10px] text-gray-500 mt-1">
                        Market Supervisor
                    </p>
                </div>
                <div>
                    <p className="mb-12">Approved by:</p>
                    <div className="border-b border-black w-56 text-center pb-1">
                        &nbsp;
                    </div>
                    <p className="text-[10px] text-gray-500 mt-1">
                        Market Administrator / Head
                    </p>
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
