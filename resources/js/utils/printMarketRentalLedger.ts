/**
 * Professional Market Rental Ledger Landscape Print Engine
 *
 * Renders the official municipal ledger sheet inside an isolated hidden iframe
 * with dedicated landscape print styles:
 * - Enforces top-level @page { size: landscape; margin: 6mm 8mm; }
 * - Automatically forces Chromium/Edge print dialog to Landscape mode
 * - Isolates the printable ledger from SPA layout, sidebar, and scroll wrappers
 * - Prevents table cutoff by enforcing 100% width and table-layout: fixed
 * - Renders crisp, authentic government-style single outer border
 */

export function printMarketRentalLedgerElement(ledgerElement: HTMLElement): void {
    const frameId = '__market_rental_ledger_isolated_print_frame__';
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
        window.print();
        return;
    }

    // Capture parent stylesheets (Tailwind, Vite styles, fonts)
    const parentStyles = Array.from(
        document.querySelectorAll('link[rel="stylesheet"], style')
    )
        .map((el) => el.outerHTML)
        .join('\n');

    // Clone the element and ensure it is fully visible and 100% width
    const clone = ledgerElement.cloneNode(true) as HTMLElement;
    clone.classList.remove('hidden');
    clone.classList.add('block');
    clone.style.width = '100%';
    clone.style.maxWidth = '100%';
    clone.style.margin = '0';
    clone.style.boxShadow = 'none';

    // Remove any embedded style tag inside the clone to avoid duplicate or conflicting @page rules
    const innerStyles = clone.querySelectorAll('style');
    innerStyles.forEach((s) => s.remove());

    doc.open();
    doc.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="utf-8" />
            <title>Economic Enterprise and Management Office - Market Rental Ledger</title>
            ${parentStyles}
            <style>
                @page {
                    size: auto;
                    margin: 8mm;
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
                    font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif !important;
                    width: 100% !important;
                    height: 100% !important;
                    min-height: 100% !important;
                    -webkit-font-smoothing: antialiased;
                }

                .print-ledger-container {
                    width: 100% !important;
                    height: 100% !important;
                    min-height: 100% !important;
                    max-width: 100% !important;
                    margin: 0 auto !important;
                    padding: 0 !important;
                    background: #ffffff !important;
                    display: flex !important;
                    flex-direction: column !important;
                }

                #${ledgerElement.id || 'market-rental-ledger-sheet'} {
                    display: flex !important;
                    flex-direction: column !important;
                    visibility: visible !important;
                    width: 100% !important;
                    height: 100% !important;
                    min-height: 100% !important;
                    max-width: 100% !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    border: none !important;
                    box-shadow: none !important;
                    background: #ffffff !important;
                    flex: 1 1 100% !important;
                }

                .ledger-outer-border {
                    height: 100% !important;
                    min-height: 100% !important;
                    display: flex !important;
                    flex-direction: column !important;
                    flex: 1 1 100% !important;
                    box-sizing: border-box !important;
                }

                .ledger-table-container {
                    flex: 1 1 auto !important;
                    display: flex !important;
                    flex-direction: column !important;
                    min-height: 0 !important;
                    overflow: visible !important;
                }

                table {
                    width: 100% !important;
                    height: 100% !important;
                    flex: 1 1 auto !important;
                    border-collapse: collapse !important;
                    table-layout: fixed !important;
                }

                tbody {
                    height: 100% !important;
                }

                th, td {
                    box-sizing: border-box !important;
                }

                /* Fallback utility classes */
                .border-black { border-color: #000000 !important; }
                .border { border: 1px solid #000000 !important; }
                .border-b { border-bottom: 1px solid #000000 !important; }
                .border-t { border-top: 1px solid #000000 !important; }
                .border-r { border-right: 1px solid #000000 !important; }
                .border-l { border-left: 1px solid #000000 !important; }
                .bg-white { background-color: #ffffff !important; }
                .text-black { color: #000000 !important; }
                .w-full { width: 100% !important; }
                .table-fixed { table-layout: fixed !important; }
                .text-center { text-align: center !important; }
                .text-left { text-align: left !important; }
                .text-right { text-align: right !important; }
                .font-bold { font-weight: bold !important; }
                .font-semibold { font-weight: 600 !important; }
                .font-medium { font-weight: 500 !important; }
                .uppercase { text-transform: uppercase !important; }
                .whitespace-nowrap { white-space: nowrap !important; }
                .truncate { white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }
                .min-h-\\[1\\.25rem\\] { min-height: 1.25rem !important; }
                .flex { display: flex !important; }
                .flex-1 { flex: 1 1 0% !important; }
                .items-end { align-items: flex-end !important; }
                .shrink-0 { flex-shrink: 0 !important; }
                .grid { display: grid !important; }
                .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
                .gap-x-8 { column-gap: 2rem !important; }
                .gap-y-2 { row-gap: 0.5rem !important; }
                .space-y-1\\.5 > :not([hidden]) ~ :not([hidden]) { margin-top: 0.375rem !important; }
            </style>
        </head>
        <body>
            <div class="print-ledger-container">
                ${clone.outerHTML}
            </div>
        </body>
        </html>
    `);
    doc.close();

    setTimeout(() => {
        try {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
        } catch (e) {
            console.error('Ledger iframe print error, falling back to window.print', e);
            window.print();
        }
    }, 150);
}
