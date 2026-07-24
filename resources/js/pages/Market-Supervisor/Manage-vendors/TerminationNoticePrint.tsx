import { Printer } from 'lucide-react';

import { Button } from '@/components/ui/button';

export interface TerminationNoticeData {
    rental_id: number;
    stall_number: string;
    establishment_name?: string;
    section_name?: string;
    vendor_name: string;
    vendor_contact?: string;
    vendor_email?: string;
    monthly_rent: number;
    start_date: string;
    terminated_at: string;
    termination_reason: string;
    termination_notes?: string;
    terminated_by_name?: string;
    balance_override?: boolean;
    balance_override_notes?: string;
}

interface TerminationNoticePrintProps {
    data: TerminationNoticeData;
}

export function TerminationNoticePrint({ data }: TerminationNoticePrintProps) {
    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-end print:hidden">
                <Button
                    onClick={handlePrint}
                    variant="outline"
                    size="sm"
                    className="gap-2"
                >
                    <Printer className="h-4 w-4" /> Print Certificate / Notice
                </Button>
            </div>

            {/* Printable Document Sheet */}
            <div className="bg-white text-black p-8 rounded-lg border shadow-sm print:shadow-none print:border-none print:p-0 font-serif max-w-2xl mx-auto">
                <div className="text-center border-b-2 border-black pb-4 mb-6">
                    <h3 className="text-sm font-semibold tracking-wider uppercase">
                        Republic of the Philippines
                    </h3>
                    <h2 className="text-lg font-bold uppercase tracking-wide">
                        Public Market & Enterprise Development Office (MEEDO)
                    </h2>
                    <h1 className="text-xl font-extrabold uppercase mt-2 tracking-normal text-red-800 print:text-black">
                        Notice of Contract Termination
                    </h1>
                    <p className="text-xs italic text-gray-600 mt-1">
                        Official Stall Rental Clearance Record
                    </p>
                </div>

                <div className="space-y-4 text-sm leading-relaxed">
                    <div className="flex justify-between text-xs border-b pb-2">
                        <span>
                            <strong>Ref No:</strong> TERM-
                            {String(data.rental_id).padStart(6, '0')}
                        </span>
                        <span>
                            <strong>Date Issued:</strong> {data.terminated_at}
                        </span>
                    </div>

                    <p>
                        This serves as formal notice that the lease agreement
                        and rental tenancy for the stall specified below has
                        been <strong>OFFICIALLY TERMINATED</strong>.
                    </p>

                    <div className="border rounded p-4 bg-gray-50 print:bg-transparent space-y-2 text-xs font-sans">
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <span className="text-gray-500 block">
                                    Vendor Name:
                                </span>
                                <span className="font-bold text-base">
                                    {data.vendor_name}
                                </span>
                            </div>
                            <div>
                                <span className="text-gray-500 block">
                                    Stall Number:
                                </span>
                                <span className="font-bold text-base">
                                    {data.stall_number}
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t">
                            <div>
                                <span className="text-gray-500 block">
                                    Location / Establishment:
                                </span>
                                <span className="font-semibold">
                                    {data.establishment_name || 'Public Market'}{' '}
                                    {data.section_name
                                        ? `(${data.section_name})`
                                        : ''}
                                </span>
                            </div>
                            <div>
                                <span className="text-gray-500 block">
                                    Monthly Rate:
                                </span>
                                <span className="font-semibold">
                                    ₱
                                    {Number(data.monthly_rent).toLocaleString(
                                        'en-US',
                                        { minimumFractionDigits: 2 },
                                    )}
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t">
                            <div>
                                <span className="text-gray-500 block">
                                    Tenancy Start Date:
                                </span>
                                <span>{data.start_date}</span>
                            </div>
                            <div>
                                <span className="text-gray-500 block">
                                    Termination Date:
                                </span>
                                <span className="font-bold text-red-700 print:text-black">
                                    {data.terminated_at}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2 pt-2 text-xs">
                        <div>
                            <strong className="block text-gray-700">
                                Reason for Termination:
                            </strong>
                            <span className="capitalize font-semibold text-gray-900">
                                {data.termination_reason.replace('_', ' ')}
                            </span>
                        </div>

                        {data.termination_notes && (
                            <div>
                                <strong className="block text-gray-700">
                                    Remarks / Specific Notes:
                                </strong>
                                <p className="italic bg-gray-100 p-2 rounded print:bg-transparent border border-dashed">
                                    {data.termination_notes}
                                </p>
                            </div>
                        )}

                        {data.balance_override && (
                            <div className="p-2 border border-red-300 bg-red-50 rounded print:bg-transparent text-red-900 print:text-black">
                                <strong className="block">
                                    Supervisor Special Authorization:
                                </strong>
                                <p className="italic">
                                    {data.balance_override_notes}
                                </p>
                            </div>
                        )}
                    </div>

                    <p className="text-xs pt-4">
                        Upon issuance of this notice, the stall has been marked
                        as <strong>Vacant & Available</strong> for subsequent
                        market applications.
                    </p>

                    <div className="grid grid-cols-2 gap-8 pt-12 text-center text-xs">
                        <div>
                            <div className="border-b border-black pb-1 mb-1 font-bold">
                                {data.vendor_name}
                            </div>
                            <span className="text-gray-600">
                                Vendor Signature
                            </span>
                        </div>
                        <div>
                            <div className="border-b border-black pb-1 mb-1 font-bold">
                                {data.terminated_by_name || 'Market Supervisor'}
                            </div>
                            <span className="text-gray-600">
                                Authorized Officer / Market Supervisor
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
