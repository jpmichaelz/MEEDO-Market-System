/**
 * Professional Official Receipt (Accountable Form No. 51) Print Engine
 *
 * Renders the receipt inside an isolated, hidden iframe with exact
 * print styles identical to the modal preview:
 * - Completely hides all parent web application elements, dialog frames, and backdrops
 * - Preserves exact authentic slip dimensions (380px width) centered on paper
 * - Copies parent styles and supplies complete fallback typography & layout rules
 * - Suppresses browser header/footer URLs via @page margin rules
 * - Forces high print fidelity (-webkit-print-color-adjust: exact)
 * - Verifies logo/image loading before triggering the print dialog
 */

export function printOfficialReceiptElement(receiptElement: HTMLElement): void {
    const frameId = '__official_receipt_isolated_print_frame__';
    const existing = document.getElementById(frameId) as HTMLIFrameElement | null;
    if (existing) {
        existing.remove();
    }

    const iframe = document.createElement('iframe');
    iframe.id = frameId;
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.visibility = 'hidden';
    iframe.style.zIndex = '-9999';

    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
        // Fallback to window print if iframe document cannot be opened
        window.print();
        return;
    }

    // Capture all parent stylesheets (Tailwind, Vite styles, fonts)
    const parentStyles = Array.from(
        document.querySelectorAll('link[rel="stylesheet"], style')
    )
        .map((el) => el.outerHTML)
        .join('\n');

    doc.open();
    doc.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="utf-8" />
            <title>Official Receipt - Accountable Form No. 51</title>
            ${parentStyles}
            <style>
                @page {
                    size: auto;
                    margin: 4mm 6mm;
                }

                * {
                    box-sizing: border-box !important;
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                    color-adjust: exact !important;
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
                    width: 290px !important;
                    max-width: 290px !important;
                    min-width: 290px !important;
                    height: auto !important;
                    margin: 0 auto !important;
                    padding: 4px 0 !important;
                    background: #ffffff !important;
                }

                #official-receipt-print-area {
                    width: 290px !important;
                    max-width: 290px !important;
                    min-width: 290px !important;
                    height: auto !important;
                    margin: 0 auto !important;
                    box-shadow: none !important;
                    background: #ffffff !important;
                    page-break-inside: avoid !important;
                    break-inside: avoid !important;
                }

                table {
                    width: 100% !important;
                    border-collapse: collapse !important;
                }

                img {
                    max-width: 100% !important;
                    height: auto !important;
                    display: block !important;
                }

                /* Comprehensive fallback utility classes for Accountable Form No. 51 */
                .border-black { border-color: #000000 !important; }
                .border { border: 1px solid #000000 !important; }
                .border-b { border-bottom: 1px solid #000000 !important; }
                .border-t { border-top: 1px solid #000000 !important; }
                .border-r { border-right: 1px solid #000000 !important; }
                .border-l { border-left: 1px solid #000000 !important; }
                .border-\\[\\#ddd\\] { border-color: #dddddd !important; }
                .rounded-\\[6px\\] { border-radius: 6px !important; }
                .overflow-hidden { overflow: hidden !important; }

                .bg-white { background-color: #ffffff !important; }
                .text-black { color: #000000 !important; }
                .text-red-700 { color: #b91c1c !important; }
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

                .truncate { white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }
                .block { display: block !important; }
                .inline-block { display: inline-block !important; }

                /* Specific text size definitions */
                .text-\\[11pt\\] { font-size: 11pt !important; }
                .text-\\[8\\.5pt\\] { font-size: 8.5pt !important; }
                .text-\\[8pt\\] { font-size: 8pt !important; }
                .text-\\[7\\.5pt\\] { font-size: 7.5pt !important; }
                .text-\\[7pt\\] { font-size: 7pt !important; }
                .text-\\[6\\.5pt\\] { font-size: 6.5pt !important; }
                .text-\\[6pt\\] { font-size: 6pt !important; }
                .text-\\[5\\.5pt\\] { font-size: 5.5pt !important; }

                /* Specific dimensions */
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
                .w-\\[52px\\] { width: 52px !important; }
                .h-\\[52px\\] { height: 52px !important; }
                .w-\\[9px\\] { width: 9px !important; }
                .h-\\[9px\\] { height: 9px !important; }
                .w-\\[150px\\] { width: 150px !important; }
                .h-\\[14px\\] { height: 14px !important; }
                .h-\\[18px\\] { height: 18px !important; }
                .h-\\[13px\\] { height: 13px !important; }
                .min-h-\\[28px\\] { min-height: 28px !important; }
                .min-h-\\[26px\\] { min-height: 26px !important; }
                .tracking-\\[0\\.5px\\] { letter-spacing: 0.5px !important; }
                .tracking-\\[1px\\] { letter-spacing: 1px !important; }
            </style>
        </head>
        <body>
            <div class="print-container">
                ${receiptElement.outerHTML}
            </div>
        </body>
        </html>
    `);
    doc.close();

    const triggerPrint = () => {
        setTimeout(() => {
            try {
                iframe.contentWindow?.focus();
                iframe.contentWindow?.print();
            } catch (e) {
                console.error('Iframe print error, falling back to window.print', e);
                window.print();
            }
        }, 150);
    };

    // Ensure all images (such as seals) are rendered before opening print dialog
    const images = iframe.contentWindow?.document.images;
    if (!images || images.length === 0) {
        triggerPrint();
    } else {
        let loadedCount = 0;
        let triggered = false;
        const total = images.length;

        const onDone = () => {
            loadedCount++;
            if (loadedCount >= total && !triggered) {
                triggered = true;
                triggerPrint();
            }
        };

        for (let i = 0; i < total; i++) {
            const img = images[i];
            if (img.complete) {
                onDone();
            } else {
                img.onload = onDone;
                img.onerror = onDone;
            }
        }

        // Safety fallback timer if an image takes too long to load
        setTimeout(() => {
            if (!triggered) {
                triggered = true;
                triggerPrint();
            }
        }, 1000);
    }
}
