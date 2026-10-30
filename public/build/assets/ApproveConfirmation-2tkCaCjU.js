import{c as w,A as a}from"./app-Bp9jQ4BS.js";import{S as x}from"./sweetalert2.esm.all-BrzCIcyp.js";const B=A=>{const e=w.c(13),{onToggleApproval:d}=A,[p,v]=a.useState(!1),[m,y]=a.useState(null),[u,S]=a.useState(!1),[b,_]=a.useState(void 0),[f,h]=a.useState(!1),[g,C]=a.useState(null);let i;e[0]===Symbol.for("react.memo_cache_sentinel")?(i=(t,s,n)=>{if((t.application_status==="rejected"||t.application_status==="cancelled")&&s){const l=t.application_status==="cancelled"?"revoked / cancelled":"rejected";x.fire({title:"Cannot Approve",html:`
                    <div class="text-left">
                        <p class="mb-3">This application has been <strong class="text-red-600">${l}</strong> and cannot be approved directly.</p>
                        <div class="bg-amber-50 border border-amber-200 rounded p-3 mb-3">
                            <p class="text-sm"><strong>Options:</strong></p>
                            <ul class="text-sm mt-2 ml-4">
                                <li>• The vendor must submit a new rental application</li>
                                <li>• Contact administrator for special approval</li>
                            </ul>
                        </div>
                        <p class="text-xs text-gray-600">Reason: ${t.rejection_reason||"Not specified"}</p>
                    </div>
                `,icon:"warning",confirmButtonText:"I Understand",confirmButtonColor:"#6366f1"});return}if(s&&t.stall_blocked){x.fire({title:"Stall Unavailable",html:`
                    <div class="text-left">
                        <p class="mb-3 text-sm text-slate-700 dark:text-slate-300">
                            Stall <strong>#${t.stall?.stall_number||"N/A"}</strong> cannot be approved at this time.
                        </p>
                        <div class="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg p-3 mb-3">
                            <p class="text-xs font-semibold text-amber-800 dark:text-amber-200">Reason:</p>
                            <p class="text-xs text-amber-700 dark:text-amber-300 mt-1">
                                ${t.stall_blocked_reason||"This stall is currently reserved or occupied by another vendor."}
                            </p>
                        </div>
                        <p class="text-[11px] text-slate-500 dark:text-slate-400">
                            The holding vendor must complete the security deposit window or have their tenancy released before this application can be approved.
                        </p>
                    </div>
                `,icon:"info",confirmButtonText:"I Understand",confirmButtonColor:"#6366f1"});return}if(s&&t.stall?.status==="occupied"){C(t),h(!0);return}y(t),S(s),_(n),v(!0)},e[0]=i):i=e[0];const O=i;let r,o;e[1]!==d?(o=(t,s,n,l)=>{r(t,s,n,l)},r=async(t,s,n,l)=>{try{d(t,s,n,l)}catch{x.fire({title:"Error!",text:"An error occurred while processing your request. Please try again.",icon:"error",confirmButtonColor:"#ef4444"})}},e[1]=d,e[2]=r,e[3]=o):(r=e[2],o=e[3]);let c;return e[4]!==r||e[5]!==o||e[6]!==u||e[7]!==p||e[8]!==f||e[9]!==g||e[10]!==m||e[11]!==b?(c={isDialogOpen:p,pendingApplication:m,isApproving:u,pendingNotes:b,setIsDialogOpen:v,isOccupiedDialogOpen:f,occupiedApplication:g,setIsOccupiedDialogOpen:h,showConfirmationDialog:O,handleDialogConfirm:o,handleApprovalWithConfirmation:r},e[4]=r,e[5]=o,e[6]=u,e[7]=p,e[8]=f,e[9]=g,e[10]=m,e[11]=b,e[12]=c):c=e[12],c};export{B as u};
