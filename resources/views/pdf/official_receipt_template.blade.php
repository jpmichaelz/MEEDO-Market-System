<!DOCTYPE html>
<html lang="en">
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <title>Official Receipt - {{ $receiptNumber ?? 'OR' }}</title>
    <style{{ ($nonce = \Illuminate\Support\Facades\Vite::cspNonce()) ? ' nonce="'.$nonce.'"' : '' }}>
        @page {
            size: 80mm 200mm;
            margin: 3mm 4mm;
        }

        * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
        }

        body {
            font-family: 'Times New Roman', Times, serif;
            font-size: 8pt;
            color: #000;
            background-color: #fff;
            margin: 0;
            padding: 0;
            display: flex;
            justify-content: center;
        }

        .receipt-container {
            width: 290px;
            max-width: 100%;
            height: auto;
            background: #fff;
            padding: 2px;
            margin: 0 auto;
            color: #000;
        }

        /* Border Utilities */
        .border-box {
            border: 1px solid #000;
            border-radius: 5px;
            margin-bottom: 3px;
            overflow: hidden;
            background: #fff;
        }

        .border-bottom {
            border-bottom: 1px solid #000;
        }

        .border-top {
            border-top: 1px solid #000;
        }

        .border-right {
            border-right: 1px solid #000;
        }

        .border-left {
            border-left: 1px solid #000;
        }

        /* 1. Header Section */
        .header-table {
            width: 100%;
            border-collapse: collapse;
        }

        .header-logo-slot {
            width: 40px;
            height: 40px;
            text-align: center;
            vertical-align: middle;
            padding: 1px;
        }

        .header-logo-img {
            max-width: 36px;
            max-height: 36px;
            object-fit: contain;
            display: block;
            margin: 0 auto;
        }

        .header-logo-placeholder {
            width: 36px;
            height: 36px;
            display: inline-block;
        }

        .header-center {
            text-align: center;
            vertical-align: middle;
            padding: 2px 4px;
            line-height: 1.15;
        }

        .header-title {
            font-size: 11pt;
            font-weight: bold;
            letter-spacing: 0.5px;
            margin: 0;
            text-transform: uppercase;
        }

        .header-subtitle {
            font-size: 7.5pt;
            margin: 1px 0 0 0;
            line-height: 1.1;
        }

        .header-office {
            font-size: 7.5pt;
            font-weight: bold;
            margin: 1px 0 0 0;
            text-transform: uppercase;
        }

        .header-location {
            font-size: 7.5pt;
            margin: 1px 0 0 0;
        }

        /* 2. Accountable Form / Original Section */
        .accountable-table {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
        }

        .accountable-left {
            width: 44%;
        }

        .accountable-right {
            width: 56%;
        }

        .form-no-cell {
            padding: 2px 5px;
            font-size: 6.5pt;
            line-height: 1.1;
            vertical-align: middle;
        }

        .original-cell {
            padding: 2px 6px;
            font-size: 11pt;
            font-weight: 900;
            text-align: right;
            letter-spacing: 1px;
            vertical-align: middle;
        }

        .date-no-table {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
        }

        .date-cell {
            padding: 2px 5px;
            font-size: 7.5pt;
            width: 44%;
            vertical-align: middle;
        }

        .date-label {
            font-weight: bold;
            font-size: 7pt;
            margin-right: 4px;
        }

        .receipt-no-cell {
            padding: 2px 6px;
            text-align: right;
            width: 56%;
            vertical-align: middle;
        }

        .no-label {
            font-size: 7.5pt;
            font-weight: bold;
            margin-right: 3px;
            color: #b91c1c;
        }

        .no-value {
            font-size: 11pt;
            font-weight: 900;
            letter-spacing: 0.5px;
            color: #b91c1c;
            font-family: ui-monospace, monospace;
        }

        /* 3. Payor / Refund Section */
        .payor-table {
            width: 100%;
            border-collapse: collapse;
        }

        .payor-cell {
            width: 78%;
            padding: 2px 5px;
            vertical-align: top;
            min-height: 28px;
        }

        .refund-cell {
            width: 22%;
            padding: 2px 4px;
            vertical-align: top;
            text-align: center;
        }

        .section-label {
            font-size: 6.5pt;
            font-weight: bold;
            display: block;
            margin-bottom: 1px;
        }

        .payor-name {
            font-size: 8.5pt;
            font-weight: bold;
            line-height: 1.1;
            text-transform: uppercase;
        }

        .payor-sub {
            font-size: 7pt;
            color: #111;
        }

        /* 4. Collection Table */
        .collection-table {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
        }

        .collection-table th {
            font-size: 6.5pt;
            font-weight: bold;
            text-align: center;
            padding: 2px 2px;
            background: #fff;
            border-bottom: 1px solid #000;
            line-height: 1.1;
            text-transform: uppercase;
        }

        .col-nature {
            width: 44%;
        }

        .col-code {
            width: 27%;
        }

        .col-amount {
            width: 29%;
        }

        .collection-table td {
            padding: 1px 3px;
            font-size: 7pt;
            height: 17px;
            vertical-align: middle;
            border-bottom: 1px solid #ddd;
        }

        .collection-table tr.total-row td {
            border-top: 1px solid #000;
            border-bottom: none;
            font-weight: bold;
            padding: 2px 3px;
            height: 19px;
        }

        .align-left {
            text-align: left;
        }

        .align-center {
            text-align: center;
        }

        .align-right {
            text-align: right;
        }

        /* 5. Amount in Words */
        .words-container {
            padding: 2px 5px 3px 5px;
            min-height: 22px;
        }

        .words-text {
            font-size: 7pt;
            font-weight: bold;
            line-height: 1.1;
            text-transform: uppercase;
            margin-top: 1px;
        }

        /* 6. Payment Method & Check Information */
        .payment-info-table {
            width: 100%;
            border-collapse: collapse;
        }

        .method-checkboxes {
            width: 32%;
            padding: 2px 3px;
            vertical-align: middle;
            font-size: 6.5pt;
        }

        .checkbox-item {
            display: flex;
            align-items: center;
            margin: 1px 0;
            line-height: 1.05;
        }

        .checkbox-box {
            display: inline-block;
            width: 8px;
            height: 8px;
            border: 1px solid #000;
            margin-right: 3px;
            text-align: center;
            line-height: 7px;
            font-size: 6.5pt;
            font-weight: bold;
            vertical-align: middle;
        }

        .check-details-table {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
        }

        .check-details-table th {
            font-size: 5.5pt;
            font-weight: bold;
            text-align: center;
            padding: 1px 2px;
            border-bottom: 1px solid #000;
            line-height: 1;
        }

        .check-details-table td {
            font-size: 6pt;
            padding: 1.5px 2px;
            height: 13px;
            text-align: center;
            vertical-align: middle;
        }

        /* 7. Received / Collection Officer */
        .officer-container {
            padding: 2px 5px 2px 5px;
        }

        .received-text {
            font-size: 6pt;
            font-style: italic;
            margin-bottom: 3px;
        }

        .officer-signature-area {
            text-align: right;
            margin-top: 4px;
        }

        .officer-by {
            font-size: 7pt;
            margin-right: 4px;
            font-style: italic;
        }

        .signature-line-wrap {
            display: inline-block;
            width: 150px;
            text-align: center;
        }

        .officer-name {
            font-size: 7.5pt;
            font-weight: bold;
            text-transform: uppercase;
            line-height: 1;
            margin-bottom: 1px;
        }

        .signature-line {
            border-top: 1px solid #000;
            width: 100%;
            margin: 1px 0;
        }

        .officer-title {
            font-size: 6.5pt;
            font-weight: bold;
            letter-spacing: 0.5px;
            text-transform: uppercase;
        }

        /* 8. Bottom Note */
        .bottom-note {
            font-size: 6.5pt;
            line-height: 1.15;
            padding: 1px 3px 0 3px;
            margin-top: 1px;
            color: #000;
        }

        .bottom-note strong {
            font-weight: bold;
        }

        /* Print Specifics */
        @media print {
            body {
                background: #fff !important;
                margin: 0 !important;
                padding: 0 !important;
            }
            .receipt-container {
                width: 100% !important;
                padding: 0 !important;
            }
            .no-print {
                display: none !important;
            }
        }
    </style>
</head>
<body>

    <div class="receipt-container">

        {{-- 1. HEADER SECTION --}}
        <div class="border-box">
            <table class="header-table">
                <tr>
                    <td class="header-logo-slot">
                        @if(!empty($leftLogo))
                            <img src="{{ $leftLogo }}" class="header-logo-img" alt="Seal">
                        @else
                            <div class="header-logo-placeholder"></div>
                        @endif
                    </td>
                    <td class="header-center">
                        <div class="header-title">OFFICIAL RECEIPT</div>
                        <div class="header-subtitle">Republic of the Philippines</div>
                        <div class="header-office">{{ $officeName ?? 'OFFICE OF THE TREASURER' }}</div>
                        <div class="header-location">{{ $locationName ?? 'Municipality of Balingasag, Misamis Oriental' }}</div>
                    </td>
                    <td class="header-logo-slot">
                        @if(!empty($rightLogo))
                            <img src="{{ $rightLogo }}" class="header-logo-img" alt="Logo">
                        @else
                            <div class="header-logo-placeholder"></div>
                        @endif
                    </td>
                </tr>
            </table>
        </div>

        {{-- 2. ACCOUNTABLE FORM & ORIGINAL / DATE & NO SECTION --}}
        <div class="border-box">
            <table class="accountable-table">
                <tr class="border-bottom">
                    <td class="form-no-cell accountable-left border-right">
                        <div>Accountable Form No. 51</div>
                        <div style="font-size: 5.5pt; color: #222;">(Revised August 1994)</div>
                    </td>
                    <td class="original-cell accountable-right">
                        ORIGINAL
                    </td>
                </tr>
                <tr>
                    <td class="date-cell accountable-left border-right">
                        <span class="date-label">DATE:</span>
                        <span style="font-weight: bold;">{{ $paymentDate ?? now()->format('m/d/Y') }}</span>
                    </td>
                    <td class="receipt-no-cell accountable-right">
                        <span class="no-label">NO.</span>
                        <span class="no-value">{{ $receiptNumber ?? '2187491' }}</span>
                    </td>
                </tr>
            </table>
        </div>

        {{-- 3. PAYOR / REFUND SECTION --}}
        <div class="border-box">
            <table class="payor-table">
                <tr>
                    <td class="payor-cell border-right">
                        <span class="section-label">PAYOR</span>
                        <div class="payor-name">{{ $payorName ?? 'VENDOR NAME' }}</div>
                        @if(!empty($stallInfo))
                            <div class="payor-sub">{{ $stallInfo }}</div>
                        @endif
                    </td>
                    <td class="refund-cell">
                        <span class="section-label">REFUND</span>
                        <div style="font-size: 7.5pt; font-weight: bold; margin-top: 3px;">
                            {{ $refund ?? '' }}
                        </div>
                    </td>
                </tr>
            </table>
        </div>

        {{-- 4. MAIN COLLECTION TABLE --}}
        <div class="border-box" style="margin-bottom: 3px;">
            <table class="collection-table">
                <thead>
                    <tr>
                        <th class="col-nature border-right">NATURE OF COLLECTION</th>
                        <th class="col-code border-right">ACCOUNT CODE</th>
                        <th class="col-amount">AMOUNT</th>
                    </tr>
                </thead>
                <tbody>
                    @php
                        $rows = $collections ?? [];
                        // Render at least 5 rows for compact proportions without excessive height
                        $totalRowsCount = max(5, count($rows));
                    @endphp

                    @for ($i = 0; $i < $totalRowsCount; $i++)
                        @php
                            $row = $rows[$i] ?? null;
                        @endphp
                        <tr>
                            <td class="border-right align-left">
                                {{ $row['natureOfCollection'] ?? '' }}
                            </td>
                            <td class="border-right align-center">
                                {{ $row['accountCode'] ?? '' }}
                            </td>
                            <td class="align-right">
                                @if($row && isset($row['amount']) && is_numeric($row['amount']))
                                    ₱{{ number_format((float)$row['amount'], 2) }}
                                @elseif($row && isset($row['amount']))
                                    {{ $row['amount'] }}
                                @endif
                            </td>
                        </tr>
                    @endfor

                    {{-- Total Row --}}
                    <tr class="total-row">
                        <td colspan="2" class="border-right align-right" style="font-size: 7.5pt; letter-spacing: 0.5px; padding-right: 6px;">
                            TOTAL
                        </td>
                        <td class="align-right" style="font-size: 8pt;">
                            ₱{{ number_format((float)($totalAmount ?? 0), 2) }}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        {{-- 5. AMOUNT IN WORDS --}}
        <div class="border-box words-container">
            <span class="section-label">AMOUNT IN WORDS</span>
            <div class="words-text">
                {{ $amountInWords ?? 'ZERO PESOS ONLY' }}
            </div>
        </div>

        {{-- 6. PAYMENT METHOD & CHECK INFORMATION --}}
        <div class="border-box">
            <table class="payment-info-table">
                <tr>
                    <td class="method-checkboxes border-right">
                        @php
                            $method = strtolower($paymentMethod ?? 'cash');
                            $isCash = ($method === 'cash');
                            $isCheck = ($method === 'check' || $method === 'cheque');
                            $isMoneyOrder = ($method === 'money_order' || $method === 'gcash' || $method === 'bank_transfer');
                        @endphp
                        <div class="checkbox-item">
                            <span class="checkbox-box">{{ $isCash ? '✓' : '' }}</span> Cash
                        </div>
                        <div class="checkbox-item">
                            <span class="checkbox-box">{{ $isCheck ? '✓' : '' }}</span> Check
                        </div>
                        <div class="checkbox-item">
                            <span class="checkbox-box">{{ $isMoneyOrder ? '✓' : '' }}</span> Money Order
                        </div>
                    </td>
                    <td style="width: 68%; vertical-align: top; padding: 0;">
                        <table class="check-details-table">
                            <thead>
                                <tr>
                                    <th class="border-right" style="width: 38%;">DRAWER BANK</th>
                                    <th class="border-right" style="width: 32%;">NUMBER</th>
                                    <th style="width: 30%;">DATE</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td class="border-right">{{ $bankName ?? '' }}</td>
                                    <td class="border-right">{{ $checkNumber ?? '' }}</td>
                                    <td>{{ $checkDate ?? '' }}</td>
                                </tr>
                                <tr>
                                    <td class="border-right">&nbsp;</td>
                                    <td class="border-right">&nbsp;</td>
                                    <td>&nbsp;</td>
                                </tr>
                            </tbody>
                        </table>
                    </td>
                </tr>
            </table>
        </div>

        {{-- 7. RECEIVED AMOUNT / COLLECTION OFFICER --}}
        <div class="border-box officer-container">
            <div class="received-text">Received the amount stated above</div>
            <div class="officer-signature-area">
                <span class="officer-by">By:</span>
                <div class="signature-line-wrap">
                    <div class="officer-name">{{ $collectionOfficer ?? 'COLLECTING OFFICER' }}</div>
                    <div class="signature-line"></div>
                    <div class="officer-title">COLLECTION OFFICER</div>
                </div>
            </div>
        </div>

        {{-- 8. BOTTOM NOTE --}}
        <div class="bottom-note">
            <strong>NOTE:</strong> Write the number and date of this receipt on the back of check or money order receipt.
        </div>

    </div>

    @if(request()->has('auto_print') && request('auto_print') == '1')
    <script{{ ($nonce = \Illuminate\Support\Facades\Vite::cspNonce()) ? ' nonce="'.$nonce.'"' : '' }}>
        window.addEventListener('DOMContentLoaded', function() {
            setTimeout(function() {
                try {
                    window.focus();
                    window.print();
                } catch (e) {
                    console.error('Auto print error', e);
                }
            }, 250);
        });
    </script>
    @endif

</body>
</html>
