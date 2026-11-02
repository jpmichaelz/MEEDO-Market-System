import{c as j,r as h,j as i}from"./app-4NDORCB1.js";import"./app-DjDWSa9u.js";function N(t){const e=j.c(14),{isOpen:n,onClose:o,children:r}=t,[g,v]=h.useState(r),[y,w]=h.useState(r);n&&r&&r!==y&&(w(r),v(r));let l,c;e[0]!==n||e[1]!==o?(l=()=>{const x=b=>{b.key==="Escape"&&n&&o()};return document.addEventListener("keydown",x),()=>document.removeEventListener("keydown",x)},c=[n,o],e[0]=n,e[1]=o,e[2]=l,e[3]=c):(l=e[2],c=e[3]),h.useEffect(l,c);const m=`fixed inset-0 bg-slate-950/30 sm:bg-transparent z-[9998] transition-opacity duration-300 ease-out motion-reduce:transition-none ${n?"opacity-100 pointer-events-auto":"opacity-0 pointer-events-none"}`;let s;e[4]!==o||e[5]!==m?(s=i.jsx("div",{className:m,onClick:o,onMouseDown:P,onTouchStart:_,"aria-hidden":"true"}),e[4]=o,e[5]=m,e[6]=s):s=e[6];const p=`
                    fixed z-[9999] bg-white dark:bg-gray-800 shadow-2xl
                    transition-transform duration-300 ease-out
                    transform-gpu motion-reduce:transition-none
                    w-full sm:w-[400px] md:w-[450px]
                    h-[85dvh] sm:h-full max-h-[85dvh] sm:max-h-full
                    flex flex-col
                    bottom-0 right-0
                    sm:top-0 sm:bottom-0
                    rounded-t-2xl sm:rounded-t-none sm:rounded-l-2xl
                    will-change-transform overscroll-contain
                    ${n?"translate-y-0 sm:translate-x-0":"translate-y-full sm:translate-y-0 sm:translate-x-full pointer-events-none"}
                `;let d;e[7]===Symbol.for("react.memo_cache_sentinel")?(d=i.jsx("div",{className:"sm:hidden w-full flex items-center justify-center pt-2 pb-1 shrink-0 bg-white dark:bg-gray-800 rounded-t-2xl",children:i.jsx("div",{className:"w-10 h-1 rounded-full bg-gray-300 dark:bg-gray-600"})}),e[7]=d):d=e[7];const f=n?r:g;let a;e[8]!==p||e[9]!==f?(a=i.jsxs("div",{role:"dialog","aria-modal":"true","aria-label":"Stall Details",className:p,onMouseDown:C,onTouchStart:E,onWheel:k,children:[d,f]}),e[8]=p,e[9]=f,e[10]=a):a=e[10];let u;return e[11]!==s||e[12]!==a?(u=i.jsxs(i.Fragment,{children:[s,a]}),e[11]=s,e[12]=a,e[13]=u):u=e[13],u}function k(t){return t.stopPropagation()}function E(t){return t.stopPropagation()}function C(t){return t.stopPropagation()}function _(t){return t.stopPropagation()}function P(t){return t.stopPropagation()}export{N as default};
