import{c as ye,j as t}from"./app-EAmRJpeb.js";function b(n){if(n==null||n==="")return"";const e=typeof n=="string"?parseFloat(n):n;return isNaN(e)?"":e.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}function le(n){if(!n)return"";const e=new Date(n);if(isNaN(e.getTime()))return n;const a=e.getMonth()+1,i=String(e.getDate()).padStart(2,"0"),d=e.getFullYear();return`${a}-${i}-${d}`}function pe(n){if(!n)return"";const e=new Date(n);return isNaN(e.getTime())?n:`${["Jan.","Feb.","Mar.","Apr.","May","Jun.","Jul.","Aug.","Sept.","Oct.","Nov.","Dec."][e.getMonth()]} ${e.getFullYear()}`}function ve(n){const e=ye.c(74),{rental:a,isPrintOnly:i,id:d,className:C,suppressPrint:m}=n,me=i===void 0?!1:i,o=d===void 0?"market-rental-ledger-sheet":d,be=C===void 0?"":C,Q=m===void 0?!1:m;let X;e:{if(a.vendor?.full_name){let l;e[0]!==a.vendor.full_name?(l=a.vendor.full_name.toUpperCase(),e[0]=a.vendor.full_name,e[1]=l):l=e[1],X=l;break e}const p=a.vendor?.first_name||"",c=a.vendor?.last_name||"";let r;if(e[2]!==p||e[3]!==c){const l=`${p} ${c}`.trim();r=l?l.toUpperCase():"VENDOR",e[2]=p,e[3]=c,e[4]=r}else r=e[4];X=r}const Z=X;let x;e[5]!==a.vendor?.address?(x=()=>(a.vendor?.address||"Balingasag, Misamis Oriental").toUpperCase(),e[5]=a.vendor?.address,e[6]=x):x=e[6],a.vendor?.address;let O;e[7]!==x?(O=x(),e[7]=x,e[8]=O):O=e[8];const ee=O;let T;if(e[9]!==a.payments){const p=(a.payments||[]).find(_e),c=p?.recorded_by?.full_name||p?.recorded_by?.username;T=c?c.toUpperCase():"",e[9]=a.payments,e[10]=T}else T=e[10];const f=T,te=a.stall?.stall_number||"-",re=a.stall?.section?.section_name||"MARKET SECTION";let L;e[11]!==re?(L=re.toUpperCase(),e[11]=re,e[12]=L):L=e[12];const ne=L,ae=a.monthly_rent||a.stall?.rental_rate;let P;e[13]!==ae?(P=b(ae),e[13]=ae,e[14]=P):P=e[14];const ie=P;let h;if(e[15]!==f||e[16]!==a.bills||e[17]!==a.monthly_rent||e[18]!==a.payments){h=[];const p=[...a.bills||[]].sort(Ne),c=new Set;p.forEach(r=>{const l=(a.payments||[]).filter(s=>s.payment_status==="voided"?!1:s.allocations?.some(V=>V.bill_id===r.id)||r.payment&&r.payment.id===s.id),de=b(r.amount_due||a.monthly_rent),ce=pe(r.billing_month||r.due_date);if(l.length>0)l.forEach((s,K)=>{c.add(s.id);const V=s.allocations?.find(ge=>ge.bill_id===r.id),fe=V?V.amount_applied:s.amount||r.amount_paid,he=r.status==="paid"||r.amount_due-r.amount_paid<=0,xe=Math.max(0,r.amount_due-r.amount_paid),ue=he?"-0-":b(xe);h.push({id:`bill-${r.id}-pay-${s.id}`,date:le(s.payment_date||s.created_at),orNumber:s.or_number||s.payment_tracking_number||String(s.id),amountPaid:b(fe),periodCovered:ce,rentDue:K===0?de:"",balance:ue,postedBy:s.recorded_by?.full_name||s.recorded_by?.username||f||""})});else{const s=r.status==="paid",K=Math.max(0,r.amount_due-r.amount_paid);h.push({id:`bill-${r.id}`,date:r.due_date?le(r.due_date):"",orNumber:"",amountPaid:r.amount_paid>0?b(r.amount_paid):"",periodCovered:ce,rentDue:de,balance:s?"-0-":b(K||r.amount_due),postedBy:""})}}),(a.payments||[]).forEach(r=>{if(c.has(r.id)||r.payment_status==="voided")return;const l=r.payment_type==="security_deposit";h.push({id:`pay-${r.id}`,date:le(r.payment_date||r.created_at),orNumber:r.or_number||r.payment_tracking_number||String(r.id),amountPaid:b(r.amount),periodCovered:l?"Sec. Deposit":pe(r.payment_date||r.created_at),rentDue:b(r.amount),balance:"-0-",postedBy:r.recorded_by?.full_name||r.recorded_by?.username||f||""})}),e[15]=f,e[16]=a.bills,e[17]=a.monthly_rent,e[18]=a.payments,e[19]=h}else h=e[19];const F=h,oe=Math.max(4,34-F.length),se=`bg-white text-black font-serif select-none ${me?"hidden print:flex":"flex"} flex-col flex-1 h-full min-h-full ${be}`;let I;e[20]===Symbol.for("react.memo_cache_sentinel")?(I={width:"100%",maxWidth:"1050px",margin:"0 auto",boxSizing:"border-box"},e[20]=I):I=e[20];let u;e[21]!==o||e[22]!==Q?(u=!Q&&t.jsx("style",{children:`
                    @page {
                        size: auto;
                        margin: 8mm;
                    }
                    @media print {
                        html, body {
                            background: #ffffff !important;
                            color: #000000 !important;
                            margin: 0 !important;
                            padding: 0 !important;
                            -webkit-print-color-adjust: exact !important;
                            print-color-adjust: exact !important;
                            width: 100% !important;
                            height: 100% !important;
                            min-height: 100% !important;
                        }
                        /* Hide web interface during print */
                        body * {
                            visibility: hidden !important;
                        }
                        /* Isolate printable ledger sheet */
                        #${o}, #${o} * {
                            visibility: visible !important;
                        }
                        #${o} {
                            position: fixed !important;
                            left: 0 !important;
                            top: 0 !important;
                            right: 0 !important;
                            bottom: 0 !important;
                            width: 100% !important;
                            height: 100% !important;
                            min-height: 100% !important;
                            max-width: 100% !important;
                            margin: 0 !important;
                            padding: 0 !important;
                            border: none !important;
                            box-shadow: none !important;
                            background: #ffffff !important;
                            z-index: 99999 !important;
                            display: flex !important;
                            flex-direction: column !important;
                        }
                        #${o} .ledger-outer-border {
                            height: 100% !important;
                            min-height: 100% !important;
                            display: flex !important;
                            flex-direction: column !important;
                            flex: 1 1 100% !important;
                            box-sizing: border-box !important;
                        }
                        #${o} .ledger-table-container {
                            flex: 1 1 auto !important;
                            display: flex !important;
                            flex-direction: column !important;
                            min-height: 0 !important;
                            overflow: visible !important;
                        }
                        #${o} table {
                            width: 100% !important;
                            height: 100% !important;
                            flex: 1 1 auto !important;
                            table-layout: fixed !important;
                        }
                        #${o} tbody {
                            height: 100% !important;
                        }
                    }
                `}),e[21]=o,e[22]=Q,e[23]=u):u=e[23];let B;e[24]===Symbol.for("react.memo_cache_sentinel")?(B=t.jsxs("div",{className:"text-center mb-4 sm:mb-5 leading-tight shrink-0",children:[t.jsx("h1",{className:"text-sm sm:text-base font-bold tracking-wider uppercase text-black font-sans",children:"ECONOMIC ENTERPRISE AND MANAGEMENT OFFICE"}),t.jsx("p",{className:"text-xs sm:text-sm font-normal text-black font-sans mt-0.5",children:"Balingasag, Misamis Oriental"}),t.jsx("h2",{className:"text-sm sm:text-base font-bold tracking-widest uppercase text-black font-sans mt-3",children:"MARKET RENTAL LEDGER"})]}),e[24]=B):B=e[24];let z;e[25]===Symbol.for("react.memo_cache_sentinel")?(z=t.jsx("span",{className:"font-bold tracking-wider w-24 shrink-0 text-black",children:"LESSEE:"}),e[25]=z):z=e[25];let g;e[26]!==Z?(g=t.jsxs("div",{className:"flex items-end",children:[z,t.jsx("span",{className:"flex-1 border-b border-black font-semibold uppercase px-1 pb-0.5 text-black truncate min-h-[1.25rem]",children:Z})]}),e[26]=Z,e[27]=g):g=e[27];let U;e[28]===Symbol.for("react.memo_cache_sentinel")?(U=t.jsx("span",{className:"font-bold tracking-wider w-24 shrink-0 text-black",children:"ADDRESS:"}),e[28]=U):U=e[28];let y;e[29]!==ee?(y=t.jsxs("div",{className:"flex items-end",children:[U,t.jsx("span",{className:"flex-1 border-b border-black font-medium uppercase px-1 pb-0.5 text-black truncate min-h-[1.25rem]",children:ee})]}),e[29]=ee,e[30]=y):y=e[30];let W;e[31]===Symbol.for("react.memo_cache_sentinel")?(W=t.jsx("span",{className:"font-bold tracking-wider w-24 shrink-0 text-black",children:"COLLECTOR:"}),e[31]=W):W=e[31];let k;e[32]!==f?(k=f||t.jsx(t.Fragment,{children:" "}),e[32]=f,e[33]=k):k=e[33];let w;e[34]!==k?(w=t.jsxs("div",{className:"flex items-end",children:[W,t.jsx("span",{className:"flex-1 border-b border-black font-medium uppercase px-1 pb-0.5 text-black truncate min-h-[1.25rem]",children:k})]}),e[34]=k,e[35]=w):w=e[35];let N;e[36]!==g||e[37]!==y||e[38]!==w?(N=t.jsxs("div",{className:"space-y-1.5",children:[g,y,w]}),e[36]=g,e[37]=y,e[38]=w,e[39]=N):N=e[39];let H;e[40]===Symbol.for("react.memo_cache_sentinel")?(H=t.jsx("span",{className:"font-bold tracking-wider w-28 shrink-0 text-black",children:"STALL NO.:"}),e[40]=H):H=e[40];let _;e[41]!==te?(_=t.jsxs("div",{className:"flex items-end",children:[H,t.jsx("span",{className:"flex-1 border-b border-black font-semibold uppercase px-1 pb-0.5 text-black truncate min-h-[1.25rem]",children:te})]}),e[41]=te,e[42]=_):_=e[42];let J;e[43]===Symbol.for("react.memo_cache_sentinel")?(J=t.jsx("span",{className:"font-bold tracking-wider w-28 shrink-0 text-black",children:"SECTION:"}),e[43]=J):J=e[43];let j;e[44]!==ne?(j=t.jsxs("div",{className:"flex items-end",children:[J,t.jsx("span",{className:"flex-1 border-b border-black font-medium uppercase px-1 pb-0.5 text-black truncate min-h-[1.25rem]",children:ne})]}),e[44]=ne,e[45]=j):j=e[45];let Y;e[46]===Symbol.for("react.memo_cache_sentinel")?(Y=t.jsx("span",{className:"font-bold tracking-wider w-28 shrink-0 text-black",children:"RENTAL/MO.:"}),e[46]=Y):Y=e[46];let v;e[47]!==ie?(v=ie||t.jsx(t.Fragment,{children:" "}),e[47]=ie,e[48]=v):v=e[48];let E;e[49]!==v?(E=t.jsxs("div",{className:"flex items-end",children:[Y,t.jsx("span",{className:"flex-1 border-b border-black font-semibold px-1 pb-0.5 text-black truncate min-h-[1.25rem]",children:v})]}),e[49]=v,e[50]=E):E=e[50];let S;e[51]!==_||e[52]!==j||e[53]!==E?(S=t.jsxs("div",{className:"space-y-1.5",children:[_,j,E]}),e[51]=_,e[52]=j,e[53]=E,e[54]=S):S=e[54];let D;e[55]!==N||e[56]!==S?(D=t.jsxs("div",{className:"grid grid-cols-2 gap-x-8 gap-y-2 mb-4 text-xs sm:text-sm font-sans shrink-0",children:[N,S]}),e[55]=N,e[56]=S,e[57]=D):D=e[57];let q;e[58]===Symbol.for("react.memo_cache_sentinel")?(q=t.jsx("thead",{children:t.jsxs("tr",{className:"border-b border-black text-center font-bold bg-white",children:[t.jsx("th",{scope:"col",className:"border-r border-black p-1 sm:p-1.5 w-[11%]",children:"DATE"}),t.jsx("th",{scope:"col",className:"border-r border-black p-1 sm:p-1.5 w-[13%]",children:"OR NO."}),t.jsx("th",{scope:"col",className:"border-r border-black p-1 sm:p-1.5 w-[13%]",children:"AMT. PAID"}),t.jsx("th",{scope:"col",className:"border-r border-black p-1 sm:p-1.5 w-[17%]",children:"PERIOD COVERED"}),t.jsx("th",{scope:"col",className:"border-r border-black p-1 sm:p-1.5 w-[13%]",children:"RENT DUE"}),t.jsx("th",{scope:"col",className:"border-r border-black p-1 sm:p-1.5 w-[13%]",children:"BALANCE"}),t.jsx("th",{scope:"col",className:"p-1 sm:p-1.5 w-[20%]",children:"Posted by"})]})}),e[58]=q):q=e[58];let A;e[59]!==F?(A=F.map(we),e[59]=F,e[60]=A):A=e[60];let $;e[61]!==oe?($=Array.from({length:oe}).map(ke),e[61]=oe,e[62]=$):$=e[62];let M;e[63]!==A||e[64]!==$?(M=t.jsx("div",{className:"ledger-table-container w-full flex-1 flex flex-col min-h-0 overflow-x-auto print:overflow-visible",children:t.jsxs("table",{className:"w-full flex-1 h-full border-collapse border border-black text-[11px] sm:text-xs text-black font-sans table-fixed",children:[q,t.jsxs("tbody",{className:"h-full",children:[A,$]})]})}),e[63]=A,e[64]=$,e[65]=M):M=e[65];let R;e[66]!==D||e[67]!==M?(R=t.jsxs("div",{className:"ledger-outer-border border border-black p-4 sm:p-6 print:p-3.5 bg-white flex-1 flex flex-col justify-between h-full min-h-full",children:[B,D,M]}),e[66]=D,e[67]=M,e[68]=R):R=e[68];let G;return e[69]!==o||e[70]!==se||e[71]!==u||e[72]!==R?(G=t.jsxs("div",{id:o,className:se,style:I,children:[u,R]}),e[69]=o,e[70]=se,e[71]=u,e[72]=R,e[73]=G):G=e[73],G}function ke(n,e){return t.jsxs("tr",{className:"border-b border-black h-[22px] print:h-[22px]",children:[t.jsx("td",{className:"border-r border-black px-1.5 py-0.5",children:" "}),t.jsx("td",{className:"border-r border-black px-1.5 py-0.5",children:" "}),t.jsx("td",{className:"border-r border-black px-1.5 py-0.5",children:" "}),t.jsx("td",{className:"border-r border-black px-1.5 py-0.5",children:" "}),t.jsx("td",{className:"border-r border-black px-1.5 py-0.5",children:" "}),t.jsx("td",{className:"border-r border-black px-1.5 py-0.5",children:" "}),t.jsx("td",{className:"px-1.5 py-0.5",children:" "})]},`blank-${e}`)}function we(n){return t.jsxs("tr",{className:"border-b border-black text-center h-[22px] print:h-[22px] hover:bg-slate-50/40",children:[t.jsx("td",{className:"border-r border-black px-1 sm:px-1.5 py-0.5 font-medium whitespace-nowrap",children:n.date}),t.jsx("td",{className:"border-r border-black px-1 sm:px-1.5 py-0.5 font-medium whitespace-nowrap",children:n.orNumber}),t.jsx("td",{className:"border-r border-black px-1 sm:px-1.5 py-0.5 font-medium whitespace-nowrap",children:n.amountPaid}),t.jsx("td",{className:"border-r border-black px-1 sm:px-1.5 py-0.5 font-medium whitespace-nowrap",children:n.periodCovered}),t.jsx("td",{className:"border-r border-black px-1 sm:px-1.5 py-0.5 font-medium whitespace-nowrap",children:n.rentDue}),t.jsx("td",{className:"border-r border-black px-1 sm:px-1.5 py-0.5 font-semibold whitespace-nowrap",children:n.balance}),t.jsx("td",{className:"px-1 sm:px-1.5 py-0.5 text-center font-medium truncate",children:n.postedBy})]},n.id)}function Ne(n,e){const a=new Date(n.billing_month||n.due_date||"").getTime()||0,i=new Date(e.billing_month||e.due_date||"").getTime()||0;return a-i}function _e(n){return n.recorded_by?.full_name||n.recorded_by?.username}function Ee(n){const e="__market_rental_ledger_isolated_print_frame__",a=document.getElementById(e);a&&a.remove();const i=document.createElement("iframe");i.id=e,i.style.position="fixed",i.style.right="0",i.style.bottom="0",i.style.width="0",i.style.height="0",i.style.border="0",i.style.visibility="hidden",i.style.zIndex="-9999",document.body.appendChild(i);const d=i.contentWindow?.document;if(!d){window.print();return}const C=Array.from(document.querySelectorAll('link[rel="stylesheet"], style')).map(o=>o.outerHTML).join(`
`),m=n.cloneNode(!0);m.classList.remove("hidden"),m.classList.add("block"),m.style.width="100%",m.style.maxWidth="100%",m.style.margin="0",m.style.boxShadow="none",m.querySelectorAll("style").forEach(o=>o.remove()),d.open(),d.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="utf-8" />
            <title>Economic Enterprise and Management Office - Market Rental Ledger</title>
            ${C}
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

                #${n.id||"market-rental-ledger-sheet"} {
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
                ${m.outerHTML}
            </div>
        </body>
        </html>
    `),d.close(),setTimeout(()=>{try{i.contentWindow?.focus(),i.contentWindow?.print()}catch{window.print()}},150)}export{ve as M,Ee as p};
