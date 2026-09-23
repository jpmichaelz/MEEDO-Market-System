function O(t,e){if(t.match(/^[a-z]+:\/\//i))return t;if(t.match(/^\/\//))return window.location.protocol+t;if(t.match(/^[a-z]+:/i))return t;const r=document.implementation.createHTMLDocument(),n=r.createElement("base"),i=r.createElement("a");return r.head.appendChild(n),r.body.appendChild(i),e&&(n.href=e),i.href=t,i.href}const G=(()=>{let t=0;const e=()=>`0000${(Math.random()*36**4<<0).toString(36)}`.slice(-4);return()=>(t+=1,`u${e()}${t}`)})();function w(t){const e=[];for(let r=0,n=t.length;r<n;r++)e.push(t[r]);return e}let b=null;function D(t={}){return b||(t.includeStyleProperties?(b=t.includeStyleProperties,b):(b=w(window.getComputedStyle(document.documentElement)),b))}function S(t,e){const n=(t.ownerDocument.defaultView||window).getComputedStyle(t).getPropertyValue(e);return n?parseFloat(n.replace("px","")):0}function X(t){const e=S(t,"border-left-width"),r=S(t,"border-right-width");return t.clientWidth+e+r}function J(t){const e=S(t,"border-top-width"),r=S(t,"border-bottom-width");return t.clientHeight+e+r}function M(t,e={}){const r=e.width||X(t),n=e.height||J(t);return{width:r,height:n}}function K(){let t,e;try{e=process}catch{}const r=e&&e.env?e.env.devicePixelRatio:null;return r&&(t=parseInt(r,10),Number.isNaN(t)&&(t=1)),t||window.devicePixelRatio||1}const m=16384;function Q(t){(t.width>m||t.height>m)&&(t.width>m&&t.height>m?t.width>t.height?(t.height*=m/t.width,t.width=m):(t.width*=m/t.height,t.height=m):t.width>m?(t.height*=m/t.width,t.width=m):(t.width*=m/t.height,t.height=m))}function Y(t,e={}){return t.toBlob?new Promise(r=>{t.toBlob(r,e.type?e.type:"image/png",e.quality?e.quality:1)}):new Promise(r=>{const n=window.atob(t.toDataURL(e.type?e.type:void 0,e.quality?e.quality:void 0).split(",")[1]),i=n.length,o=new Uint8Array(i);for(let a=0;a<i;a+=1)o[a]=n.charCodeAt(a);r(new Blob([o],{type:e.type?e.type:"image/png"}))})}function E(t){return new Promise((e,r)=>{const n=new Image;n.onload=()=>{n.decode().then(()=>{requestAnimationFrame(()=>e(n))})},n.onerror=r,n.crossOrigin="anonymous",n.decoding="async",n.src=t})}async function Z(t){return Promise.resolve().then(()=>new XMLSerializer().serializeToString(t)).then(encodeURIComponent).then(e=>`data:image/svg+xml;charset=utf-8,${e}`)}async function N(t,e,r){const n="http://www.w3.org/2000/svg",i=document.createElementNS(n,"svg"),o=document.createElementNS(n,"foreignObject");return i.setAttribute("width",`${e}`),i.setAttribute("height",`${r}`),i.setAttribute("viewBox",`0 0 ${e} ${r}`),o.setAttribute("width","100%"),o.setAttribute("height","100%"),o.setAttribute("x","0"),o.setAttribute("y","0"),o.setAttribute("externalResourcesRequired","true"),i.appendChild(o),o.appendChild(t),Z(i)}const f=(t,e)=>{if(t instanceof e)return!0;const r=Object.getPrototypeOf(t);return r===null?!1:r.constructor.name===e.name||f(r,e)};function tt(t){const e=t.getPropertyValue("content");return`${t.cssText} content: '${e.replace(/'|"/g,"")}';`}function et(t,e){return D(e).map(r=>{const n=t.getPropertyValue(r),i=t.getPropertyPriority(r);return`${r}: ${n}${i?" !important":""};`}).join(" ")}function nt(t,e,r,n){const i=`.${t}:${e}`,o=r.cssText?tt(r):et(r,n);return document.createTextNode(`${i}{${o}}`)}function $(t,e,r,n){const i=window.getComputedStyle(t,r),o=i.getPropertyValue("content");if(o===""||o==="none")return;const a=G();try{e.className=`${e.className} ${a}`}catch{return}const s=document.createElement("style");s.appendChild(nt(a,r,i,n)),e.appendChild(s)}function rt(t,e,r){$(t,e,":before",r),$(t,e,":after",r)}const L="application/font-woff",F="image/jpeg",it={woff:L,woff2:L,ttf:"application/font-truetype",eot:"application/vnd.ms-fontobject",png:"image/png",jpg:F,jpeg:F,gif:"image/gif",tiff:"image/tiff",svg:"image/svg+xml",webp:"image/webp"};function ot(t){const e=/\.([^./]*?)$/g.exec(t);return e?e[1]:""}function T(t){const e=ot(t).toLowerCase();return it[e]||""}function at(t){return t.split(/,/)[1]}function P(t){return t.search(/^(data:)/)!==-1}function st(t,e){return`data:${e};base64,${t}`}async function _(t,e,r){const n=await fetch(t,e);if(n.status===404)throw new Error(`Resource "${n.url}" not found`);const i=await n.blob();return new Promise((o,a)=>{const s=new FileReader;s.onerror=a,s.onloadend=()=>{try{o(r({res:n,result:s.result}))}catch(c){a(c)}},s.readAsDataURL(i)})}const C={};function ct(t,e,r){let n=t.replace(/\?.*/,"");return r&&(n=t),/ttf|otf|eot|woff2?/i.test(n)&&(n=n.replace(/.*\//,"")),e?`[${e}]${n}`:n}async function k(t,e,r){const n=ct(t,e,r.includeQueryParams);if(C[n]!=null)return C[n];r.cacheBust&&(t+=(/\?/.test(t)?"&":"?")+new Date().getTime());let i;try{const o=await _(t,r.fetchRequestInit,({res:a,result:s})=>(e||(e=a.headers.get("Content-Type")||""),at(s)));i=st(o,e)}catch(o){i=r.imagePlaceholder||"";let a=`Failed to fetch resource: ${t}`;o&&(a=typeof o=="string"?o:o.message)}return C[n]=i,i}async function lt(t){const e=t.toDataURL();return e==="data:,"?t.cloneNode(!1):E(e)}async function ut(t,e){if(t.currentSrc){const o=document.createElement("canvas"),a=o.getContext("2d");o.width=t.clientWidth,o.height=t.clientHeight,a?.drawImage(t,0,0,o.width,o.height);const s=o.toDataURL();return E(s)}const r=t.poster,n=T(r),i=await k(r,n,e);return E(i)}async function ft(t,e){var r;try{if(!((r=t?.contentDocument)===null||r===void 0)&&r.body)return await R(t.contentDocument.body,e,!0)}catch{}return t.cloneNode(!1)}async function mt(t,e){return f(t,HTMLCanvasElement)?lt(t):f(t,HTMLVideoElement)?ut(t,e):f(t,HTMLIFrameElement)?ft(t,e):t.cloneNode(H(t))}const pt=t=>t.tagName!=null&&t.tagName.toUpperCase()==="SLOT",H=t=>t.tagName!=null&&t.tagName.toUpperCase()==="SVG";async function ht(t,e,r){var n,i;if(H(e))return e;let o=[];return pt(t)&&t.assignedNodes?o=w(t.assignedNodes()):f(t,HTMLIFrameElement)&&(!((n=t.contentDocument)===null||n===void 0)&&n.body)?o=w(t.contentDocument.body.childNodes):o=w(((i=t.shadowRoot)!==null&&i!==void 0?i:t).childNodes),o.length===0||f(t,HTMLVideoElement)||await o.reduce((a,s)=>a.then(()=>R(s,r)).then(c=>{c&&e.appendChild(c)}),Promise.resolve()),e}function dt(t,e,r){const n=e.style;if(!n)return;const i=window.getComputedStyle(t);i.cssText?(n.cssText=i.cssText,n.transformOrigin=i.transformOrigin):D(r).forEach(o=>{let a=i.getPropertyValue(o);o==="font-size"&&a.endsWith("px")&&(a=`${Math.floor(parseFloat(a.substring(0,a.length-2)))-.1}px`),f(t,HTMLIFrameElement)&&o==="display"&&a==="inline"&&(a="block"),o==="d"&&e.getAttribute("d")&&(a=`path(${e.getAttribute("d")})`),n.setProperty(o,a,i.getPropertyPriority(o))})}function gt(t,e){f(t,HTMLTextAreaElement)&&(e.innerHTML=t.value),f(t,HTMLInputElement)&&e.setAttribute("value",t.value)}function wt(t,e){if(f(t,HTMLSelectElement)){const n=Array.from(e.children).find(i=>t.value===i.getAttribute("value"));n&&n.setAttribute("selected","")}}function yt(t,e,r){return f(e,Element)&&(dt(t,e,r),rt(t,e,r),gt(t,e),wt(t,e)),e}async function bt(t,e){const r=t.querySelectorAll?t.querySelectorAll("use"):[];if(r.length===0)return t;const n={};for(let o=0;o<r.length;o++){const s=r[o].getAttribute("xlink:href");if(s){const c=t.querySelector(s),l=document.querySelector(s);!c&&l&&!n[s]&&(n[s]=await R(l,e,!0))}}const i=Object.values(n);if(i.length){const o="http://www.w3.org/1999/xhtml",a=document.createElementNS(o,"svg");a.setAttribute("xmlns",o),a.style.position="absolute",a.style.width="0",a.style.height="0",a.style.overflow="hidden",a.style.display="none";const s=document.createElementNS(o,"defs");a.appendChild(s);for(let c=0;c<i.length;c++)s.appendChild(i[c]);t.appendChild(a)}return t}async function R(t,e,r){return!r&&e.filter&&!e.filter(t)?null:Promise.resolve(t).then(n=>mt(n,e)).then(n=>ht(t,n,e)).then(n=>yt(t,n,e)).then(n=>bt(n,e))}const z=/url\((['"]?)([^'"]+?)\1\)/g,xt=/url\([^)]+\)\s*format\((["']?)([^"']+)\1\)/g,St=/src:\s*(?:url\([^)]+\)\s*format\([^)]+\)[,;]\s*)+/g;function Et(t){const e=t.replace(/([.*+?^${}()|\[\]\/\\])/g,"\\$1");return new RegExp(`(url\\(['"]?)(${e})(['"]?\\))`,"g")}function Rt(t){const e=[];return t.replace(z,(r,n,i)=>(e.push(i),r)),e.filter(r=>!P(r))}async function Ct(t,e,r,n,i){try{const o=r?O(e,r):e,a=T(e);let s;return i||(s=await k(o,a,n)),t.replace(Et(e),`$1${s}$3`)}catch{}return t}function Pt(t,{preferredFontFormat:e}){return e?t.replace(St,r=>{for(;;){const[n,,i]=xt.exec(r)||[];if(!i)return"";if(i===e)return`src: ${n};`}}):t}function V(t){return t.search(z)!==-1}async function W(t,e,r){if(!V(t))return t;const n=Pt(t,r);return Rt(n).reduce((o,a)=>o.then(s=>Ct(s,a,e,r)),Promise.resolve(n))}async function x(t,e,r){var n;const i=(n=e.style)===null||n===void 0?void 0:n.getPropertyValue(t);if(i){const o=await W(i,null,r);return e.style.setProperty(t,o,e.style.getPropertyPriority(t)),!0}return!1}async function Tt(t,e){await x("background",t,e)||await x("background-image",t,e),await x("mask",t,e)||await x("-webkit-mask",t,e)||await x("mask-image",t,e)||await x("-webkit-mask-image",t,e)}async function kt(t,e){const r=f(t,HTMLImageElement);if(!(r&&!P(t.src))&&!(f(t,SVGImageElement)&&!P(t.href.baseVal)))return;const n=r?t.src:t.href.baseVal,i=await k(n,T(n),e);await new Promise((o,a)=>{t.onload=o,t.onerror=e.onImageErrorHandler?(...c)=>{try{o(e.onImageErrorHandler(...c))}catch(l){a(l)}}:a;const s=t;s.decode&&(s.decode=o),s.loading==="lazy"&&(s.loading="eager"),r?(t.srcset="",t.src=i):t.href.baseVal=i})}async function vt(t,e){const n=w(t.childNodes).map(i=>q(i,e));await Promise.all(n).then(()=>t)}async function q(t,e){f(t,Element)&&(await Tt(t,e),await kt(t,e),await vt(t,e))}function $t(t,e){const{style:r}=t;e.backgroundColor&&(r.backgroundColor=e.backgroundColor),e.width&&(r.width=`${e.width}px`),e.height&&(r.height=`${e.height}px`);const n=e.style;return n!=null&&Object.keys(n).forEach(i=>{r[i]=n[i]}),t}const A={};async function I(t){let e=A[t];if(e!=null)return e;const n=await(await fetch(t)).text();return e={url:t,cssText:n},A[t]=e,e}async function U(t,e){let r=t.cssText;const n=/url\(["']?([^"')]+)["']?\)/g,o=(r.match(/url\([^)]+\)/g)||[]).map(async a=>{let s=a.replace(n,"$1");return s.startsWith("https://")||(s=new URL(s,t.url).href),_(s,e.fetchRequestInit,({result:c})=>(r=r.replace(a,`url(${c})`),[a,c]))});return Promise.all(o).then(()=>r)}function j(t){if(t==null)return[];const e=[],r=/(\/\*[\s\S]*?\*\/)/gi;let n=t.replace(r,"");const i=new RegExp("((@.*?keyframes [\\s\\S]*?){([\\s\\S]*?}\\s*?)})","gi");for(;;){const c=i.exec(n);if(c===null)break;e.push(c[0])}n=n.replace(i,"");const o=/@import[\s\S]*?url\([^)]*\)[\s\S]*?;/gi,a="((\\s*?(?:\\/\\*[\\s\\S]*?\\*\\/)?\\s*?@media[\\s\\S]*?){([\\s\\S]*?)}\\s*?})|(([\\s\\S]*?){([\\s\\S]*?)})",s=new RegExp(a,"gi");for(;;){let c=o.exec(n);if(c===null){if(c=s.exec(n),c===null)break;o.lastIndex=s.lastIndex}else s.lastIndex=o.lastIndex;e.push(c[0])}return e}async function Lt(t,e){const r=[],n=[];return t.forEach(i=>{if("cssRules"in i)try{w(i.cssRules||[]).forEach((o,a)=>{if(o.type===CSSRule.IMPORT_RULE){let s=a+1;const c=o.href,l=I(c).then(p=>U(p,e)).then(p=>j(p).forEach(h=>{try{i.insertRule(h,h.startsWith("@import")?s+=1:i.cssRules.length)}catch{}})).catch(p=>{});n.push(l)}})}catch{const a=t.find(s=>s.href==null)||document.styleSheets[0];i.href!=null&&n.push(I(i.href).then(s=>U(s,e)).then(s=>j(s).forEach(c=>{a.insertRule(c,a.cssRules.length)})).catch(s=>{}))}}),Promise.all(n).then(()=>(t.forEach(i=>{if("cssRules"in i)try{w(i.cssRules||[]).forEach(o=>{r.push(o)})}catch{}}),r))}function Ft(t){return t.filter(e=>e.type===CSSRule.FONT_FACE_RULE).filter(e=>V(e.style.getPropertyValue("src")))}async function At(t,e){if(t.ownerDocument==null)throw new Error("Provided element is not within a Document");const r=w(t.ownerDocument.styleSheets),n=await Lt(r,e);return Ft(n)}function B(t){return t.trim().replace(/["']/g,"")}function It(t){const e=new Set;function r(n){(n.style.fontFamily||getComputedStyle(n).fontFamily).split(",").forEach(o=>{e.add(B(o))}),Array.from(n.children).forEach(o=>{o instanceof HTMLElement&&r(o)})}return r(t),e}async function Ut(t,e){const r=await At(t,e),n=It(t);return(await Promise.all(r.filter(o=>n.has(B(o.style.fontFamily))).map(o=>{const a=o.parentStyleSheet?o.parentStyleSheet.href:null;return W(o.cssText,a,e)}))).join(`
`)}async function jt(t,e){const r=e.fontEmbedCSS!=null?e.fontEmbedCSS:e.skipFonts?null:await Ut(t,e);if(r){const n=document.createElement("style"),i=document.createTextNode(r);n.appendChild(i),t.firstChild?t.insertBefore(n,t.firstChild):t.appendChild(n)}}async function Dt(t,e={}){const{width:r,height:n}=M(t,e),i=await R(t,e,!0);return await jt(i,e),await q(i,e),$t(i,e),await N(i,r,n)}async function v(t,e={}){const{width:r,height:n}=M(t,e),i=await Dt(t,e),o=await E(i),a=document.createElement("canvas"),s=a.getContext("2d"),c=e.pixelRatio||K(),l=e.canvasWidth||r,p=e.canvasHeight||n;return a.width=l*c,a.height=p*c,e.skipAutoScale||Q(a),a.style.width=`${l}`,a.style.height=`${p}`,e.backgroundColor&&(s.fillStyle=e.backgroundColor,s.fillRect(0,0,a.width,a.height)),s.drawImage(o,0,0,a.width,a.height),a}async function Mt(t,e={}){return(await v(t,e)).toDataURL()}async function _t(t,e={}){return(await v(t,e)).toDataURL("image/jpeg",e.quality||1)}async function Ht(t,e={}){const r=await v(t,e);return await Y(r)}function zt(t){const e=t.split(","),r=e[0].match(/:(.*?);/),n=r?r[1]:"image/png",i=atob(e[1]);let o=i.length;const a=new Uint8Array(o);for(;o--;)a[o]=i.charCodeAt(o);return new Blob([a],{type:n})}async function Vt(t,e,r){let n="Official_Receipt.png",i="png",o=.95;typeof e=="string"?(n=e,/\.jpe?g$/i.test(n)?i="jpeg":/\.png$/i.test(n)&&(i="png")):e&&typeof e=="object"&&(n=e.filename||n,i=e.format||i,o=e.quality??o);const a=i==="jpeg"?".jpg":".png",s=n.replace(/\.(png|jpe?g|svg)$/i,"")+a,c=i==="jpeg"?"image/jpeg":"image/png",l=typeof navigator<"u"&&/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent),p=typeof navigator<"u"&&(/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),h={backgroundColor:"#ffffff",pixelRatio:l?2:2.5,cacheBust:!1,skipFonts:!0,quality:o};let d=null;try{d=await Ht(t,h)}catch{}if(!d){const u=i==="jpeg"?await _t(t,h):await Mt(t,h);d=zt(u)}if(l&&typeof navigator<"u"&&"share"in navigator)try{const u=new File([d],s,{type:c});if(navigator.canShare&&navigator.canShare({files:[u]})){await navigator.share({files:[u],title:s});return}}catch(u){if(u?.name==="AbortError")return}const g=URL.createObjectURL(d);if(p){if(!window.open(g,"_blank")){const y=document.createElement("a");y.href=g,y.download=s,y.target="_blank",document.body.appendChild(y),y.click(),document.body.removeChild(y)}setTimeout(()=>URL.revokeObjectURL(g),6e4)}else{const u=document.createElement("a");u.href=g,u.download=s,document.body.appendChild(u),u.click(),setTimeout(()=>{document.body.removeChild(u),URL.revokeObjectURL(g)},1e3)}}function Wt(t){const e="__official_receipt_isolated_print_frame__",r=document.getElementById(e);r&&r.remove();const n=document.createElement("iframe");n.id=e,n.style.position="fixed",n.style.right="0",n.style.bottom="0",n.style.width="0",n.style.height="0",n.style.border="0",n.style.visibility="hidden",n.style.zIndex="-9999",document.body.appendChild(n);const i=n.contentWindow?.document;if(!i){window.print();return}const o=Array.from(document.querySelectorAll('link[rel="stylesheet"], style')).map(c=>c.outerHTML).join(`
`);i.open(),i.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="utf-8" />
            <title>Official Receipt - Accountable Form No. 51</title>
            ${o}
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
                ${t.outerHTML}
            </div>
        </body>
        </html>
    `),i.close();const a=()=>{setTimeout(()=>{try{n.contentWindow?.focus(),n.contentWindow?.print()}catch{window.print()}},150)},s=n.contentWindow?.document.images;if(!s||s.length===0)a();else{let c=0,l=!1;const p=s.length,h=()=>{c++,c>=p&&!l&&(l=!0,a())};for(let d=0;d<p;d++){const g=s[d];g.complete?h():(g.onload=h,g.onerror=h)}setTimeout(()=>{l||(l=!0,a())},1e3)}}export{Vt as d,Wt as p};
