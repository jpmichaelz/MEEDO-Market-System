import React from 'react';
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
}

export default function OfficialReceipt({
    receiptNumber = '2187491',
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
    locationName = 'Province of Davao De Oro',
    leftLogo,
    rightLogo,
    className = '',
}: OfficialReceiptProps) {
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

    const wordsText = amountInWords || numberToWords(numericTotal);

    const methodLower = (paymentMethod || 'cash').toLowerCase();
    const isCash = methodLower === 'cash';
    const isCheck = methodLower === 'check' || methodLower === 'cheque';
    const isMoneyOrder =
        methodLower === 'money_order' ||
        methodLower === 'gcash' ||
        methodLower === 'bank_transfer';

    // Ensure at least 5 rows to maintain the physical form's proportions
    const totalRowsCount = Math.max(5, collections.length);
    const tableRows = Array.from({ length: totalRowsCount }, (_, i) => collections[i] || null);

    return (
        <div
            id="official-receipt-print-area"
            className={`w-[334px] sm:w-[350px] max-w-full bg-white text-black font-serif text-[8pt] leading-tight select-none print:w-full print:max-w-none print:m-0 p-1 ${className}`}
            style={{
                fontFamily: '"Times New Roman", Times, Georgia, serif',
            }}
        >
            {/* 1. Header Section */}
            <div className="border border-black rounded-md mb-[3px] overflow-hidden bg-white">
                <table className="w-full border-collapse">
                    <tbody>
                        <tr>
                            {/* Left Logo Slot */}
                            <td className="w-[52px] h-[52px] border-r border-black p-0.5 text-center align-middle">
                                {leftLogo ? (
                                    <img
                                        src={leftLogo}
                                        alt="Seal"
                                        className="max-w-[48px] max-h-[48px] object-contain mx-auto block"
                                    />
                                ) : (
                                    <div className="w-[46px] h-[46px] inline-block" />
                                )}
                            </td>

                            {/* Center Government Header */}
                            <td className="p-1 text-center align-middle leading-[1.15]">
                                <div className="text-[11pt] font-black tracking-wide uppercase">
                                    OFFICIAL RECEIPT
                                </div>
                                <div className="text-[7.5pt] mt-px">
                                    Republic of the Philippines
                                </div>
                                <div className="text-[7.5pt] font-bold uppercase mt-px">
                                    {officeName}
                                </div>
                                <div className="text-[7.5pt] mt-px">
                                    {locationName}
                                </div>
                            </td>

                            {/* Right Logo Slot */}
                            <td className="w-[52px] h-[52px] border-l border-black p-0.5 text-center align-middle">
                                {rightLogo ? (
                                    <img
                                        src={rightLogo}
                                        alt="Logo"
                                        className="max-w-[48px] max-h-[48px] object-contain mx-auto block"
                                    />
                                ) : (
                                    <div className="w-[46px] h-[46px] inline-block" />
                                )}
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* 2. Accountable Form & Original / Date & Number Section */}
            <div className="border border-black rounded-md mb-[3px] overflow-hidden bg-white">
                <table className="w-full border-collapse border-b border-black">
                    <tbody>
                        <tr>
                            <td className="w-[60%] border-r border-black px-1.5 py-0.5 text-[6.5pt] leading-tight align-middle">
                                <div>Accountable Form No. 51</div>
                                <div className="text-[5.5pt] text-gray-800">
                                    (Revised August 1994)
                                </div>
                            </td>
                            <td className="w-[40%] px-1.5 py-0.5 text-[11pt] font-black text-right tracking-wider align-middle">
                                ORIGINAL
                            </td>
                        </tr>
                    </tbody>
                </table>
                <table className="w-full border-collapse">
                    <tbody>
                        <tr>
                            <td className="w-1/2 border-r border-black px-1.5 py-0.5 text-[7.5pt] align-middle">
                                <span className="font-bold text-[7pt] mr-1">
                                    DATE:
                                </span>
                                <span className="font-bold">
                                    {formattedDate}
                                </span>
                            </td>
                            <td className="w-1/2 px-1.5 py-0.5 text-right align-middle">
                                <span className="text-[7.5pt] font-bold mr-1">
                                    NO.
                                </span>
                                <span className="text-[10.5pt] font-black tracking-tight">
                                    {receiptNumber}
                                </span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* 3. Payor / Refund Section */}
            <div className="border border-black rounded-md mb-[3px] overflow-hidden bg-white">
                <table className="w-full border-collapse">
                    <tbody>
                        <tr>
                            <td className="w-[78%] border-r border-black p-1.5 align-top min-h-[30px]">
                                <span className="text-[6.5pt] font-bold block mb-0.5">
                                    PAYOR
                                </span>
                                <div className="text-[8.5pt] font-black uppercase leading-tight">
                                    {payorName}
                                </div>
                                {stallInfo && (
                                    <div className="text-[7pt] text-gray-900 mt-0.5">
                                        {stallInfo}
                                    </div>
                                )}
                            </td>
                            <td className="w-[22%] p-1.5 align-top text-center">
                                <span className="text-[6.5pt] font-bold block mb-0.5">
                                    REFUND
                                </span>
                                <div className="text-[7.5pt] font-bold mt-1">
                                    {refund}
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* 4. Main Collection Table */}
            <div className="border border-black rounded-md mb-[3px] overflow-hidden bg-white">
                <table className="w-full border-collapse table-fixed text-[7.5pt]">
                    <thead>
                        <tr className="border-b border-black">
                            <th className="w-[44%] border-r border-black p-1 text-center font-black text-[6.5pt] uppercase leading-tight">
                                NATURE OF COLLECTION
                            </th>
                            <th className="w-[27%] border-r border-black p-1 text-center font-black text-[6.5pt] uppercase leading-tight">
                                ACCOUNT CODE
                            </th>
                            <th className="w-[29%] p-1 text-center font-black text-[6.5pt] uppercase leading-tight">
                                AMOUNT
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {tableRows.map((row, idx) => (
                            <tr
                                key={idx}
                                className="border-b border-gray-300 h-[15px]"
                            >
                                <td className="border-r border-black px-1.5 py-0.5 text-left truncate">
                                    {row?.natureOfCollection || ''}
                                </td>
                                <td className="border-r border-black px-1 py-0.5 text-center truncate">
                                    {row?.accountCode || ''}
                                </td>
                                <td className="px-1.5 py-0.5 text-right font-medium">
                                    {row
                                        ? `₱${(typeof row.amount === 'number' ? row.amount : parseFloat(row.amount) || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                                        : ''}
                                </td>
                            </tr>
                        ))}

                        {/* Total Row */}
                        <tr className="border-t border-black font-black text-[8pt] h-[19px]">
                            <td
                                colSpan={2}
                                className="border-r border-black px-2 py-0.5 text-right tracking-wider text-[7.5pt]"
                            >
                                TOTAL
                            </td>
                            <td className="px-1.5 py-0.5 text-right">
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
            <div className="border border-black rounded-md mb-[3px] p-1.5 min-h-[28px] bg-white">
                <span className="text-[6.5pt] font-bold block mb-0.5">
                    AMOUNT IN WORDS
                </span>
                <div className="text-[7.5pt] font-black uppercase leading-tight">
                    {wordsText}
                </div>
            </div>

            {/* 6. Payment Method & Check Details */}
            <div className="border border-black rounded-md mb-[3px] overflow-hidden bg-white">
                <table className="w-full border-collapse">
                    <tbody>
                        <tr>
                            {/* Checkbox Options */}
                            <td className="w-[32%] border-r border-black p-1 text-[7pt] align-middle">
                                <div className="flex items-center my-0.5">
                                    <span className="w-2.5 h-2.5 border border-black inline-flex items-center justify-center mr-1 text-[7pt] font-bold leading-none">
                                        {isCash ? '✓' : ''}
                                    </span>
                                    <span>Cash</span>
                                </div>
                                <div className="flex items-center my-0.5">
                                    <span className="w-2.5 h-2.5 border border-black inline-flex items-center justify-center mr-1 text-[7pt] font-bold leading-none">
                                        {isCheck ? '✓' : ''}
                                    </span>
                                    <span>Check</span>
                                </div>
                                <div className="flex items-center my-0.5">
                                    <span className="w-2.5 h-2.5 border border-black inline-flex items-center justify-center mr-1 text-[7pt] font-bold leading-none">
                                        {isMoneyOrder ? '✓' : ''}
                                    </span>
                                    <span>Money Order</span>
                                </div>
                            </td>

                            {/* Check Details Table */}
                            <td className="w-[68%] p-0 align-top">
                                <table className="w-full border-collapse table-fixed text-[6.5pt]">
                                    <thead>
                                        <tr className="border-b border-black">
                                            <th className="w-[38%] border-r border-black p-0.5 text-center font-bold">
                                                DRAWER BANK
                                            </th>
                                            <th className="w-[32%] border-r border-black p-0.5 text-center font-bold">
                                                NUMBER
                                            </th>
                                            <th className="w-[30%] p-0.5 text-center font-bold">
                                                DATE
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr className="h-[14px]">
                                            <td className="border-r border-black px-1 text-center truncate">
                                                {bankName}
                                            </td>
                                            <td className="border-r border-black px-1 text-center truncate">
                                                {checkNumber}
                                            </td>
                                            <td className="px-1 text-center truncate">
                                                {checkDate}
                                            </td>
                                        </tr>
                                        <tr className="h-[14px]">
                                            <td className="border-r border-black px-1">
                                                &nbsp;
                                            </td>
                                            <td className="border-r border-black px-1">
                                                &nbsp;
                                            </td>
                                            <td className="px-1">&nbsp;</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* 7. Received Amount / Collection Officer */}
            <div className="border border-black rounded-md mb-[3px] p-1.5 bg-white">
                <div className="text-[6.5pt] italic mb-2">
                    Received the amount stated above
                </div>
                <div className="text-right mt-1">
                    <span className="text-[7pt] italic mr-1">By:</span>
                    <div className="inline-block w-[160px] text-center">
                        <div className="text-[7.5pt] font-black uppercase leading-tight">
                            {collectionOfficer}
                        </div>
                        <div className="border-t border-black w-full my-0.5" />
                        <div className="text-[6.5pt] font-bold uppercase tracking-wider">
                            COLLECTION OFFICER
                        </div>
                    </div>
                </div>
            </div>

            {/* 8. Bottom Note */}
            <div className="text-[6.5pt] leading-tight px-1 text-black">
                <span className="font-bold">NOTE:</span> Write the number and
                date of this receipt on the back of check or money order
                receipt.
            </div>
        </div>
    );
}
