<!DOCTYPE html>
<html lang="en">
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Report of Collections and Deposits (RCD) - {{ $report['report_no'] ?? '032' }}</title>
    <style{{ ($nonce = \Illuminate\Support\Facades\Vite::cspNonce()) ? ' nonce="'.$nonce.'"' : '' }}>
        @page {
            size: A4 portrait;
            margin: 8mm 10mm;
        }

        * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
        }

        body {
            font-family: Arial, Helvetica, sans-serif;
            font-size: 9pt;
            color: #000;
            background-color: #fff;
            margin: 0;
            padding: 0;
            line-height: 1.15;
        }

        .screen-toolbar {
            text-align: center;
            padding: 10px;
            background-color: #f1f5f9;
            border-bottom: 1px solid #cbd5e1;
            margin-bottom: 12px;
        }

        .btn-print {
            background-color: #2563eb;
            color: #fff;
            border: none;
            padding: 7px 16px;
            font-size: 13px;
            font-weight: bold;
            border-radius: 6px;
            cursor: pointer;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }

        .btn-print:hover {
            background-color: #1d4ed8;
        }

        .btn-close {
            background-color: #64748b;
            color: #fff;
            border: none;
            padding: 7px 16px;
            font-size: 13px;
            font-weight: bold;
            border-radius: 6px;
            cursor: pointer;
            margin-left: 8px;
        }

        /* ─── MAIN FORM CONTAINER (SOLID 2PX OUTER BORDER) ─── */
        .rcd-document {
            width: 100%;
            max-width: 190mm;
            margin: 0 auto;
            border: 2px solid #000;
            background: #fff;
        }

        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .text-left { text-align: left; }
        .font-bold { font-weight: bold; }
        .uppercase { text-transform: uppercase; }
        .underline { text-decoration: underline; }

        /* Continuous sharp table borders */
        table.grid-table {
            width: 100%;
            border-collapse: collapse;
            border-spacing: 0;
            border-top: 1px solid #000;
            border-bottom: 1px solid #000;
        }

        table.grid-table th, 
        table.grid-table td {
            border: 1px solid #000;
            padding: 2.5px 4px;
            font-size: 8.5pt;
        }

        .header-section {
            text-align: center;
            padding: 6px 4px 5px;
            border-bottom: 1px solid #000;
        }

        .header-title {
            font-size: 11pt;
            font-weight: bold;
            margin: 0;
            letter-spacing: 0.5px;
        }

        .header-sub {
            font-size: 9pt;
            margin: 1px 0 0;
        }

        /* Metadata table */
        table.meta-table {
            width: 100%;
            border-collapse: collapse;
            border-bottom: 1px solid #000;
        }

        table.meta-table td {
            border: none;
            padding: 3px 6px;
            font-size: 8.5pt;
            vertical-align: middle;
        }

        .line-value {
            display: inline-block;
            border-bottom: 1px solid #000;
            font-weight: bold;
            text-align: center;
            padding-bottom: 1px;
        }

        .section-bar {
            font-weight: bold;
            font-size: 8.5pt;
            padding: 2px 6px;
            background-color: #fff;
        }

        .grid-row-empty {
            height: 18px;
        }

        /* Split Section */
        .split-table {
            width: 100%;
            border-collapse: collapse;
            border-bottom: 1px solid #000;
        }

        .split-table > tbody > tr > td {
            border: none;
            padding: 0;
            vertical-align: top;
        }

        .split-left-cell {
            width: 58%;
            border-right: 1px solid #000 !important;
            padding: 6px 8px !important;
        }

        .split-right-cell {
            width: 42%;
            padding: 0 !important;
        }

        /* Summary lines */
        .sum-table {
            width: 100%;
            border-collapse: collapse;
        }

        .sum-table td {
            border: none;
            padding: 2px 0;
            font-size: 8.5pt;
        }

        .sum-line {
            display: inline-block;
            min-width: 105px;
            text-align: right;
            border-bottom: 1px solid #000;
            font-weight: bold;
            padding-bottom: 1px;
        }

        .sum-line-double {
            display: inline-block;
            min-width: 105px;
            text-align: right;
            border-bottom: 3px double #000;
            font-weight: bold;
            padding-bottom: 1px;
        }

        /* Checks table */
        table.checks-table {
            width: 100%;
            border-collapse: collapse;
        }

        table.checks-table th, 
        table.checks-table td {
            border: none;
            border-bottom: 1px solid #000;
            border-right: 1px solid #000;
            padding: 2px 4px;
            font-size: 8pt;
        }

        table.checks-table th:last-child, 
        table.checks-table td:last-child {
            border-right: none;
        }

        /* Signatories */
        table.sig-table {
            width: 100%;
            border-collapse: collapse;
        }

        table.sig-table > tbody > tr > td {
            border: none;
            padding: 6px 8px;
            font-size: 8pt;
            vertical-align: top;
            width: 50%;
        }

        table.sig-table > tbody > tr > td:first-child {
            border-right: 1px solid #000;
        }

        .sig-subtable {
            width: 100%;
            border-collapse: collapse;
            margin-top: 24px;
        }

        .sig-subtable td {
            border: none;
            padding: 0;
            vertical-align: bottom;
            text-align: center;
        }

        .sig-line {
            border-top: 1px solid #000;
            margin-top: 1px;
            padding-top: 1px;
            font-size: 7pt;
        }

        @media print {
            .screen-toolbar {
                display: none !important;
            }

            body {
                margin: 0 !important;
                padding: 0 !important;
            }

            .rcd-document {
                border: 2px solid #000 !important;
                max-width: 100% !important;
                margin: 0 auto !important;
            }
        }
    </style>
</head>
<body>

    <div class="screen-toolbar">
        <button type="button" class="btn-print" id="btn-print-rcd">🖨️ Print Official RCD (A4)</button>
        <button type="button" class="btn-close" id="btn-close-rcd">Close</button>
    </div>

    <div class="rcd-document">
        <!-- ─── 1. HEADER ──────────────────────────────────────────────── -->
        <div class="header-section">
            <h1 class="header-title uppercase">REPORT OF COLLECTIONS AND DEPOSITS</h1>
            <p class="header-sub">Balingasag, Misamis Oriental</p>
            <p class="header-sub">(LGU)</p>
        </div>

        <!-- ─── 2. METADATA ────────────────────────────────────────────── -->
        <table class="meta-table">
            <tr>
                <td style="width: 65%;">
                    <span class="font-bold">FUND :</span>
                    <span class="line-value uppercase" style="min-width: 260px; text-align: left; padding-left: 8px;">
                        {{ $report['fund'] ?? 'GENERAL FUND' }}
                    </span>
                </td>
                <td style="width: 35%; text-align: right;">
                    <span class="font-bold">Date :</span>
                    <span class="line-value" style="min-width: 100px;">
                        {{ $report['date_formatted'] ?? date('d-M-y') }}
                    </span>
                </td>
            </tr>
            <tr>
                <td style="padding-top: 4px;">
                    <span class="font-bold">Name of Accountable Officer :</span>
                    <div style="display: inline-block; vertical-align: top; margin-left: 4px;">
                        <span class="line-value uppercase" style="min-width: 230px;">
                            {{ $report['accountable_officer']['name'] ?? 'ENIEGO P. CAGAMPANG JR.' }}
                        </span>
                        <div style="text-align: center; font-size: 7.5pt; font-weight: bold; margin-top: 1px;">
                            {{ $report['accountable_officer']['position'] ?? 'RCC - III' }}
                        </div>
                    </div>
                </td>
                <td style="text-align: right; vertical-align: top; padding-top: 4px;">
                    <span class="font-bold">Report No.</span>
                    <span class="line-value" style="min-width: 100px;">
                        {{ $report['report_no'] ?? '032' }}
                    </span>
                </td>
            </tr>
        </table>

        <!-- ─── 3. SECTION A: COLLECTIONS ──────────────────────────────── -->
        <div class="section-bar uppercase">A. COLLECTIONS</div>
        <div style="padding: 1px 6px 3px; font-size: 8pt; font-weight: bold;">1. For Collectors</div>

        <table class="grid-table">
            <thead>
                <tr class="font-bold text-center">
                    <th rowspan="2" style="width: 38%;">Type (Form No.)</th>
                    <th colspan="2" style="width: 42%;">Official Receipt / Serial No.</th>
                    <th rowspan="2" style="width: 20%;">Amount</th>
                </tr>
                <tr class="font-bold text-center">
                    <th style="width: 21%;">From</th>
                    <th style="width: 21%;">To</th>
                </tr>
            </thead>
            <tbody>
                <!-- Row 1: Accountable Form 51 -->
                <tr>
                    <td class="text-center font-bold">{{ $report['collections_section']['af51']['type'] ?? 'A.F. # 51' }}</td>
                    <td class="text-center font-mono">{{ $report['collections_section']['af51']['serial_from'] ?? '' }}</td>
                    <td class="text-center font-mono">{{ $report['collections_section']['af51']['serial_to'] ?? '' }}</td>
                    <td class="text-right font-mono font-bold">
                        {{ ($report['collections_section']['total_amount'] ?? 0) > 0 ? number_format($report['collections_section']['total_amount'], 2) : '' }}
                    </td>
                </tr>

                <!-- Full continuous blank rows matching the physical form -->
                <tr class="grid-row-empty"><td></td><td></td><td></td><td></td></tr>
                <tr class="grid-row-empty"><td></td><td></td><td></td><td></td></tr>
                <tr class="grid-row-empty"><td></td><td></td><td></td><td></td></tr>
                <tr class="grid-row-empty"><td></td><td></td><td></td><td></td></tr>
                <tr class="grid-row-empty"><td></td><td></td><td></td><td></td></tr>

                <!-- Total Amount Row -->
                <tr class="font-bold" style="border-top: 2px solid #000;">
                    <td colspan="3" class="text-center uppercase" style="padding: 3.5px;">TOTAL AMOUNT</td>
                    <td class="text-right font-mono" style="padding: 3.5px;">
                        {{ ($report['collections_section']['total_amount'] ?? 0) > 0 ? number_format($report['collections_section']['total_amount'], 2) : '-' }}
                    </td>
                </tr>
            </tbody>
        </table>

        <!-- Subsection 2: For Liquidating Officers / Treasurers -->
        <div style="padding: 2px 6px; font-size: 8pt; font-weight: bold; border-top: 1px solid #000;">
            2. For Liquidating Officers / Treasurers
        </div>
        <table class="grid-table">
            <thead>
                <tr class="font-bold text-center">
                    <th style="width: 60%;">Name of Accountable Officer</th>
                    <th style="width: 20%;">Report No.</th>
                    <th style="width: 20%;">Amount</th>
                </tr>
            </thead>
            <tbody>
                @if(($report['collections_section']['total_amount'] ?? 0) > 0)
                    <tr>
                        <td class="text-center font-bold uppercase">{{ $report['accountable_officer']['name'] ?? 'ENIEGO P. CAGAMPANG JR.' }}</td>
                        <td class="text-center font-mono">{{ $report['report_no'] ?? '032' }}</td>
                        <td class="text-right font-mono font-bold">{{ number_format($report['collections_section']['total_amount'], 2) }}</td>
                    </tr>
                @else
                    <tr class="grid-row-empty"><td></td><td></td><td></td></tr>
                @endif
            </tbody>
        </table>

        <!-- ─── 4. SECTION B: REMITTANCES / DEPOSITS ────────────────────── -->
        <div class="section-bar uppercase border-t">B. REMITTANCES / DEPOSITS</div>
        <table class="grid-table">
            <thead>
                <tr class="font-bold text-center">
                    <th style="width: 60%;">Accountable Officer / Bank</th>
                    <th style="width: 20%;">Reference</th>
                    <th style="width: 20%;">Amount</th>
                </tr>
            </thead>
            <tbody>
                @if(($report['collections_section']['total_amount'] ?? 0) > 0)
                    <tr>
                        <td class="text-center font-bold uppercase">{{ $report['liquidating_officer']['name'] ?? 'YOLANDO S. MENIANO' }} — MUNICIPAL TREASURY</td>
                        <td class="text-center font-mono">RCD-{{ $report['report_no'] ?? '032' }}</td>
                        <td class="text-right font-mono font-bold">{{ number_format($report['collections_section']['total_amount'], 2) }}</td>
                    </tr>
                @else
                    <tr class="grid-row-empty"><td></td><td></td><td></td></tr>
                @endif
            </tbody>
        </table>

        <!-- ─── 5. ACCOUNTABILITY OF ACCOUNTABLE FORMS ─────────────────── -->
        <div class="section-bar uppercase border-t">ACCOUNTABILITY OF ACCOUNTABLE FORMS</div>
        <table class="grid-table" style="font-size: 8pt;">
            <thead>
                <tr class="font-bold text-center">
                    <th rowspan="3" style="width: 16%;">Name of Form</th>
                    <th colspan="3" style="width: 21%;">Beginning Balance</th>
                    <th colspan="3" style="width: 21%;">Receipts</th>
                    <th colspan="3" style="width: 21%;">Issued</th>
                    <th colspan="3" style="width: 21%;">Ending Balance</th>
                </tr>
                <tr class="font-bold text-center">
                    <th rowspan="2" style="width: 5%;">QTY</th>
                    <th colspan="2" style="width: 16%;">Inclusive Serial Nos.</th>
                    <th rowspan="2" style="width: 5%;">QTY</th>
                    <th colspan="2" style="width: 16%;">Inclusive Serial Nos.</th>
                    <th rowspan="2" style="width: 5%;">QTY</th>
                    <th colspan="2" style="width: 16%;">Inclusive Serial Nos.</th>
                    <th rowspan="2" style="width: 5%;">QTY</th>
                    <th colspan="2" style="width: 16%;">Inclusive Serial Nos.</th>
                </tr>
                <tr class="font-bold text-center">
                    <th style="width: 8%;">From</th><th style="width: 8%;">To</th>
                    <th style="width: 8%;">From</th><th style="width: 8%;">To</th>
                    <th style="width: 8%;">From</th><th style="width: 8%;">To</th>
                    <th style="width: 8%;">From</th><th style="width: 8%;">To</th>
                </tr>
            </thead>
            <tbody>
                @php
                    $af = $report['accountability_forms']['af51'] ?? null;
                @endphp
                <tr class="text-center font-mono">
                    <td class="text-left font-bold font-sans">{{ $af['name'] ?? 'A. F. # 51' }}</td>
                    <!-- Beginning -->
                    <td>{{ $af['beginning']['qty'] ?? '' }}</td>
                    <td>{{ $af['beginning']['from'] ?? '' }}</td>
                    <td>{{ $af['beginning']['to'] ?? '' }}</td>
                    <!-- Receipts -->
                    <td class="font-bold">{{ $af['receipts']['qty'] ?? '' }}</td>
                    <td>{{ $af['receipts']['from'] ?? '' }}</td>
                    <td>{{ $af['receipts']['to'] ?? '' }}</td>
                    <!-- Issued -->
                    <td class="font-bold">{{ $af['issued']['qty'] ?? '' }}</td>
                    <td>{{ $af['issued']['from'] ?? '' }}</td>
                    <td>{{ $af['issued']['to'] ?? '' }}</td>
                    <!-- Ending -->
                    <td class="font-bold">{{ $af['ending']['qty'] ?? '' }}</td>
                    <td>{{ $af['ending']['from'] ?? '' }}</td>
                    <td>{{ $af['ending']['to'] ?? '' }}</td>
                </tr>

                <!-- Continuous blank rows matching physical form -->
                <tr class="grid-row-empty"><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>
                <tr class="grid-row-empty"><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>
                <tr class="grid-row-empty"><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>
            </tbody>
        </table>

        <!-- ─── 6. SUMMARY OF COLLECTIONS & LIST OF CHECKS ─────────────── -->
        <table class="split-table">
            <tbody>
                <tr>
                    <!-- Left: SUMMARY OF COLLECTIONS -->
                    <td class="split-left-cell">
                        <div class="font-bold uppercase" style="margin-bottom: 4px; font-size: 8.5pt;">
                            SUMMARY OF COLLECTIONS
                        </div>
                        
                        <table class="sum-table">
                            <tr>
                                <td>Beginning Balance</td>
                                <td class="text-right font-mono font-bold">
                                    <span class="sum-line">
                                        {{ number_format($report['summary_collections']['beginning_balance'] ?? 0, 2) }}
                                    </span>
                                </td>
                            </tr>
                            <tr>
                                <td colspan="2" class="font-bold" style="padding-top: 3px;">Add : Collections</td>
                            </tr>
                            <tr>
                                <td style="padding-left: 20px;">Cash</td>
                                <td class="text-right font-mono font-bold">
                                    <span class="sum-line" style="border-bottom: none;">
                                        {{ number_format($report['summary_collections']['cash'] ?? ($report['summary']['total_amount'] ?? 0), 2) }}
                                    </span>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding-left: 20px;">Checks</td>
                                <td class="text-right font-mono font-bold">
                                    <span class="sum-line" style="border-bottom: none;">
                                        {{ isset($report['summary_collections']['checks']) && $report['summary_collections']['checks'] > 0 ? number_format($report['summary_collections']['checks'], 2) : '-' }}
                                    </span>
                                </td>
                            </tr>
                            <tr style="border-top: 1px solid #000;">
                                <td class="font-bold" style="padding-top: 3px;">Total</td>
                                <td class="text-right font-mono font-bold" style="padding-top: 3px;">
                                    <span class="sum-line">
                                        {{ number_format($report['summary_collections']['total'] ?? ($report['summary']['total_amount'] ?? 0), 2) }}
                                    </span>
                                </td>
                            </tr>
                            <tr>
                                <td colspan="2" style="font-size: 7.5pt; padding-top: 3px;">Less : Remittance / Deposit to Cashier</td>
                            </tr>
                            <tr>
                                <td style="padding-left: 24px; font-size: 7.5pt;">Treasurer / Depository Bank</td>
                                <td class="text-right font-mono font-bold">
                                    <span class="sum-line">
                                        {{ number_format($report['summary_collections']['remittance'] ?? ($report['summary']['total_amount'] ?? 0), 2) }}
                                    </span>
                                </td>
                            </tr>
                            <tr>
                                <td class="font-bold" style="padding-top: 3px;">Balance</td>
                                <td class="text-right font-mono font-bold" style="padding-top: 3px;">
                                    <span class="sum-line-double">
                                        {{ number_format($report['summary_collections']['balance'] ?? 0, 2) }}
                                    </span>
                                </td>
                            </tr>
                        </table>
                    </td>

                    <!-- Right: LIST OF CHECKS -->
                    <td class="split-right-cell">
                        <div class="font-bold" style="padding: 3px 6px; border-bottom: 1px solid #000; font-size: 8pt;">
                            List of Checks :
                        </div>
                        <table class="checks-table">
                            <thead>
                                <tr class="font-bold text-center">
                                    <th style="width: 35%; text-align: left;">Check Nos.</th>
                                    <th style="width: 40%; text-align: left;">Payee</th>
                                    <th style="width: 25%; text-align: right;">Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                @if(!empty($report['checks_list']))
                                    @foreach($report['checks_list'] as $chk)
                                        <tr>
                                            <td style="text-align: left;">{{ $chk['check_no'] }}</td>
                                            <td style="text-align: left;">{{ $chk['payee'] }}</td>
                                            <td style="text-align: right;" class="font-mono">{{ number_format($chk['amount'], 2) }}</td>
                                        </tr>
                                    @endforeach
                                @else
                                    <tr class="grid-row-empty"><td></td><td></td><td></td></tr>
                                    <tr class="grid-row-empty"><td></td><td></td><td></td></tr>
                                    <tr class="grid-row-empty"><td></td><td></td><td></td></tr>
                                    <tr class="grid-row-empty"><td></td><td></td><td></td></tr>
                                @endif
                                <tr class="font-bold" style="border-top: 1px solid #000;">
                                    <td colspan="2" class="text-center">TOTAL</td>
                                    <td class="text-right font-mono">
                                        {{ !empty($report['checks_list']) ? number_format(array_sum(array_column($report['checks_list'], 'amount')), 2) : '' }}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </td>
                </tr>
            </tbody>
        </table>

        <!-- ─── 7. CERTIFICATION & VERIFICATION SIGNATORIES ─────────────── -->
        <table class="sig-table">
            <tbody>
                <tr>
                    <!-- Left: CERTIFICATION -->
                    <td>
                        <div class="font-bold uppercase" style="margin-bottom: 3px;">CERTIFICATION</div>
                        <p style="margin: 0; font-size: 7.5pt; line-height: 1.25;">
                            I hereby certify that the foregoing collections and deposits and accountability for accountable forms is true and correct.
                        </p>

                        <table class="sig-subtable">
                            <tr>
                                <td style="width: 68%; padding-right: 6px;">
                                    <div class="font-bold uppercase" style="font-size: 8.5pt;">
                                        {{ $report['accountable_officer']['name'] ?? 'ENIEGO P. CAGAMPANG JR.' }}
                                    </div>
                                    <div style="font-size: 7.5pt; font-weight: bold; margin-top: 0.5px;">
                                        {{ $report['accountable_officer']['position'] ?? 'RCC - III' }}
                                    </div>
                                    <div class="sig-line">
                                        Name & Signature of Accountable Officer
                                    </div>
                                </td>
                                <td style="width: 32%;">
                                    <div class="line-value" style="font-size: 8pt; min-width: 75px; border-bottom: 1px solid #000;">
                                        {{ $report['date_formatted'] ?? date('d-M-y') }}
                                    </div>
                                    <div class="sig-line">
                                        Date
                                    </div>
                                </td>
                            </tr>
                        </table>
                    </td>

                    <!-- Right: VERIFICATION AND ACKNOWLEDGEMENT -->
                    <td>
                        <div class="font-bold uppercase" style="margin-bottom: 3px;">VERIFICATION AND ACKNOWLEDGEMENT</div>
                        <p style="margin: 0; font-size: 7.5pt; line-height: 1.25;">
                            I hereby certify that the foregoing report of collections has been verified and acknowledge receipt of
                            <span class="font-bold uppercase underline">
                                {{ $report['amount_in_words'] ?? 'ZERO PESOS ONLY.' }}
                            </span>
                        </p>
                        <div class="font-bold" style="margin-top: 4px; font-size: 8.5pt;">
                            PHP &nbsp;&nbsp; {{ number_format($report['summary']['total_amount'] ?? 0, 2) }}
                        </div>

                        <table class="sig-subtable">
                            <tr>
                                <td style="width: 68%; padding-right: 6px;">
                                    <div class="font-bold uppercase" style="font-size: 8.5pt;">
                                        {{ $report['liquidating_officer']['name'] ?? 'YOLANDO S. MENIANO' }}
                                    </div>
                                    <div style="font-size: 7.5pt; font-weight: bold; margin-top: 0.5px;">
                                        {{ $report['liquidating_officer']['position'] ?? 'Liquidating Officer' }}
                                    </div>
                                    <div class="sig-line">
                                        Name & Signature of Accountable Officer
                                    </div>
                                </td>
                                <td style="width: 32%;">
                                    <div class="line-value" style="font-size: 8pt; min-width: 75px; border-bottom: 1px solid #000;">
                                        {{ $report['date_formatted'] ?? date('d-M-y') }}
                                    </div>
                                    <div class="sig-line">
                                        Date
                                    </div>
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>

    <script{{ ($nonce = \Illuminate\Support\Facades\Vite::cspNonce()) ? ' nonce="'.$nonce.'"' : '' }}>
        document.getElementById('btn-print-rcd')?.addEventListener('click', function () {
            window.print();
        });
        document.getElementById('btn-close-rcd')?.addEventListener('click', function () {
            window.close();
        });
        @if(request()->has('auto_print') || request()->boolean('print'))
        window.addEventListener('DOMContentLoaded', function () {
            setTimeout(function () {
                window.print();
            }, 350);
        });
        @endif
    </script>
</body>
</html>
