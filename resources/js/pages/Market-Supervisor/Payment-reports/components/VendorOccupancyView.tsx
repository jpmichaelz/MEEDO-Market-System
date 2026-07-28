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
    // Filter to only include occupied stalls
    const occupiedData = data.filter((s) => s.status === 'occupied');
    const totalStalls = data.length;
    const occupiedCount = occupiedData.length;
    const vacantCount = totalStalls - occupiedCount;

    // Group occupied stalls by section
    const groupedStalls = occupiedData.reduce(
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
                <p className="text-[10px] text-gray-600 italic">Public Market Stall Inventory & Occupancy Audit</p>

                <div className="mt-4 pt-2 border-t border-black/40">
                    <h2 className="text-base font-black uppercase tracking-wider underline">
                        OFFICIAL STALL OCCUPANCY & VENDOR REGISTER
                    </h2>
                    <p className="text-xs font-medium italic text-gray-700 mt-0.5">
                        Commercial Space Inventory Audit Report
                    </p>
                </div>
            </div>

            {/* Official Report Metadata Control Box */}
            <div className="border border-black p-3 mb-6 bg-gray-50/50 text-[11px] font-mono grid grid-cols-2 gap-2">
                <div>
                    <p><span className="font-bold">LOCATION SCOPE:</span> {formatLocation()}</p>
                    <p><span className="font-bold">TOTAL STALLS AUDITED:</span> {totalStalls} STALLS ({occupiedCount} OCCUPIED / {vacantCount} VACANT)</p>
                </div>
                <div className="text-right">
                    <p><span className="font-bold">DATE GENERATED:</span> {currentDate}</p>
                    <p><span className="font-bold">ISSUING OFFICE:</span> MEEDO STALL MAPPING & AUDIT SECTION</p>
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

            {/* Statutory Compliance Certification Clause */}
            <div className="mb-10 text-[11px] italic leading-tight text-gray-800 border-l-2 border-black pl-3">
                <p>
                    <strong>CERTIFICATION OF INVENTORY:</strong> I hereby certify that the stall allocation and occupancy register listed above is a true and accurate reflection of commercial spaces managed by the Municipal Economic Enterprise Development Office (MEEDO).
                </p>
            </div>

            {/* Official LGU Signatory Block */}
            <div className="grid grid-cols-3 gap-6 mt-12 page-break-avoid text-[11px]">
                <div>
                    <p className="mb-10 font-bold uppercase tracking-wider text-[10px]">Prepared & Submitted By:</p>
                    <div className="border-b border-black text-center pb-0.5 font-bold uppercase">
                        {supervisorName}
                    </div>
                    <p className="text-[10px] text-gray-700 text-center mt-0.5">Market Supervisor / Auditor</p>
                </div>
                <div>
                    <p className="mb-10 font-bold uppercase tracking-wider text-[10px]">Checked & Inspected By:</p>
                    <div className="border-b border-black text-center pb-0.5 font-bold uppercase">
                        _______________________
                    </div>
                    <p className="text-[10px] text-gray-700 text-center mt-0.5">Stall Inspector / Section Head</p>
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
