import {
    Calendar,
    Download,
    FileText,
    Hash,
    Image as ImageIcon,
    Mail,
    Phone,
    ShieldCheck,
    Store,
    User,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';

import type { vendor } from './type';

interface EditVendorModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    vendor: vendor | null;
    handleToggleApproval: (vendor: vendor, checked: boolean) => void;
}

const ROLE_LABELS: Record<string, string> = {
    vendor: 'Vendor',
    market_supervisor: 'Market Supervisor',
    account_officer: 'Revenue Collector',
};

export function EditVendorModal({
    open,
    onOpenChange,
    vendor,
    handleToggleApproval,
}: EditVendorModalProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {/* Expanded width to accommodate side-by-side layout, height fixed to prevent scroll */}
            <DialogContent className="!w-[95vw] !max-w-[1100px] !h-[90vh] p-0 overflow-hidden border-none shadow-2xl bg-white dark:bg-slate-950 flex flex-col">
                {/* COMPACT HEADER */}
                <DialogHeader className="px-5 py-3 bg-[#0f172a] text-white flex-shrink-0 flex flex-row items-center justify-between space-y-0 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="h-8 w-8 bg-green-500/80 rounded-lg flex items-center justify-center border border-green-400 text-white-400">
                            <User size={16} />
                        </div>
                        <div className="flex flex-col text-left">
                            <DialogTitle className="text-sm font-bold leading-none tracking-tight">
                                {vendor?.first_name} {vendor?.last_name}
                            </DialogTitle>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-[9px] text-slate-400 font-mono bg-slate-800/50 px-1.5 py-0.5 rounded border border-slate-700">
                                    ID: #{vendor?.user_id}
                                </span>
                                <span className="text-[9px] text-slate-400 flex items-center gap-1">
                                    <Calendar size={10} /> Joined{' '}
                                    {vendor?.created_at
                                        ? new Date(
                                              vendor.created_at,
                                          ).toLocaleDateString()
                                        : 'N/A'}
                                </span>
                            </div>
                        </div>
                    </div>
                </DialogHeader>

                {/* SIDE-BY-SIDE MAIN CONTENT */}
                <div className="flex-1 flex overflow-hidden bg-slate-50/30 dark:bg-transparent">
                    {/* LEFT SIDE: REFINED PERSONAL DETAILS */}
                    <div className="w-[42%] border-r border-slate-100 dark:border-slate-800 p-6 flex flex-col bg-slate-50/50">
                        <div className="mb-6">
                            <h2 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">
                                Vendor Information
                            </h2>
                            <p className="text-[10px] text-slate-500">
                                Primary contact and system identification.
                            </p>
                            <div className="h-0.5 w-8 bg-blue-500 rounded-full mt-2" />
                        </div>

                        {/* Clean Grid Layout */}
                        <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                            <DetailRow
                                label="Full Name"
                                value={`${vendor?.first_name} ${vendor?.last_name}`}
                                icon={<User size={12} />}
                            />
                            <DetailRow
                                label="Email Address"
                                value={vendor?.email}
                                icon={<Mail size={12} />}
                            />
                            <DetailRow
                                label="Contact Number"
                                value={vendor?.contact_number || '---'}
                                icon={<Phone size={12} />}
                            />
                            <DetailRow
                                label="User Access"
                                value={
                                    vendor?.role
                                        ? ROLE_LABELS[vendor.role]
                                        : 'Vendor'
                                }
                                icon={<ShieldCheck size={12} />}
                            />
                            <DetailRow
                                label="System ID"
                                value={`USRN-${vendor?.user_id}`}
                                icon={<Hash size={12} />}
                            />
                            <DetailRow
                                label="Assigned Role"
                                value={
                                    vendor?.role
                                        ? ROLE_LABELS[vendor.role]
                                        : 'Vendor'
                                }
                                icon={<Store size={12} />}
                            />
                            <DetailRow
                                label="Registration"
                                value={
                                    vendor?.created_at
                                        ? new Date(
                                              vendor.created_at,
                                          ).toLocaleDateString()
                                        : 'N/A'
                                }
                                icon={<Calendar size={12} />}
                            />
                            <DetailRow
                                label="Market Status"
                                value={
                                    vendor?.vendor?.approval_status || 'Pending'
                                }
                                icon={<ShieldCheck size={12} />}
                            />
                        </div>

                        {/* Approval Status Toggle */}
                        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
                            <div className="flex items-center justify-between">
                                <div className="flex flex-col">
                                    <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-1">
                                        Approval Status
                                    </h3>
                                    <p className="text-[10px] text-slate-500">
                                        Toggle vendor approval status
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Switch
                                        checked={
                                            vendor?.vendor?.approval_status ===
                                            'approved'
                                        }
                                        onCheckedChange={(checked) =>
                                            handleToggleApproval(
                                                vendor!,
                                                checked,
                                            )
                                        }
                                        className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-amber-500"
                                    />
                                    <Badge
                                        className={`text-[10px] font-bold ${
                                            vendor?.vendor?.approval_status ===
                                            'approved'
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900'
                                                : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900'
                                        }`}
                                        variant="outline"
                                    >
                                        {vendor?.vendor?.approval_status ||
                                            'N/A'}
                                    </Badge>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT SIDE: DOCUMENT PREVIEW */}
                    <div className="flex-1 p-2 flex flex-col bg-white dark:bg-slate-950">
                        <div className="flex justify-between items-center mb-3">
                            <div className="flex items-center gap-2">
                                <FileText size={14} className="text-blue-500" />
                                <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-widest">
                                    Letter of Intent
                                </h2>
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-7 text-[9px] font-bold px-3 bg-blue-400 text-white cursor-pointer hover:border-blue-400 border-1"
                                >
                                    <Download size={12} className="mr-1.5" />{' '}
                                    DOWNLOAD
                                </Button>
                            </div>
                        </div>

                        <div className="flex-1 bg-slate-50 dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-800 flex items-center justify-center p-4 overflow-hidden shadow-inner">
                            {vendor?.vendor?.letter_of_intent?.file_path ? (
                                <img
                                    src={`/storage/${vendor.vendor.letter_of_intent.file_path}`}
                                    className="h-full w-auto object-contain shadow-md rounded-sm bg-white"
                                    alt="Letter of Intent"
                                />
                            ) : (
                                <div className="text-center opacity-30">
                                    <ImageIcon
                                        size={32}
                                        className="mx-auto mb-2 text-slate-400"
                                    />
                                    <p className="text-[10px] font-bold uppercase tracking-tighter">
                                        No Document Uploaded
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

{
    /* Helper Component for the Detail Rows */
}
function DetailRow({
    label,
    value,
    icon,
}: {
    label: string;
    value?: string;
    icon: React.ReactNode;
}) {
    return (
        <div className="flex flex-col space-y-1 border-l-2 border-slate-200 pl-3 hover:border-blue-400 transition-colors group">
            <div className="flex items-center gap-1.5 text-slate-400 group-hover:text-blue-500 transition-colors">
                {icon}
                <span className="text-[8px] font-black uppercase tracking-wider">
                    {label}
                </span>
            </div>
            <span className="text-[12px] font-bold text-slate-700 dark:text-slate-200 leading-tight truncate">
                {value || '---'}
            </span>
        </div>
    );
}
