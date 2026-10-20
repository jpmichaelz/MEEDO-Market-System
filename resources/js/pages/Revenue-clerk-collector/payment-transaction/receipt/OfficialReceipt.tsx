import { numberToWords } from './numberToWords';

export interface CollectionItem {
    natureOfCollection: string;
    accountCode: string;
    amount: number | string;
}

export interface OfficialReceiptProps {
    receiptNumber?: string;
    paymentDate?: string;
    payorName?: string;
    stallInfo?: string;
    refund?: string;
    collections?: CollectionItem[];
    totalAmount?: number | string;
    amountInWords?: string;
    paymentMethod?: string;
    bankName?: string;
    checkNumber?: string;
    checkDate?: string;
    collectionOfficer?: string;
    officeName?: string;
    locationName?: string;
    leftLogo?: string;
    rightLogo?: string;
    className?: string;
    isOfflineAcknowledgment?: boolean;
    isVoided?: boolean;
}

export default function OfficialReceipt({
    receiptNumber = '5019981 B',
    paymentDate,
    payorName = 'VENDOR NAME',
    stallInfo,
    refund = '',
    collections = [],
    totalAmount,
    amountInWords,
    paymentMethod = 'cash',
    bankName = '',
    checkNumber = '',
    checkDate = '',
    collectionOfficer = 'COLLECTING OFFICER',
    officeName = 'OFFICE OF THE TREASURER',
    locationName = 'Municipality of Balingasag, Misamis Oriental',
    leftLogo,
    rightLogo,
    className = '',
    isOfflineAcknowledgment = false,
    isVoided = false,
}: OfficialReceiptProps) {
    const isActuallyVoided = Boolean(
        isVoided ||
        (receiptNumber && receiptNumber.toUpperCase().includes('VOID')),
    );
    const formattedDate = paymentDate || new Date().toLocaleDateString('en-US');
    const numericTotal =
        typeof totalAmount === 'number'
            ? totalAmount
            : typeof totalAmount === 'string'
              ? parseFloat(totalAmount) || 0
              : collections.reduce(
                    (sum, item) =>
                        sum +
                        (typeof item.amount === 'number'
                            ? item.amount
                            : parseFloat(item.amount) || 0),
                    0,
                );

    const wordsText = isActuallyVoided
        ? '*** VOIDED PAYMENT — TRANSACTION CANCELLED (NO MONETARY VALUE) ***'
        : amountInWords || numberToWords(numericTotal);

    const methodLower = (paymentMethod || 'cash').toLowerCase();
    const isCash = methodLower === 'cash';
    const isCheck = methodLower === 'check' || methodLower === 'cheque';
    const isMoneyOrder =
        methodLower === 'money_order' ||
        methodLower === 'gcash' ||
        methodLower === 'bank_transfer';

    // Ensure at least 5 rows for a compact official receipt proportion without excessive height
    const totalRowsCount = Math.max(6, collections.length);
    const tableRows = Array.from(
        { length: totalRowsCount },
        (_, i) => collections[i] || null,
    );

    const defaultLeftLogo =
        leftLogo || '/icons/Coat_of_arms_of_the_Philippines.svg';
    const defaultRightLogo = rightLogo || '/icons/seal_misamis_oriental.2.png';

    return (
        <div
            id="official-receipt-print-area"
            className={`relative w-[290px] max-w-[290px] min-w-[290px] h-auto mx-auto bg-white text-black font-serif text-[8pt] leading-tight select-none p-[6px] ${className}`}
            style={{
                width: '290px',
                maxWidth: '290px',
                minWidth: '290px',
                height: 'auto',
                margin: '0 auto',
                boxSizing: 'border-box',
                fontFamily: '"Times New Roman", Times, Georgia, serif',
                WebkitPrintColorAdjust: 'exact',
                printColorAdjust: 'exact',
                backgroundColor: '#ffffff',
                color: '#000000',
            }}
        >
            {/* VOIDED Stamp Watermark */}
            {isActuallyVoided && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden"
                >
                    <div className="transform -rotate-25 select-none border-4 border-dashed border-red-600/80 px-4 py-1.5 text-center rounded-sm bg-white/50 backdrop-blur-[0.5px]">
                        <div className="text-2xl font-black tracking-widest text-red-600/90 uppercase leading-tight">
                            VOIDED
                        </div>
                        <div className="text-[6.5pt] tracking-wider font-bold text-red-700 uppercase mt-0.5">
                            Cancelled & Reversed
                        </div>
                    </div>
                </div>
            )}

            {/* Offline Temporary Notice Tag */}
            {isOfflineAcknowledgment && (
                <div className="border-2 border-amber-600 bg-amber-50 text-amber-950 font-sans font-bold text-[7pt] text-center py-1 mb-1 rounded tracking-tight leading-tight">
                    ⚠️ OFFLINE RECORD • PENDING CLOUD SYNC
                    <div className="text-[6pt] font-normal text-amber-800">
                        Official tax credit acknowledged upon server sync
                    </div>
                </div>
            )}

            {/* 1. Header Section */}
            <div className="border border-black rounded-[5px] mb-[3px] overflow-hidden bg-white">
                <table className="w-full border-collapse">
                    <tbody>
                        <tr>
                            {/* Left Logo Slot */}
                            <td
                                className="w-[34px] h-[34px] p-0.5 text-center align-middle"
                                style={{
                                    width: '34px',
                                    minWidth: '34px',
                                    height: '34px',
                                }}
                            >
                                {defaultLeftLogo ? (
                                    <img
                                        src={defaultLeftLogo}
                                        alt="Seal"
                                        className="max-w-[30px] max-h-[30px] object-contain mx-auto block"
                                        onError={(e) => {
                                            (
                                                e.target as HTMLElement
                                            ).style.display = 'none';
                                        }}
                                    />
                                ) : (
                                    <div className="w-[30px] h-[30px] inline-block" />
                                )}
                            </td>

                            {/* Center Government Header */}
                            <td
                                className="p-[1px_2px] text-center align-middle leading-[1.1]"
                                style={{
                                    textAlign: 'center',
                                    verticalAlign: 'middle',
                                }}
                            >
                                <div className="text-[9pt] font-bold tracking-[0.5px] uppercase m-0">
                                    OFFICIAL RECEIPT
                                </div>
                                <div className="text-[6pt] mt-px leading-[1.05]">
                                    Republic of the Philippines
                                </div>
                                <div className="text-[6pt] font-bold uppercase mt-px truncate">
                                    {officeName}
                                </div>
                                <div className="text-[6pt] mt-px truncate">
                                    {locationName}
                                </div>
                            </td>

                            {/* Right Logo Slot */}
                            <td
                                className="w-[34px] h-[34px] p-0.5 text-center align-middle"
                                style={{
                                    width: '34px',
                                    minWidth: '34px',
                                    height: '34px',
                                }}
                            >
                                {defaultRightLogo ? (
                                    <img
                                        src={defaultRightLogo}
                                        alt="Logo"
                                        className="max-w-[30px] max-h-[30px] object-contain mx-auto block"
                                        onError={(e) => {
                                            (
                                                e.target as HTMLElement
                                            ).style.display = 'none';
                                        }}
                                    />
                                ) : (
                                    <div className="w-[30px] h-[30px] inline-block" />
                                )}
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* 2. Accountable Form & Original / Date & Number Section */}
            <div className="border border-black rounded-[5px] mb-[3px] overflow-hidden bg-white">
                <table className="w-full border-collapse border-b border-black table-fixed">
                    <tbody>
                        <tr>
                            <td
                                className="w-[44%] border-r border-black px-[4px] py-[1.5px] text-[6pt] leading-[1.1] align-middle"
                                style={{ width: '44%' }}
                            >
                                <div className="font-semibold">
                                    Accountable Form No. 51
                                </div>
                                <div className="text-[5pt] text-[#222]">
                                    (Revised August 1994)
                                </div>
                            </td>
                            <td
                                className="w-[56%] px-[5px] py-[1.5px] text-[9.5pt] font-black text-right tracking-[1px] align-middle"
                                style={{ width: '56%' }}
                            >
                                ORIGINAL
                            </td>
                        </tr>
                    </tbody>
                </table>
                <table className="w-full border-collapse table-fixed">
                    <tbody>
                        <tr>
                            <td
                                className="w-[44%] border-r border-black px-[4px] py-[1.5px] text-[7pt] align-middle"
                                style={{ width: '44%' }}
                            >
                                <span className="font-bold text-[6.5pt] mr-1">
                                    DATE:
                                </span>
                                <span className="font-bold">
                                    {formattedDate}
                                </span>
                            </td>
                            <td
                                className="w-[56%] px-[5px] py-[1.5px] text-right align-middle"
                                style={{ width: '56%' }}
                            >
                                <span className="text-[7pt] font-bold mr-[3px] text-red-700">
                                    NO.
                                </span>
                                <span className="text-[9.5pt] font-black tracking-[0.5px] text-red-700 font-mono">
                                    {receiptNumber}
                                </span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* 3. Payor / Refund Section */}
            <div className="border border-black rounded-[5px] mb-[3px] overflow-hidden bg-white">
                <table className="w-full border-collapse">
                    <tbody>
                        <tr>
                            <td
                                className="w-[78%] border-r border-black px-[4px] py-[2px] align-top min-h-[24px]"
                                style={{ width: '78%' }}
                            >
                                <span className="text-[6pt] font-bold block mb-[1px]">
                                    PAYOR
                                </span>
                                <div className="text-[7.5pt] font-bold uppercase leading-[1.1]">
                                    {payorName}
                                </div>
                                {stallInfo && (
                                    <div className="text-[6pt] text-[#111]">
                                        {stallInfo}
                                    </div>
                                )}
                            </td>
                            <td
                                className="w-[22%] px-[3px] py-[2px] align-top text-center"
                                style={{ width: '22%' }}
                            >
                                <span className="text-[6pt] font-bold block mb-[1px]">
                                    REFUND
                                </span>
                                <div className="text-[7pt] font-bold mt-[1px]">
                                    {refund}
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* 4. Main Collection Table */}
            <div className="border border-black rounded-[5px] mb-[3px] overflow-hidden bg-white">
                <table className="w-full border-collapse table-fixed text-[7pt]">
                    <thead>
                        <tr>
                            <th scope="col"
                                className="w-[44%] border-r border-black border-b border-black p-[2px_2px] text-center font-bold text-[6pt] uppercase leading-[1.1] bg-white"
                                style={{ width: '44%' }}
                            >
                                NATURE OF COLLECTION
                            </th>
                            <th scope="col"
                                className="w-[27%] border-r border-black border-b border-black p-[2px_2px] text-center font-bold text-[6pt] uppercase leading-[1.1] bg-white"
                                style={{ width: '27%' }}
                            >
                                ACCOUNT CODE
                            </th>
                            <th scope="col"
                                className="w-[29%] border-b border-black p-[2px_2px] text-center font-bold text-[6pt] uppercase leading-[1.1] bg-white"
                                style={{ width: '29%' }}
                            >
                                AMOUNT
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {tableRows.map((row, idx) => (
                            <tr
                                key={idx}
                                className="border-b border-[#ddd] h-[17px]"
                                style={{ height: '17px' }}
                            >
                                <td
                                    className="border-r border-black px-[3px] py-[1px] text-left align-middle truncate"
                                    style={{ width: '44%' }}
                                >
                                    {row?.natureOfCollection || ''}
                                </td>
                                <td
                                    className="border-r border-black px-[3px] py-[1px] text-center align-middle truncate"
                                    style={{ width: '27%' }}
                                >
                                    {row?.accountCode || ''}
                                </td>
                                <td
                                    className="px-[3px] py-[1px] text-right align-middle"
                                    style={{ width: '29%' }}
                                >
                                    {row
                                        ? `₱${(typeof row.amount === 'number' ? row.amount : parseFloat(row.amount) || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                                        : ''}
                                </td>
                            </tr>
                        ))}

                        {/* Total Row */}
                        <tr
                            className="font-bold text-[7.5pt] h-[19px]"
                            style={{ height: '19px' }}
                        >
                            <td
                                colSpan={2}
                                className="border-t border-black border-r border-black pr-[5px] py-[2px] text-right tracking-[0.5px] text-[7pt]"
                            >
                                TOTAL
                            </td>
                            <td className="border-t border-black px-[3px] py-[2px] text-right text-[7.5pt]">
                                ₱
                                {numericTotal.toLocaleString('en-PH', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                })}
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* 5. Amount in Words */}
            <div className="border border-black rounded-[5px] mb-[3px] p-[2.5px_5px] min-h-[22px] bg-white">
                <span className="text-[6pt] font-bold block mb-[1px]">
                    AMOUNT IN WORDS
                </span>
                <div className="text-[6.5pt] font-bold uppercase leading-[1.1] mt-[1px]">
                    {wordsText}
                </div>
            </div>

            {/* 6. Payment Method & Check Details */}
            <div className="border border-black rounded-[5px] mb-[3px] overflow-hidden bg-white">
                <table className="w-full border-collapse">
                    <tbody>
                        <tr>
                            {/* Checkbox Options */}
                            <td
                                className="w-[32%] border-r border-black p-[2px_3px] text-[6pt] align-middle"
                                style={{ width: '32%' }}
                            >
                                <div className="flex items-center my-[1px] leading-[1.05]">
                                    <span className="inline-block w-[8px] h-[8px] border border-black mr-[3px] text-center leading-[7px] text-[6pt] font-bold align-middle">
                                        {isCash ? '✓' : ''}
                                    </span>
                                    <span>Cash</span>
                                </div>
                                <div className="flex items-center my-[1px] leading-[1.05]">
                                    <span className="inline-block w-[8px] h-[8px] border border-black mr-[3px] text-center leading-[7px] text-[6pt] font-bold align-middle">
                                        {isCheck ? '✓' : ''}
                                    </span>
                                    <span>Check</span>
                                </div>
                                <div className="flex items-center my-[1px] leading-[1.05]">
                                    <span className="inline-block w-[8px] h-[8px] border border-black mr-[3px] text-center leading-[7px] text-[6pt] font-bold align-middle">
                                        {isMoneyOrder ? '✓' : ''}
                                    </span>
                                    <span>Money Order</span>
                                </div>
                            </td>

                            {/* Check Details Table */}
                            <td
                                className="w-[68%] p-0 align-top"
                                style={{ width: '68%' }}
                            >
                                <table className="w-full border-collapse table-fixed text-[6pt]">
                                    <thead>
                                        <tr className="border-b border-black">
                                            <th scope="col"
                                                className="w-[38%] border-r border-black p-[1px_2px] text-center font-bold text-[5pt] leading-none"
                                                style={{ width: '38%' }}
                                            >
                                                DRAWER BANK
                                            </th>
                                            <th scope="col"
                                                className="w-[32%] border-r border-black p-[1px_2px] text-center font-bold text-[5pt] leading-none"
                                                style={{ width: '32%' }}
                                            >
                                                NUMBER
                                            </th>
                                            <th scope="col"
                                                className="w-[30%] p-[1px_2px] text-center font-bold text-[5pt] leading-none"
                                                style={{ width: '30%' }}
                                            >
                                                DATE
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr
                                            className="h-[13px]"
                                            style={{ height: '13px' }}
                                        >
                                            <td className="border-r border-black p-[1.5px_2px] text-center align-middle truncate">
                                                {bankName}
                                            </td>
                                            <td className="border-r border-black p-[1.5px_2px] text-center align-middle truncate">
                                                {checkNumber}
                                            </td>
                                            <td className="p-[1.5px_2px] text-center align-middle truncate">
                                                {checkDate}
                                            </td>
                                        </tr>
                                        <tr
                                            className="h-[13px]"
                                            style={{ height: '13px' }}
                                        >
                                            <td className="border-r border-black p-[1.5px_2px]">
                                                &nbsp;
                                            </td>
                                            <td className="border-r border-black p-[1.5px_2px]">
                                                &nbsp;
                                            </td>
                                            <td className="p-[1.5px_2px]">
                                                &nbsp;
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* 7. Received Amount / Collection Officer */}
            <div className="border border-black rounded-[5px] mb-[3px] p-[2.5px_5px] bg-white">
                <div className="text-[6pt] italic mb-[1.5px]">
                    Received the amount stated above
                </div>
                <div className="flex items-start justify-end mt-[2px]">
                    <span className="text-[6pt] italic mr-[5px] pt-[1px]">
                        By:
                    </span>
                    <div className="w-[140px] text-center">
                        <div className="text-[7pt] font-bold uppercase leading-none mb-[1px]">
                            {collectionOfficer}
                        </div>
                        <div className="border-t border-black w-full my-[1px]" />
                        <div className="text-[5.5pt] font-bold uppercase tracking-[0.5px]">
                            COLLECTION OFFICER
                        </div>
                    </div>
                </div>
            </div>

            {/* 8. Bottom Note */}
            <div className="text-[5.5pt] leading-[1.1] p-[0_2px] mt-[1px] text-black">
                <strong>NOTE:</strong> Write the number and date of this receipt
                on the back of check or money order receipt.
            </div>

            {/* Direct browser print rules ensuring 1:1 modal replica during any print invocation */}
            <style>{`
                @media print {
                    @page {
                        size: auto;
                        margin: 4mm 6mm;
                    }
                    body {
                        background: #ffffff !important;
                    }
                    body * {
                        visibility: hidden;
                    }
                    #official-receipt-print-area,
                    #official-receipt-print-area * {
                        visibility: visible !important;
                    }
                    #official-receipt-print-area {
                        position: fixed !important;
                        left: 50% !important;
                        top: 4mm !important;
                        transform: translateX(-50%) !important;
                        width: 290px !important;
                        max-width: 290px !important;
                        min-width: 290px !important;
                        height: auto !important;
                        margin: 0 !important;
                        padding: 2px !important;
                        box-shadow: none !important;
                        background: #ffffff !important;
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                    }
                }
            `}</style>
        </div>
    );
}
