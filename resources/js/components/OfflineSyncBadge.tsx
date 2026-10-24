import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useConnectionState } from '@/hooks/useOnlineStatus';
import { useSyncManager } from '@/hooks/useSyncManager';
import { removeOutboxItem, updateOutboxItemStatus } from '@/services/offlineDb';
import { motion } from 'framer-motion';
import {
    AlertCircle,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Cloud,
    CloudOff,
    Loader2,
    RefreshCw,
    RotateCcw,
    ShieldAlert,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';

export function OfflineSyncBadge() {
    const { isOnline } = useConnectionState();
    const { pendingCount, isSyncing, outboxItems, syncNow, lastSyncedAt } =
        useSyncManager();
    const [isOpen, setIsOpen] = useState(false);

    if (pendingCount === 0 && isOnline && !isSyncing) {
        return null;
    }

    const formatTime = (isoString: string) => {
        try {
            return new Date(isoString).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
            });
        } catch {
            return isoString;
        }
    };

    return (
        <>
            <motion.button
                type="button"
                onClick={() => setIsOpen(true)}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border shadow-sm transition-all select-none cursor-pointer ${
                    !isOnline
                        ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800'
                        : isSyncing
                          ? 'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800'
                          : pendingCount > 0
                            ? 'bg-orange-100 text-orange-900 border-orange-300 dark:bg-orange-950/60 dark:text-orange-200 dark:border-orange-800'
                            : 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800'
                }`}
                title="View Offline Outbox"
            >
                {isSyncing ? (
                    <Loader2 className="size-3.5 animate-spin text-sky-600 dark:text-sky-400" />
                ) : !isOnline ? (
                    <CloudOff className="size-3.5 text-amber-600 dark:text-amber-400" />
                ) : (
                    <Cloud className="size-3.5 text-orange-600 dark:text-orange-400" />
                )}

                <span>
                    {isSyncing
                        ? 'Syncing...'
                        : !isOnline
                          ? `${pendingCount} Offline`
                          : `${pendingCount} Pending`}
                </span>

                {pendingCount > 0 && !isSyncing && (
                    <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500" />
                    </span>
                )}
            </motion.button>

            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="max-w-md p-6">
                    <DialogHeader>
                        <div className="flex items-center justify-between pr-6">
                            <DialogTitle className="text-lg font-bold flex items-center gap-2">
                                {isOnline ? (
                                    <Cloud className="size-5 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                    <CloudOff className="size-5 text-amber-600 dark:text-amber-400" />
                                )}
                                Offline Outbox Queue
                            </DialogTitle>
                        </div>
                        <DialogDescription className="text-xs text-muted-foreground">
                            {isOnline
                                ? 'Transactions stored locally and queued for cloud synchronization.'
                                : 'You are currently offline. Actions will be saved safely here until internet is restored.'}
                        </DialogDescription>
                    </DialogHeader>

                    {/* Status summary */}
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/60 text-xs">
                        <div>
                            <span className="font-semibold text-foreground">
                                Status:
                            </span>{' '}
                            {isOnline ? (
                                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                    Connected
                                </span>
                            ) : (
                                <span className="text-amber-600 dark:text-amber-400 font-medium">
                                    Offline
                                </span>
                            )}
                        </div>
                        {lastSyncedAt && (
                            <div className="text-muted-foreground">
                                Last sync: {lastSyncedAt.toLocaleTimeString()}
                            </div>
                        )}
                    </div>

                    {/* Item list */}
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                        {outboxItems.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">
                                <CheckCircle2 className="size-10 mx-auto text-emerald-500/50 mb-2" />
                                <p className="text-sm font-medium">
                                    Outbox is empty
                                </p>
                                <p className="text-xs">
                                    All offline transactions are up to date.
                                </p>
                            </div>
                        ) : (
                            outboxItems.map((item) => (
                                <div
                                    key={item.client_uuid}
                                    className="p-3 rounded-lg border bg-card text-card-foreground flex items-start justify-between gap-3 text-xs"
                                >
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-1.5 font-semibold text-foreground">
                                            {item.status === 'syncing' ? (
                                                <Loader2 className="size-3 animate-spin text-sky-500" />
                                            ) : item.status === 'conflict' ? (
                                                <ShieldAlert className="size-3 text-red-600 dark:text-red-400" />
                                            ) : item.status ===
                                              'needs_review' ? (
                                                <AlertTriangle className="size-3 text-amber-500" />
                                            ) : item.status === 'failed' ? (
                                                <AlertCircle className="size-3 text-red-500" />
                                            ) : (
                                                <Clock className="size-3 text-amber-500" />
                                            )}
                                            <span className="truncate">
                                                {item.title || item.action_type}
                                            </span>
                                            {item.status === 'conflict' && (
                                                <span className="px-1.5 py-0.5 rounded text-[10px] bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300 font-bold">
                                                    Conflict
                                                </span>
                                            )}
                                            {item.status === 'needs_review' && (
                                                <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 font-bold">
                                                    Needs Review
                                                </span>
                                            )}
                                        </div>
                                        {item.subtitle && (
                                            <p className="text-muted-foreground mt-0.5 truncate">
                                                {item.subtitle}
                                            </p>
                                        )}
                                        {item.error_msg && (
                                            <p className="text-red-500 font-medium text-[11px] mt-1">
                                                {item.error_msg}
                                            </p>
                                        )}
                                        <p className="text-[10px] text-muted-foreground/75 mt-1">
                                            Recorded:{' '}
                                            {formatTime(item.client_timestamp)}
                                            {item.retry_count
                                                ? ` • Retries: ${item.retry_count}`
                                                : ''}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-1">
                                        {(item.status === 'failed' ||
                                            item.status === 'needs_review' ||
                                            item.status === 'conflict') && (
                                            <button
                                                type="button"
                                                onClick={async () => {
                                                    await updateOutboxItemStatus(
                                                        item.client_uuid,
                                                        'pending',
                                                    );
                                                    syncNow();
                                                }}
                                                className="text-muted-foreground hover:text-foreground p-1 rounded transition-colors"
                                                title="Retry sync now"
                                            >
                                                <RotateCcw className="size-3.5" />
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={async () => {
                                                await removeOutboxItem(
                                                    item.client_uuid,
                                                );
                                            }}
                                            className="text-muted-foreground hover:text-red-600 p-1 rounded transition-colors"
                                            title="Discard item"
                                        >
                                            <Trash2 className="size-3.5" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center justify-end gap-2 pt-2 border-t">
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium border bg-background hover:bg-muted transition-colors"
                        >
                            Close
                        </button>
                        <button
                            type="button"
                            disabled={
                                !isOnline || isSyncing || pendingCount === 0
                            }
                            onClick={() => syncNow()}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 flex items-center gap-1.5 transition-colors"
                        >
                            {isSyncing ? (
                                <>
                                    <Loader2 className="size-3.5 animate-spin" />
                                    Syncing...
                                </>
                            ) : (
                                <>
                                    <RefreshCw className="size-3.5" />
                                    Sync Now
                                </>
                            )}
                        </button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
