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
            className={`w-[365px] sm:w-[385px] max-w-full bg-white text-black font-serif text-[8.5pt] leading-tight select-none print:w-full print:max-w-none print:m-0 p-1 ${className}`}
            style={{
                fontFamily: '"Times New Roman", Times, Georgia, serif',
            }}
        >
            {/* 1. Header Section */}
            <div className="border border-black rounded-[6px] mb-[3px] overflow-hidden bg-white">
                <table className="w-full border-collapse">
                    <tbody>
                        <tr>
                            {/* Left Logo Slot */}
                            <td className="w-[52px] h-[52px] p-0.5 text-center align-middle">
                                {defaultLeftLogo ? (
                                    <img
                                        src={defaultLeftLogo}
                                        alt="Seal"
                                        className="max-w-[48px] max-h-[48px] object-contain mx-auto block"
                                        onError={(e) => {
                                            (
                                                e.target as HTMLElement
                                            ).style.display = 'none';
                                        }}
                                    />
                                ) : (
                                    <div className="w-[46px] h-[46px] inline-block" />
                                )}
                            </td>

                            {/* Center Government Header */}
                            <td className="p-[2px_4px] text-center align-middle leading-[1.15]">
                                <div className="text-[11pt] font-bold tracking-[0.5px] uppercase m-0">
                                    OFFICIAL RECEIPT
                                </div>
                                <div className="text-[7.5pt] mt-px leading-[1.1]">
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
                            <td className="w-[52px] h-[52px] p-0.5 text-center align-middle">
                                {defaultRightLogo ? (
                                    <img
                                        src={defaultRightLogo}
                                        alt="Logo"
                                        className="max-w-[48px] max-h-[48px] object-contain mx-auto block"
                                        onError={(e) => {
                                            (
                                                e.target as HTMLElement
                                            ).style.display = 'none';
                                        }}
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
            <div className="border border-black rounded-[6px] mb-[3px] overflow-hidden bg-white">
                <table className="w-full border-collapse border-b border-black table-fixed">
                    <tbody>
                        <tr>
                            <td className="w-[44%] border-r border-black px-[5px] py-[2px] text-[6.5pt] leading-[1.1] align-middle">
                                <div>Accountable Form No. 51</div>
                                <div className="text-[5.5pt] text-[#222]">
                                    (Revised August 1994)
                                </div>
                            </td>
                            <td className="w-[56%] px-[6px] py-[2px] text-[11pt] font-black text-right tracking-[1px] align-middle">
                                ORIGINAL
                            </td>
                        </tr>
                    </tbody>
                </table>
                <table className="w-full border-collapse table-fixed">
                    <tbody>
                        <tr>
                            <td className="w-[44%] border-r border-black px-[5px] py-[2px] text-[7.5pt] align-middle">
                                <span className="font-bold text-[7pt] mr-1">
                                    DATE:
                                </span>
                                <span className="font-bold">
                                    {formattedDate}
                                </span>
                            </td>
                            <td className="w-[56%] px-[6px] py-[2px] text-right align-middle">
                                <span className="text-[7.5pt] font-bold mr-[3px]">
                                    NO.
                                </span>
                                <span className="text-[10.5pt] font-bold tracking-[0.5px]">
                                    {receiptNumber}
                                </span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* 3. Payor / Refund Section */}
            <div className="border border-black rounded-[6px] mb-[3px] overflow-hidden bg-white">
                <table className="w-full border-collapse">
                    <tbody>
                        <tr>
                            <td className="w-[78%] border-r border-black px-[5px] py-[2px] align-top min-h-[28px]">
                                <span className="text-[6.5pt] font-bold block mb-[1px]">
                                    PAYOR
                                </span>
                                <div className="text-[8.5pt] font-bold uppercase leading-[1.1]">
                                    {payorName}
                                </div>
                                {stallInfo && (
                                    <div className="text-[7pt] text-[#111]">
                                        {stallInfo}
                                    </div>
                                )}
                            </td>
                            <td className="w-[22%] px-[4px] py-[2px] align-top text-center">
                                <span className="text-[6.5pt] font-bold block mb-[1px]">
                                    REFUND
                                </span>
                                <div className="text-[7.5pt] font-bold mt-[3px]">
                                    {refund}
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* 4. Main Collection Table */}
            <div className="border border-black rounded-[6px] mb-[3px] overflow-hidden bg-white">
                <table className="w-full border-collapse table-fixed text-[7.5pt]">
                    <thead>
                        <tr>
                            <th className="w-[44%] border-r border-black border-b border-black p-[2px_2px] text-center font-bold text-[6.5pt] uppercase leading-[1.1] bg-white">
                                NATURE OF COLLECTION
                            </th>
                            <th className="w-[27%] border-r border-black border-b border-black p-[2px_2px] text-center font-bold text-[6.5pt] uppercase leading-[1.1] bg-white">
                                ACCOUNT CODE
                            </th>
                            <th className="w-[29%] border-b border-black p-[2px_2px] text-center font-bold text-[6.5pt] uppercase leading-[1.1] bg-white">
                                AMOUNT
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {tableRows.map((row, idx) => (
                            <tr
                                key={idx}
                                className="border-b border-[#ddd] h-[14px]"
                            >
                                <td className="border-r border-black px-[4px] py-[2px] text-left align-middle truncate">
                                    {row?.natureOfCollection || ''}
                                </td>
                                <td className="border-r border-black px-[4px] py-[2px] text-center align-middle truncate">
                                    {row?.accountCode || ''}
                                </td>
                                <td className="px-[4px] py-[2px] text-right align-middle">
                                    {row
                                        ? `₱${(typeof row.amount === 'number' ? row.amount : parseFloat(row.amount) || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                                        : ''}
                                </td>
                            </tr>
                        ))}

                        {/* Total Row */}
                        <tr className="font-bold text-[8pt] h-[18px]">
                            <td
                                colSpan={2}
                                className="border-t border-black border-r border-black pr-[6px] py-[3px] text-right tracking-[0.5px] text-[7.5pt]"
                            >
                                TOTAL
                            </td>
                            <td className="border-t border-black px-[4px] py-[3px] text-right text-[8pt]">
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
            <div className="border border-black rounded-[6px] mb-[3px] p-[2px_5px_4px_5px] min-h-[26px] bg-white">
                <span className="text-[6.5pt] font-bold block mb-[1px]">
                    AMOUNT IN WORDS
                </span>
                <div className="text-[7.5pt] font-bold uppercase leading-[1.15] mt-[1px]">
                    {wordsText}
                </div>
            </div>

            {/* 6. Payment Method & Check Details */}
            <div className="border border-black rounded-[6px] mb-[3px] overflow-hidden bg-white">
                <table className="w-full border-collapse">
                    <tbody>
                        <tr>
                            {/* Checkbox Options */}
                            <td className="w-[32%] border-r border-black p-[2px_4px] text-[7pt] align-middle">
                                <div className="flex items-center my-[1px] leading-[1.1]">
                                    <span className="inline-block w-[9px] h-[9px] border border-black mr-[3px] text-center leading-[8px] text-[7pt] font-bold align-middle">
                                        {isCash ? '✓' : ''}
                                    </span>
                                    <span>Cash</span>
                                </div>
                                <div className="flex items-center my-[1px] leading-[1.1]">
                                    <span className="inline-block w-[9px] h-[9px] border border-black mr-[3px] text-center leading-[8px] text-[7pt] font-bold align-middle">
                                        {isCheck ? '✓' : ''}
                                    </span>
                                    <span>Check</span>
                                </div>
                                <div className="flex items-center my-[1px] leading-[1.1]">
                                    <span className="inline-block w-[9px] h-[9px] border border-black mr-[3px] text-center leading-[8px] text-[7pt] font-bold align-middle">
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
                                            <th className="w-[38%] border-r border-black p-[1px_2px] text-center font-bold text-[6pt] leading-none">
                                                DRAWER BANK
                                            </th>
                                            <th className="w-[32%] border-r border-black p-[1px_2px] text-center font-bold text-[6pt] leading-none">
                                                NUMBER
                                            </th>
                                            <th className="w-[30%] p-[1px_2px] text-center font-bold text-[6pt] leading-none">
                                                DATE
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr className="h-[13px]">
                                            <td className="border-r border-black p-[2px_2px] text-center align-middle truncate">
                                                {bankName}
                                            </td>
                                            <td className="border-r border-black p-[2px_2px] text-center align-middle truncate">
                                                {checkNumber}
                                            </td>
                                            <td className="p-[2px_2px] text-center align-middle truncate">
                                                {checkDate}
                                            </td>
                                        </tr>
                                        <tr className="h-[13px]">
                                            <td className="border-r border-black p-[2px_2px]">
                                                &nbsp;
                                            </td>
                                            <td className="border-r border-black p-[2px_2px]">
                                                &nbsp;
                                            </td>
                                            <td className="p-[2px_2px]">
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
            <div className="border border-black rounded-[6px] mb-[3px] p-[2px_5px_2px_5px] bg-white">
                <div className="text-[6.5pt] italic mb-[2px]">
                    Received the amount stated above
                </div>
                <div className="flex items-start justify-end mt-[2px]">
                    <span className="text-[7pt] italic mr-[5px] pt-[1px]">By:</span>
                    <div className="w-[150px] text-center">
                        <div className="text-[7.5pt] font-bold uppercase leading-none mb-[1px]">
                            {collectionOfficer}
                        </div>
                        <div className="border-t border-black w-full my-[1px]" />
                        <div className="text-[6.5pt] font-bold uppercase tracking-[0.5px]">
                            COLLECTION OFFICER
                        </div>
                    </div>
                </div>
            </div>

            {/* 8. Bottom Note */}
            <div className="text-[6.5pt] leading-[1.15] p-[1px_3px_0_3px] mt-[1px] text-black">
                <strong>NOTE:</strong> Write the number and date of this receipt
                on the back of check or money order receipt.
            </div>
        </div>
    );
}
