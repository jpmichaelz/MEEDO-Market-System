<!DOCTYPE html>
<html lang="en">
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <title>Letter of Intent</title>
    <style>
        /* PDF-safe Styles */
        @page {
            margin: 2.54cm; /* Standard 1-inch margins for printing */
        }
        body {
            font-family: 'serif'; /* Formal font for legal/business docs */
            font-size: 12pt;
            line-height: 1.6;
            color: #000;
            margin: 0;
            padding: 0;
        }
        .date-section {
            text-align: right;
            margin-bottom: 40px;
        }
        .recipient-section {
            margin-bottom: 30px;
        }
        .subject-section {
            text-align: center;
            font-weight: bold;
            text-decoration: underline;
            margin-bottom: 30px;
            text-transform: uppercase;
        }
        .content-section {
            text-align: justify;
            white-space: pre-wrap; /* Keeps the line breaks from your textarea */
        }
        .signature-section {
            margin-top: 60px;
        }
        .sig-line {
            border-top: 1px solid #000;
            width: 250px;
            margin-top: 50px;
            margin-bottom: 5px;
        }
        .footer-note {
            font-size: 10pt;
            color: #666;
            margin-top: 100px;
            text-align: center;
            font-style: italic;
        }
    </style>
</head>
<body>

    <div class="date-section">
        {{ $date }}
    </div>

    <div class="recipient-section">
        <strong>TO:</strong><br>
        {{ $recipient ?? '____________________' }}<br>
        {{ $address ?? '____________________' }}
    </div>

    <div class="subject-section">
        RE: LETTER OF INTENT FOR {{ $subject ?? 'GENERAL PURPOSE' }}
    </div>

    <div class="content-section">
        Dear {{ $recipient ?? 'Sir/Madam' }},

        {{ $body }}

        <p>This letter expresses my formal intent regarding the aforementioned subject. I look forward to the possibility of discussing this further and am available for a meeting at your earliest convenience.</p>
    </div>

    <div class="signature-section">
        Sincerely,<br><br>
        
        <div class="sig-line"></div>
        <strong>(Signature over Printed Name)</strong><br>
        <em>Vendor Representative</em>
    </div>

    <div class="footer-note">
        This document was digitally generated via the Vendor Portal.
    </div>

</body>
</html>