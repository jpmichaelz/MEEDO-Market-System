import{c as E,r as g,j as i}from"./app-CAdFTS6J.js";import"./app-Cxwdqvck.js";function N(e){const t=E.c(18),{isOpen:n,onClose:o,children:r}=e,[w,b]=g.useState(r);let l,c;t[0]!==r||t[1]!==n?(l=()=>{n&&r&&b(r)},c=[n,r],t[0]=r,t[1]=n,t[2]=l,t[3]=c):(l=t[2],c=t[3]),g.useEffect(l,c);let d,u;t[4]!==n||t[5]!==o?(d=()=>{const y=v=>{v.key==="Escape"&&n&&o()};return document.addEventListener("keydown",y),()=>document.removeEventListener("keydown",y)},u=[n,o],t[4]=n,t[5]=o,t[6]=d,t[7]=u):(d=t[6],u=t[7]),g.useEffect(d,u);const f=`fixed inset-0 bg-slate-950/30 sm:bg-transparent z-[9998] transition-opacity duration-300 ease-out motion-reduce:transition-none ${n?"opacity-100 pointer-events-auto":"opacity-0 pointer-events-none"}`;let s;t[8]!==o||t[9]!==f?(s=i.jsx("div",{className:f,onClick:o,onMouseDown:P,onTouchStart:C,"aria-hidden":"true"}),t[8]=o,t[9]=f,t[10]=s):s=t[10];const h=`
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
                `;let m;t[11]===Symbol.for("react.memo_cache_sentinel")?(m=i.jsx("div",{className:"sm:hidden w-full flex items-center justify-center pt-2 pb-1 shrink-0 bg-white dark:bg-gray-800 rounded-t-2xl",children:i.jsx("div",{className:"w-10 h-1 rounded-full bg-gray-300 dark:bg-gray-600"})}),t[11]=m):m=t[11];const x=n?r:w;let a;t[12]!==h||t[13]!==x?(a=i.jsxs("div",{role:"dialog","aria-modal":"true","aria-label":"Stall Details",className:h,onMouseDown:_,onTouchStart:k,onWheel:j,children:[m,x]}),t[12]=h,t[13]=x,t[14]=a):a=t[14];let p;return t[15]!==a||t[16]!==s?(p=i.jsxs(i.Fragment,{children:[s,a]}),t[15]=a,t[16]=s,t[17]=p):p=t[17],p}function j(e){return e.stopPropagation()}function k(e){return e.stopPropagation()}function _(e){return e.stopPropagation()}function C(e){return e.stopPropagation()}function P(e){return e.stopPropagation()}export{N as default};
