$docPath = "C:\laragon\www\MEEDO-Market-System\docs\SOP_Defense_Script.docx"
if (Test-Path $docPath) { Remove-Item $docPath -Force }

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$tempDir = Join-Path $env:TEMP ("docx_" + [Guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path (Join-Path $tempDir "_rels") -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $tempDir "word") -Force | Out-Null

$contentTypes = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>
'@
[System.IO.File]::WriteAllText((Join-Path $tempDir "[Content_Types].xml"), $contentTypes, [System.Text.Encoding]::UTF8)

$rels = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>
'@
[System.IO.File]::WriteAllText((Join-Path $tempDir "_rels\.rels"), $rels, [System.Text.Encoding]::UTF8)

$docXml = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:pPr>
        <w:jc w:val="center"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:b/>
          <w:sz w:val="44"/>
          <w:color w:val="1E3A8A"/>
        </w:rPr>
        <w:t>SOP Walkthrough &amp; System Demo Defense Script</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="center"/></w:pPr>
      <w:r>
        <w:rPr><w:i/><w:sz w:val="22"/><w:color w:val="4B5563"/></w:rPr>
        <w:t>Capstone Project: Design and Development of Vendor and Stall Monitoring for MEEDO of Balingasag with Mapping and Analytics</w:t>
      </w:r>
    </w:p>
    <w:p/>

    <!-- Pre-Demo Checklist -->
    <w:p>
      <w:r>
        <w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="1E3A8A"/></w:rPr>
        <w:t>Pre-Demo Checklist (Open in Browser Tabs)</w:t>
      </w:r>
    </w:p>
    <w:p><w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>• Tab 1: Admin / Supervisor Dashboard (/supervisor/vendors or /admin/vendors)</w:t></w:r></w:p>
    <w:p><w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>• Tab 2: Cashier Payments Ledger (/cashier/payments with QR Scanner)</w:t></w:r></w:p>
    <w:p><w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>• Tab 3: Vendor Portal — Rental Applications &amp; My Documents (/vendor/rental-application)</w:t></w:r></w:p>
    <w:p><w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>• Tab 4: Interactive Stall Map (/stall-map)</w:t></w:r></w:p>
    <w:p><w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>• Tab 5: Reports &amp; Analytics Dashboard (/admin/reports)</w:t></w:r></w:p>
    <w:p/>

    <!-- Opening -->
    <w:p>
      <w:r>
        <w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="1E3A8A"/></w:rPr>
        <w:t>Opening Line</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:r>
        <w:rPr><w:i/><w:sz w:val="24"/><w:color w:val="111827"/></w:rPr>
        <w:t>"Members of the panel, I will now walk you through our live system to show exactly how our features resolve each Statement of the Problem."</w:t>
      </w:r>
    </w:p>
    <w:p/>

    <!-- SOP 1 -->
    <w:p>
      <w:r>
        <w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="1E3A8A"/></w:rPr>
        <w:t>SOP 1 — Manual Records Management</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:r><w:rPr><w:b/><w:sz w:val="24"/><w:color w:val="1F2937"/></w:rPr><w:t>Read from Slide: </w:t></w:r>
      <w:r><w:rPr><w:i/><w:sz w:val="24"/><w:color w:val="374151"/></w:rPr><w:t>"First, SOP 1: Manual and spreadsheet-based management of vendor registration, rental applications, payments, and stall occupancy."</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:rPr><w:b/><w:sz w:val="24"/><w:color w:val="2563EB"/></w:rPr><w:t>Action: </w:t></w:r>
      <w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>Switch to Tab 1 (Vendor Management), then Tab 2 (Payments).</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:rPr><w:b/><w:sz w:val="24"/><w:color w:val="1F2937"/></w:rPr><w:t>Spoken Script:</w:t></w:r>
    </w:p>
    <w:p>
      <w:r>
        <w:rPr><w:sz w:val="24"/><w:color w:val="1F2937"/></w:rPr>
        <w:t>"Before our system, MEEDO staff recorded everything by hand in paper logbooks or scattered Excel files. If a vendor paid their rent, our single cashier had to compute balances manually with a calculator. Paper records get lost, damaged, or duplicated.</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:r>
        <w:rPr><w:sz w:val="24"/><w:color w:val="1F2937"/></w:rPr>
        <w:t>To resolve this, we built a centralized digital database. As you can see on screen, every vendor has a complete digital profile linked to their assigned stall. When our cashier scans a vendor QR pass or enters payment, the system automatically computes balances and generates official receipts. There is zero need for paper logbooks or spreadsheets anymore."</w:t>
      </w:r>
    </w:p>
    <w:p/>

    <!-- SOP 2 -->
    <w:p>
      <w:r>
        <w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="1E3A8A"/></w:rPr>
        <w:t>SOP 2 — No Centralized Application System</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:r><w:rPr><w:b/><w:sz w:val="24"/><w:color w:val="1F2937"/></w:rPr><w:t>Read from Slide: </w:t></w:r>
      <w:r><w:rPr><w:i/><w:sz w:val="24"/><w:color w:val="374151"/></w:rPr><w:t>"Next, SOP 2: Lack of a centralized system for vendor applications and documentary requirements."</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:rPr><w:b/><w:sz w:val="24"/><w:color w:val="2563EB"/></w:rPr><w:t>Action: </w:t></w:r>
      <w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>Switch to Tab 3 (Vendor Portal → Rental Applications &amp; My Documents), then show Supervisor Application Review &amp; Raffle feature.</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:rPr><w:b/><w:sz w:val="24"/><w:color w:val="1F2937"/></w:rPr><w:t>Spoken Script:</w:t></w:r>
    </w:p>
    <w:p>
      <w:r>
        <w:rPr><w:sz w:val="24"/><w:color w:val="1F2937"/></w:rPr>
        <w:t>"Before, if someone wanted to rent a stall in Balingasag, they had to physically visit the MEEDO office, fill out paper forms, and submit physical photocopies of IDs and permits in folders. Staff struggled to track complete documents and fairly handle contested stalls.</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:r>
        <w:rPr><w:sz w:val="24"/><w:color w:val="1F2937"/></w:rPr>
        <w:t>Our solution gives vendors an online portal. A vendor logs in from their phone, chooses an available stall, and uploads digital requirements. On the supervisor side, documents are previewed directly on screen. Furthermore, when multiple vendors apply for the exact same stall, our system detects the conflict and supports an automated, transparent Raffle Draw to ensure fair stall allocation according to market policy. Everything is centralized, fair, and documented in one secure place."</w:t>
      </w:r>
    </w:p>
    <w:p/>

    <!-- SOP 3 -->
    <w:p>
      <w:r>
        <w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="1E3A8A"/></w:rPr>
        <w:t>SOP 3 — No Stall Mapping</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:r><w:rPr><w:b/><w:sz w:val="24"/><w:color w:val="1F2937"/></w:rPr><w:t>Read from Slide: </w:t></w:r>
      <w:r><w:rPr><w:i/><w:sz w:val="24"/><w:color w:val="374151"/></w:rPr><w:t>"Next, SOP 3: Absence of a stall mapping system for monitoring stall locations, occupancy, and payment status."</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:rPr><w:b/><w:sz w:val="24"/><w:color w:val="2563EB"/></w:rPr><w:t>Action: </w:t></w:r>
      <w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>Switch to Tab 4 (Interactive Stall Map).</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:rPr><w:b/><w:sz w:val="24"/><w:color w:val="1F2937"/></w:rPr><w:t>Spoken Script:</w:t></w:r>
    </w:p>
    <w:p>
      <w:r>
        <w:rPr><w:sz w:val="24"/><w:color w:val="1F2937"/></w:rPr>
        <w:t>"Before, MEEDO had no visual map of the market. If our single supervisor wanted to know which stalls were empty, occupied, or delayed in payment, they had to walk around the entire market floor or flip through binders.</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:r>
        <w:rPr><w:sz w:val="24"/><w:color w:val="1F2937"/></w:rPr>
        <w:t>We resolved this by creating an interactive 2D map of Balingasag Public Market. It is color-coded in real time: Green means available, Blue means occupied, and Red means overdue payment. When I click on any stall, the system immediately shows who rents it, their contract details, and their payment status. Management knows the exact status of the market at a glance."</w:t>
      </w:r>
    </w:p>
    <w:p/>

    <!-- SOP 4 -->
    <w:p>
      <w:r>
        <w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="1E3A8A"/></w:rPr>
        <w:t>SOP 4 — Difficult Reporting and Monitoring</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:r><w:rPr><w:b/><w:sz w:val="24"/><w:color w:val="1F2937"/></w:rPr><w:t>Read from Slide: </w:t></w:r>
      <w:r><w:rPr><w:i/><w:sz w:val="24"/><w:color w:val="374151"/></w:rPr><w:t>"Lastly, SOP 4: Difficulty monitoring records, generating timely reports, and supporting decision-making."</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:rPr><w:b/><w:sz w:val="24"/><w:color w:val="2563EB"/></w:rPr><w:t>Action: </w:t></w:r>
      <w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>Switch to Tab 5 (Reports &amp; Analytics Dashboard), click Export PDF/Excel.</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:rPr><w:b/><w:sz w:val="24"/><w:color w:val="1F2937"/></w:rPr><w:t>Spoken Script:</w:t></w:r>
    </w:p>
    <w:p>
      <w:r>
        <w:rPr><w:sz w:val="24"/><w:color w:val="1F2937"/></w:rPr>
        <w:t>"Before, creating monthly collection reports for the Municipal Treasurer took days because staff had to manually gather paper receipts and add them up one by one. Errors were common, and delayed reports delayed decision-making.</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:r>
        <w:rPr><w:sz w:val="24"/><w:color w:val="1F2937"/></w:rPr>
        <w:t>Our system resolves this with automated analytics. The dashboard calculates total daily collections, occupancy rates, and delinquent accounts in real-time. With just one click here on the Export button, MEEDO Head can generate a clean, print-ready PDF or Excel report in seconds. This gives management accurate data for quick, confident decisions."</w:t>
      </w:r>
    </w:p>
    <w:p/>

    <!-- Closing Line -->
    <w:p>
      <w:r>
        <w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="1E3A8A"/></w:rPr>
        <w:t>Closing Line</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:r>
        <w:rPr><w:i/><w:sz w:val="24"/><w:color w:val="111827"/></w:rPr>
        <w:t>"With these four integrated modules, we have fully resolved every problem identified in our study. Thank you, and we are now ready for your questions."</w:t>
      </w:r>
    </w:p>
    <w:p/>

    <!-- Panel Q&A Cheatsheet -->
    <w:p>
      <w:r>
        <w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="1E3A8A"/></w:rPr>
        <w:t>Panel Q&amp;A Trap Cheatsheet</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>Q1: What happens if multiple vendors apply for the exact same vacant stall?</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>Answer: The system allows multiple applications during the open window, detects a Contested Stall conflict, and flags the stall as under_review. The Market Supervisor schedules a digital Raffle Draw (RaffleDrawModal). The winner is automatically awarded the tenancy contract, while other applicants are notified and marked rejected. This ensures transparency and eliminates favoritism.</w:t></w:r>
    </w:p>
    <w:p/>
    <w:p>
      <w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>Q2: What is the difference between SOP 1 and SOP 2?</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>Answer: SOP 1 handles active day-to-day operations (existing vendor masterlist, occupancy tracking, and daily payments by the 1 cashier). SOP 2 handles the intake lifecycle (new applicant registration, digital permit uploads, and documentary verification by the 1 supervisor).</w:t></w:r>
    </w:p>
    <w:p/>
    <w:p>
      <w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>Q3: Why does Section 4.6.1 only cite Figures as empirical evidence?</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>Answer: The figures in Section 4.6.1 illustrate the successful functional verification of each module during deployment. These are backed up by our formal ISO 25010 and UAT evaluation data presented in Chapter 4, where MEEDO staff evaluated the system's accuracy and usability.</w:t></w:r>
    </w:p>
    <w:p/>
    <w:p>
      <w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>Q4: How does 1 cashier serve long queues quickly?</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>Answer: The cashier terminal supports fast vendor lookup by QR code scanning or stall ID, instantly calculating partial payments, advance payments, and generating 58mm/80mm POS thermal receipts in under 3 seconds.</w:t></w:r>
    </w:p>

  </w:body>
</w:document>
'@

[System.IO.File]::WriteAllText((Join-Path $tempDir "word\document.xml"), $docXml, [System.Text.Encoding]::UTF8)

[System.IO.Compression.ZipFile]::CreateFromDirectory($tempDir, $docPath)
Remove-Item -Recurse -Force $tempDir

if (Test-Path $docPath) {
    Write-Host "SUCCESS: Updated $docPath ($((Get-Item $docPath).Length) bytes)"
} else {
    Write-Error "FAILED to update docx"
}
