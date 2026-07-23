<!DOCTYPE html>
<html lang="en">
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <title>APPLICATION TO LEASE MARKET STALL</title>
    <style>
        @page {
            margin: 2cm;
        }
        body {
            font-family: 'Times New Roman', serif;
            font-size: 12pt;
            line-height: 1.6;
            color: #000;
            margin: 0;
            padding: 0;
        }
        .header {
            text-align: center;
            font-weight: bold;
            margin-bottom: 30px;
            text-transform: uppercase;
            font-size: 14pt;
        }
        .date-section {
            text-align: right;
            margin-bottom: 30px;
        }
        .recipient-section {
            margin-bottom: 20px;
            text-align: left;
        }
        .salutation {
            margin-bottom: 20px;
        }
        .subject-line {
            margin-bottom: 20px;
            text-decoration: underline;
            font-weight: bold;
        }
        .body-section {
            margin-bottom: 30px;
            text-align: justify;
        }
        .signature-block {
            margin-top: 60px;
            text-align: right;
        }
        .signature-line {
            border-top: 1px solid #000;
            width: 300px;
            margin: 0 0 5px auto;
        }
    </style>
</head>
<body>

    <div class="header">
        APPLICATION TO LEASE MARKET STALL
    </div>

    <div class="date-section">
        {{ $date ?? \Carbon\Carbon::now()->format('F d, Y') }}
    </div>

    <div class="recipient-section">
        {{ $recipient ?? '_________________' }}<br>
        {{ $address ?? '_________________' }}<br><br>

        The Municipal Economic Enterprise Officer<br>
        Municipality of Balingasag<br>
        Province of Misamis Oriental
    </div>

    <div class="salutation">
        Sir/Madam:
    </div>

    <div class="subject-line">
        {{ $subject ?? 'Re: Application to Lease Market Stall' }}
    </div>

    <div class="body-section">
        {{ $body ?? '' }}
    </div>

    <div class="signature-block">
        Very respectfully,<br><br>
        <div class="signature-line"></div>
        {{ $recipient ?? '_________________' }}<br>
        Applicant
    </div>

</body>
</html>
