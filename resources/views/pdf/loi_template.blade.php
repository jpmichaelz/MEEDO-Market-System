<!DOCTYPE html>
<html lang="en">
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <title>LETTER OF INTENT - MARKET STALL LEASE</title>
    <style>
        @page {
            margin: 1.8cm 2cm;
        }
        body {
            font-family: 'Times New Roman', serif;
            font-size: 11pt;
            line-height: 1.5;
            color: #000;
            margin: 0;
            padding: 0;
        }
        .header-lgu {
            text-align: center;
            margin-bottom: 25px;
            text-transform: uppercase;
        }
        .header-lgu p {
            margin: 2px 0;
        }
        .header-title {
            font-size: 13pt;
            font-weight: bold;
            text-decoration: underline;
            margin-top: 12px;
        }
        .date-section {
            text-align: right;
            margin-bottom: 20px;
        }
        .addressee-section {
            margin-bottom: 20px;
            line-height: 1.4;
        }
        .salutation {
            margin-bottom: 15px;
            font-weight: bold;
        }
        .subject-block {
            margin-bottom: 20px;
            font-weight: bold;
            text-transform: uppercase;
        }
        .body-section {
            margin-bottom: 30px;
            text-align: justify;
        }
        .signature-table {
            width: 100%;
            margin-top: 40px;
        }
        .signature-cell {
            vertical-align: top;
        }
        .signature-line {
            border-top: 1px solid #000;
            width: 220px;
            margin-top: 45px;
            margin-bottom: 3px;
        }
    </style>
</head>
<body>

    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <tr>
            <td style="width: 15%; text-align: left; vertical-align: middle;">
                <img src="{{ public_path('Images/LGUlogo.png') }}" style="height: 65px; width: auto;" alt="LGU Logo">
            </td>
            <td style="width: 70%; text-align: center; vertical-align: middle;">
                <p style="font-size: 9pt; letter-spacing: 1px; margin: 0;">Republic of the Philippines</p>
                <p style="font-size: 10pt; font-weight: bold; margin: 2px 0;">PROVINCE OF MISAMIS ORIENTAL</p>
                <p style="font-size: 11pt; font-weight: bold; margin: 2px 0;">MUNICIPALITY OF BALINGASAG</p>
                <div style="font-size: 13pt; font-weight: bold; text-decoration: underline; margin-top: 8px;">LETTER OF INTENT</div>
            </td>
            <td style="width: 15%; text-align: right; vertical-align: middle;">
                <img src="{{ public_path('Images/MEEDOLogo.png') }}" style="height: 65px; width: auto;" alt="MEEDO Logo">
            </td>
        </tr>
    </table>

    <div class="date-section">
        Date: <u>{{ $date ?? \Carbon\Carbon::now()->format('F d, Y') }}</u>
    </div>

    <div class="addressee-section">
        <strong>HON. MUNICIPAL MAYOR</strong><br>
        Office of the Municipal Mayor<br>
        Municipality of Balingasag<br>
        Balingasag, Misamis Oriental<br><br>
        <strong>THRU: MUNICIPAL ECONOMIC ENTERPRISE DEVELOPMENT OFFICER (MEEDO)</strong>
    </div>

    <div class="salutation">
        Honorable Mayor:
    </div>

    <div class="subject-block">
        SUBJECT: APPLICATION TO LEASE MARKET STALL
    </div>

    <div class="body-section">
        {!! nl2br(e($body ?? '')) !!}
    </div>

    <table style="width: 100%; margin-top: 60px; border-collapse: collapse;">
        <tr>
            <!-- Left Column: Vendor / Applicant Signature -->
            <td style="width: 50%; vertical-align: top;">
                <p style="margin: 0; font-size: 10pt;">Very respectfully yours,</p>
                <div class="signature-line" style="margin: 45px 0 5px 0; width: 220px;"></div>
                <strong>{{ $recipient ?? 'APPLICANT NAME' }}</strong><br>
                <span style="font-size: 8.5pt; color: #333;">Applicant Signature over Printed Name</span>
            </td>

            <!-- Right Column: Mayor Signature -->
            <td style="width: 50%; vertical-align: top; text-align: left;">
                <p style="margin: 0; font-size: 10pt;">Approved by:</p>
                <div class="signature-line" style="margin: 45px 0 5px 0; width: 220px;"></div>
                <strong>HON. MUNICIPAL MAYOR</strong><br>
                <span style="font-size: 8.5pt; color: #333;">Municipal Mayor</span>
            </td>
        </tr>
    </table>

</body>
</html>
