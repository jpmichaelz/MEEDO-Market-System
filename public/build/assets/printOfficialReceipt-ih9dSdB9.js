function g(f){const l="__official_receipt_isolated_print_frame__",c=document.getElementById(l);c&&c.remove();const t=document.createElement("iframe");t.id=l,t.style.position="fixed",t.style.right="0",t.style.bottom="0",t.style.width="0",t.style.height="0",t.style.border="0",t.style.visibility="hidden",t.style.zIndex="-9999",document.body.appendChild(t);const e=t.contentWindow?.document;if(!e){window.print();return}const r=f.cloneNode(!0);r.querySelectorAll("style").forEach(i=>i.remove()),r.querySelectorAll("img").forEach(i=>{const o=i.getAttribute("src");o&&!o.startsWith("data:")&&!o.startsWith("http://")&&!o.startsWith("https://")&&(i.src=`${window.location.origin}${o.startsWith("/")?"":"/"}${o}`),i.style.display="block"});const h=Array.from(document.querySelectorAll('link[rel="stylesheet"], style')).filter(i=>!i.textContent?.includes("#official-receipt-print-area")).map(i=>i.outerHTML).join(`
`);e.open(),e.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="utf-8" />
            <base href="${window.location.origin}/" />
            <title>Official Receipt - Accountable Form No. 51</title>
            ${h}
            <style>
                @page {
                    size: auto;
                    margin: 8mm 10mm;
                }

                * {
                    box-sizing: border-box !important;
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                    color-adjust: exact !important;
                }

                html, body, body * {
                    visibility: visible !important;
                }

                html, body {
                    margin: 0 !important;
                    padding: 0 !important;
                    background: #ffffff !important;
                    color: #000000 !important;
                    font-family: "Times New Roman", Times, Georgia, serif !important;
                    font-size: 8.5pt !important;
                    line-height: 1.15 !important;
                    display: flex !important;
                    justify-content: center !important;
                    align-items: flex-start !important;
                    width: 100% !important;
                    -webkit-font-smoothing: antialiased;
                }

                .print-container {
                    width: 420px !important;
                    max-width: 420px !important;
                    min-width: 420px !important;
                    height: auto !important;
                    margin: 6px auto !important;
                    padding: 0 !important;
                    background: #ffffff !important;
                }

                /* Outer Voucher Container */
                .print-voucher-outer {
                    border: 2px solid #000000 !important;
                    border-radius: 4px !important;
                    background: #ffffff !important;
                    padding: 10px 12px !important;
                    box-sizing: border-box !important;
                    width: 100% !important;
                }

                .voucher-header {
                    text-align: center !important;
                    padding-bottom: 8px !important;
                    margin-bottom: 10px !important;
                    border-bottom: 1.5px solid #000000 !important;
                }

                .voucher-lgu-text {
                    font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
                    font-size: 5.5pt !important;
                    font-weight: 700 !important;
                    letter-spacing: 1.5px !important;
                    text-transform: uppercase !important;
                    color: #475569 !important;
                    display: block !important;
                    margin-bottom: 2px !important;
                }

                .voucher-title {
                    font-family: "Times New Roman", Times, Georgia, serif !important;
                    font-size: 11pt !important;
                    font-weight: 900 !important;
                    letter-spacing: 1px !important;
                    text-transform: uppercase !important;
                    color: #000000 !important;
                    line-height: 1.15 !important;
                }

                .voucher-subtitle {
                    font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
                    font-size: 6.5pt !important;
                    font-weight: 700 !important;
                    color: #1e293b !important;
                    letter-spacing: 0.5px !important;
                    margin-top: 2px !important;
                }

                .voucher-badge {
                    display: inline-block !important;
                    font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
                    font-size: 6.5pt !important;
                    font-weight: 800 !important;
                    letter-spacing: 1px !important;
                    text-transform: uppercase !important;
                    color: #000000 !important;
                    background-color: #f1f5f9 !important;
                    border: 1px solid #94a3b8 !important;
                    padding: 1.5px 8px !important;
                    border-radius: 3px !important;
                    margin-top: 4px !important;
                }

                /* Inside: Scissors Cut Guide Perforated Frame */
                .cut-guide-container {
                    border: 1.5px dashed #475569 !important;
                    padding: 8px 8px !important;
                    background: #ffffff !important;
                    box-sizing: border-box !important;
                    width: 100% !important;
                    margin-bottom: 8px !important;
                }

                .cut-guide-header,
                .cut-guide-footer {
                    display: flex !important;
                    align-items: center !important;
                    justify-content: space-between !important;
                    font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
                    font-size: 6pt !important;
                    font-weight: 700 !important;
                    color: #475569 !important;
                    line-height: 1 !important;
                    user-select: none !important;
                }

                .cut-guide-header {
                    margin-bottom: 6px !important;
                    padding-bottom: 2px !important;
                }

                .cut-guide-footer {
                    margin-top: 6px !important;
                    padding-top: 2px !important;
                }

                .cut-guide-line {
                    flex: 1 !important;
                    margin: 0 8px !important;
                    border-bottom: 1px dashed #94a3b8 !important;
                    height: 1px !important;
                }

                .cut-scissors {
                    font-size: 9.5pt !important;
                    line-height: 1 !important;
                    font-weight: bold !important;
                }

                .cut-label {
                    letter-spacing: 0.5px !important;
                    text-transform: uppercase !important;
                }

                /* Outer Voucher Footer */
                .voucher-footer {
                    border-top: 1px solid #cbd5e1 !important;
                    padding-top: 6px !important;
                    font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
                    color: #475569 !important;
                    line-height: 1.25 !important;
                }

                .voucher-notice-title {
                    font-size: 5.5pt !important;
                    font-weight: 800 !important;
                    letter-spacing: 0.5px !important;
                    text-transform: uppercase !important;
                    color: #1e293b !important;
                    margin-bottom: 1px !important;
                }

                .voucher-notice-text {
                    font-size: 5.5pt !important;
                    color: #475569 !important;
                }

                /* THE PHYSICAL OFFICIAL RECEIPT FORM */
                #official-receipt-print-area {
                    position: static !important;
                    transform: none !important;
                    visibility: visible !important;
                    width: 100% !important;
                    max-width: 100% !important;
                    min-width: 100% !important;
                    height: auto !important;
                    margin: 0 auto !important;
                    padding: 0 !important;
                    border: 2px solid #000000 !important;
                    background: #ffffff !important;
                    box-shadow: none !important;
                    page-break-inside: avoid !important;
                    break-inside: avoid !important;
                }

                /* Flatten disconnected pill boxes into one seamless continuous physical form */
                #official-receipt-print-area > div.border,
                #official-receipt-print-area > div.border-black {
                    border-radius: 0 !important;
                    margin-bottom: 0 !important;
                    border: none !important;
                    border-bottom: 1px solid #000000 !important;
                    background: #ffffff !important;
                }

                #official-receipt-print-area > div:last-child {
                    border-bottom: none !important;
                }

                /* Seals and Logo sizing */
                #official-receipt-print-area .w-\\[34px\\] {
                    width: 44px !important;
                    min-width: 44px !important;
                    height: 44px !important;
                    padding: 2px !important;
                }

                #official-receipt-print-area img {
                    max-width: 38px !important;
                    max-height: 38px !important;
                    display: block !important;
                    margin: 0 auto !important;
                    object-fit: contain !important;
                }

                /* Official Header typography */
                #official-receipt-print-area .text-\\[9pt\\] {
                    font-size: 11pt !important;
                    font-weight: 900 !important;
                    letter-spacing: 0.5px !important;
                }

                /* Serial Number physical stamped look */
                .text-red-700 {
                    color: #b91c1c !important;
                    font-family: "Courier New", Courier, monospace !important;
                    font-weight: 900 !important;
                    font-size: 11.5pt !important;
                    letter-spacing: 0.5px !important;
                }

                /* "ORIGINAL" stamp */
                .tracking-\\[1px\\] {
                    letter-spacing: 2px !important;
                    font-weight: 900 !important;
                    font-size: 10.5pt !important;
                }

                /* Ledger table styling */
                #official-receipt-print-area table {
                    width: 100% !important;
                    border-collapse: collapse !important;
                }

                #official-receipt-print-area th {
                    background-color: #f8fafc !important;
                    font-weight: 800 !important;
                    font-size: 6.5pt !important;
                    padding: 3px 4px !important;
                    border-bottom: 1px solid #000000 !important;
                    letter-spacing: 0.5px !important;
                    text-transform: uppercase !important;
                }

                #official-receipt-print-area td {
                    padding: 2px 4px !important;
                    font-size: 7.5pt !important;
                }

                #official-receipt-print-area td.truncate {
                    white-space: normal !important;
                    text-overflow: clip !important;
                    word-break: break-word !important;
                }

                /* Accounting Double-line underline on Total row */
                #official-receipt-print-area tr.font-bold td {
                    font-size: 8pt !important;
                    font-weight: bold !important;
                }

                #official-receipt-print-area tr.font-bold td:last-child {
                    border-bottom: 3px double #000000 !important;
                }

                /* Signature block */
                #official-receipt-print-area .w-\\[140px\\] {
                    width: 160px !important;
                }

                /* Fallback utility classes for Accountable Form No. 51 */
                .border-black { border-color: #000000 !important; }
                .border { border: 1px solid #000000 !important; }
                .border-b { border-bottom: 1px solid #000000 !important; }
                .border-t { border-top: 1px solid #000000 !important; }
                .border-r { border-right: 1px solid #000000 !important; }
                .border-l { border-left: 1px solid #000000 !important; }
                .border-\\[\\#ddd\\] { border-color: #dddddd !important; }
                .overflow-hidden { overflow: hidden !important; }

                .bg-white { background-color: #ffffff !important; }
                .text-black { color: #000000 !important; }
                .text-\\[\\#111\\] { color: #111111 !important; }
                .text-\\[\\#222\\] { color: #222222 !important; }

                .w-full { width: 100% !important; }
                .table-fixed { table-layout: fixed !important; }
                .text-center { text-align: center !important; }
                .text-left { text-align: left !important; }
                .text-right { text-align: right !important; }
                .font-bold { font-weight: bold !important; }
                .font-black { font-weight: 900 !important; }
                .font-semibold { font-weight: 600 !important; }
                .font-extrabold { font-weight: 800 !important; }
                .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important; }
                .font-serif { font-family: "Times New Roman", Times, Georgia, serif !important; }
                .italic { font-style: italic !important; }
                .uppercase { text-transform: uppercase !important; }

                .align-middle { vertical-align: middle !important; }
                .align-top { vertical-align: top !important; }

                .flex { display: flex !important; }
                .items-center { align-items: center !important; }
                .items-start { align-items: flex-start !important; }
                .justify-between { justify-content: space-between !important; }
                .justify-end { justify-content: flex-end !important; }

                .block { display: block !important; }
                .inline-block { display: inline-block !important; }

                /* Specific text size definitions */
                .text-\\[11pt\\] { font-size: 11pt !important; }
                .text-\\[9\\.5pt\\] { font-size: 9.5pt !important; }
                .text-\\[8\\.5pt\\] { font-size: 8.5pt !important; }
                .text-\\[8pt\\] { font-size: 8pt !important; }
                .text-\\[7\\.5pt\\] { font-size: 7.5pt !important; }
                .text-\\[7pt\\] { font-size: 7pt !important; }
                .text-\\[6\\.5pt\\] { font-size: 6.5pt !important; }
                .text-\\[6pt\\] { font-size: 6pt !important; }
                .text-\\[5\\.5pt\\] { font-size: 5.5pt !important; }
                .text-\\[5pt\\] { font-size: 5pt !important; }

                /* Column widths */
                .w-\\[44\\%\\] { width: 44% !important; }
                .w-\\[56\\%\\] { width: 56% !important; }
                .w-\\[78\\%\\] { width: 78% !important; }
                .w-\\[22\\%\\] { width: 22% !important; }
                .w-\\[27\\%\\] { width: 27% !important; }
                .w-\\[29\\%\\] { width: 29% !important; }
                .w-\\[32\\%\\] { width: 32% !important; }
                .w-\\[68\\%\\] { width: 68% !important; }
                .w-\\[38\\%\\] { width: 38% !important; }
                .w-\\[30\\%\\] { width: 30% !important; }
                .w-\\[8px\\] { width: 8px !important; }
                .h-\\[8px\\] { height: 8px !important; }
                .w-\\[9px\\] { width: 9px !important; }
                .h-\\[9px\\] { height: 9px !important; }
                .h-\\[13px\\] { height: 13px !important; }
                .h-\\[14px\\] { height: 14px !important; }
                .h-\\[17px\\] { height: 17px !important; }
                .h-\\[18px\\] { height: 18px !important; }
                .h-\\[19px\\] { height: 19px !important; }
                .min-h-\\[22px\\] { min-height: 22px !important; }
                .min-h-\\[24px\\] { min-height: 24px !important; }
                .min-h-\\[26px\\] { min-height: 26px !important; }
                .min-h-\\[28px\\] { min-height: 28px !important; }
                .tracking-\\[0\\.5px\\] { letter-spacing: 0.5px !important; }
            </style>
        </head>
        <body>
            <div class="print-container">
                <div class="print-voucher-outer">
                    <!-- Outer Header Banner -->
                    <div class="voucher-header">
                        <span class="voucher-lgu-text">Republic of the Philippines · Province of Misamis Oriental</span>
                        <div class="voucher-title">Municipality of Balingasag</div>
                        <div class="voucher-subtitle">MUNICIPAL ECONOMIC ENTERPRISE DEVELOPMENT OFFICE (MEEDO)</div>
                        <div class="voucher-badge">OFFICIAL PAYMENT SLIP · TAXPAYER RECORD</div>
                    </div>

                    <!-- Inside: Dashed Scissor Cut Guide Wrapping the Official Receipt -->
                    <div class="cut-guide-container">
                        <div class="cut-guide-header">
                            <span class="cut-scissors">✂</span>
                            <span class="cut-guide-line"></span>
                            <span class="cut-label">CUT ALONG DASHED LINE / GUPITIN DITO</span>
                            <span class="cut-guide-line"></span>
                            <span class="cut-scissors">✂</span>
                        </div>

                        ${r.outerHTML}

                        <div class="cut-guide-footer">
                            <span class="cut-scissors">✂</span>
                            <span class="cut-guide-line"></span>
                            <span class="cut-label">ACCOUNTABLE FORM NO. 51 · OFFICIAL STUB</span>
                            <span class="cut-guide-line"></span>
                            <span class="cut-scissors">✂</span>
                        </div>
                    </div>

                    <!-- Outer Footer Notice -->
                    <div class="voucher-footer">
                        <div class="voucher-notice-title">Notice to Taxpayer / Vendor:</div>
                        <div class="voucher-notice-text">
                            This payment slip and Official Receipt (AF No. 51) serve as valid government record of transaction. Cut along dashed guide to preserve your receipt stub for stall inspection, clearance, and audit renewals.
                        </div>
                    </div>
                </div>
            </div>
        </body>
        </html>
    `),e.close();const a=()=>{setTimeout(()=>{try{t.contentWindow?.focus(),t.contentWindow?.print()}catch{window.print()}},150)},n=t.contentWindow?.document.images;if(!n||n.length===0)a();else{let i=0,o=!1;const d=n.length,p=()=>{i++,i>=d&&!o&&(o=!0,a())};for(let m=0;m<d;m++){const s=n[m];s.complete?p():(s.onload=p,s.onerror=p)}setTimeout(()=>{o||(o=!0,a())},1e3)}}export{g as p};
