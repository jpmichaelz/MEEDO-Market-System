<!DOCTYPE html>
<html lang="en">
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <title>APPLICATION TO LEASE MARKET STALL</title>
    <style>
        @page {
            margin: 1.5cm;
        }
        body {
            font-family: 'Times New Roman', serif;
            font-size: 12pt;
            line-height: 1.5;
            color: #000;
            margin: 0;
            padding: 0;
        }
        .header {
            text-align: center;
            font-weight: bold;
            margin-bottom: 30px;
            text-transform: uppercase;
        }
        .date-section {
            text-align: right;
            margin-bottom: 40px;
        }
        .recipient-section {
            margin-bottom: 30px;
            text-align: left;
        }
        .salutation {
            margin-bottom: 20px;
        }
        .application-text {
            margin-bottom: 30px;
        }
        .form-section {
            margin-bottom: 20px;
        }
        .form-row {
            margin-bottom: 8px;
            display: flex;
            align-items: center;
        }
        .form-label {
            min-width: 200px;
            font-weight: normal;
        }
        .form-line {
            border-bottom: 1px solid #000;
            min-width: 400px;
            height: 20px;
            margin-left: 10px;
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
        .contact-info {
            margin-top: 10px;
        }
        .status-section {
            margin-top: 40px;
        }
        .status-row {
            margin-bottom: 8px;
            display: flex;
            align-items: center;
        }
        .status-label {
            min-width: 250px;
            font-weight: normal;
        }
        .status-line {
            border-bottom: 1px solid #000;
            min-width: 250px;
            height: 20px;
            margin-left: 10px;
        }
    </style>
</head>
<body>

    <div class="header">
        APPLICATION TO LEASE MARKET STALL
    </div>

    <div class="date-section">
        Date {{ $date ?? \Carbon\Carbon::now()->format('F d, Y') }}
    </div>

    <div class="recipient-section">
        THE MUNICIPAL ECONOMIC ENTERPRISE OFFICER<br>
        Municipality of Balingasag<br>
        Province of Misamis Oriental
    </div>

    <div class="salutation">
        Sir:
    </div>

    <div class="application-text">
        I hereby apply to lease Stall/Space No. {{ $stallNumber ?? '__________' }} at the {{ $section ?? '__________' }} section of the public market.
    </div>

    <div class="form-section">
        <div class="form-row">
            <span class="form-label">Name</span>
            <span class="form-line">{{ $applicantName ?? '____________________________________' }}</span>
        </div>
        <div class="form-row">
            <span class="form-label">Address</span>
            <span class="form-line">{{ $address ?? '____________________________________' }}</span>
        </div>
        <div class="form-row">
            <span class="form-label">Age</span>
            <span class="form-line">{{ $age ?? '____________________________________' }}</span>
        </div>
        <div class="form-row">
            <span class="form-label">Sex</span>
            <span class="form-line">{{ $sex ?? '____________________________________' }}</span>
        </div>
        <div class="form-row">
            <span class="form-label">Residence</span>
            <span class="form-line">{{ $residence ?? '____________________________________' }}</span>
        </div>
        <div class="form-row">
            <span class="form-label">Civil Status</span>
            <span class="form-line">{{ $civilStatus ?? '____________________________________' }}</span>
        </div>
        <div class="form-row">
            <span class="form-label">Occupation</span>
            <span class="form-line">{{ $occupation ?? '____________________________________' }}</span>
        </div>
        <div class="form-row">
            <span class="form-label">Annual Gross Income:</span>
            <span class="form-line">{{ $annualIncome ?? '____________________________________' }}</span>
        </div>
    </div>

    <div class="signature-block">
        Very respectfully,
        <br><br>
        <div class="signature-line"></div>
        Name & Signature of Applicant
        <div class="contact-info">
            Contact # {{ $contactNumber ?? '_____________' }}
        </div>
    </div>

    <div class="status-section">
        <div class="status-row">
            <span class="status-label">Section:</span>
            <span class="status-line">{{ $marketSection ?? '' }}</span>
        </div>
        <div class="status-row">
            <span class="status-label">Market Rental Status:</span>
            <span class="status-line">{{ $rentalStatus ?? '' }}</span>
        </div>
        <div class="status-row">
            <span class="status-label">MTO Business Permit Status:</span>
            <span class="status-line">{{ $permitStatus ?? '' }}</span>
        </div>
    </div>

</body>
</html>