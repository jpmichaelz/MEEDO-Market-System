function h(f){const l="__official_receipt_isolated_print_frame__",d=document.getElementById(l);d&&d.remove();const t=document.createElement("iframe");t.id=l,t.style.position="fixed",t.style.right="0",t.style.bottom="0",t.style.width="0",t.style.height="0",t.style.border="0",t.style.visibility="hidden",t.style.zIndex="-9999",document.body.appendChild(t);const o=t.contentWindow?.document;if(!o){window.print();return}const c=Array.from(document.querySelectorAll('link[rel="stylesheet"], style')).map(i=>i.outerHTML).join(`
`);o.open(),o.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="utf-8" />
            <title>Official Receipt - Accountable Form No. 51</title>
            ${c}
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
                ${f.outerHTML}
            </div>
        </body>
        </html>
    `),o.close();const r=()=>{setTimeout(()=>{try{t.contentWindow?.focus(),t.contentWindow?.print()}catch{window.print()}},150)},e=t.contentWindow?.document.images;if(!e||e.length===0)r();else{let i=0,n=!1;const s=e.length,a=()=>{i++,i>=s&&!n&&(n=!0,r())};for(let p=0;p<s;p++){const m=e[p];m.complete?a():(m.onload=a,m.onerror=a)}setTimeout(()=>{n||(n=!0,r())},1e3)}}export{h as p};
