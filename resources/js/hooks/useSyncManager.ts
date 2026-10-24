import { useCallback, useEffect, useState } from 'react';
import { useConnectionState } from '@/hooks/useOnlineStatus';
import {
    getAllOutboxItems,
    getOutboxCount,
    resetSyncingItems,
    type OutboxItem,
} from '@/services/offlineDb';
import {
    refreshMasterlistCache,
    syncOutbox,
} from '@/services/syncManager';

export interface UseSyncManagerReturn {
    pendingCount: number;
    isSyncing: boolean;
    lastSyncedAt: Date | null;
    outboxItems: OutboxItem[];
    syncNow: () => Promise<void>;
    refreshCache: () => Promise<void>;
}

export function useSyncManager(): UseSyncManagerReturn {
    const { isOnline } = useConnectionState();
    const [pendingCount, setPendingCount] = useState<number>(0);
    const [isSyncing, setIsSyncing] = useState<boolean>(false);
    const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
    const [outboxItems, setOutboxItems] = useState<OutboxItem[]>([]);

    const loadOutboxState = useCallback(async () => {
        try {
            const count = await getOutboxCount();
            setPendingCount(count);
            const items = await getAllOutboxItems();
            setOutboxItems(items);
        } catch (e) {
            console.error('Failed to load outbox state:', e);
        }
    }, []);

    // Initial load and listen for outbox mutations
    useEffect(() => {
        resetSyncingItems().finally(() => {
            loadOutboxState();
        });

        const handleOutboxUpdated = () => {
            loadOutboxState();
        };

        const handleSyncStatus = (e: Event) => {
            const custom = e as CustomEvent;
            setIsSyncing(Boolean(custom.detail?.inProgress));
            if (custom.detail?.lastSyncedAt) {
                setLastSyncedAt(custom.detail.lastSyncedAt);
            }
        };

        const handleSyncCompleted = (e: Event) => {
            const custom = e as CustomEvent;
            setIsSyncing(false);
            if (custom.detail?.lastSyncedAt) {
                setLastSyncedAt(custom.detail.lastSyncedAt);
            }
            loadOutboxState();
        };

        window.addEventListener('meedo:outbox-updated', handleOutboxUpdated);
        window.addEventListener('meedo:sync-status', handleSyncStatus);
        window.addEventListener('meedo:sync-completed', handleSyncCompleted);

        return () => {
            window.removeEventListener('meedo:outbox-updated', handleOutboxUpdated);
            window.removeEventListener('meedo:sync-status', handleSyncStatus);
            window.removeEventListener('meedo:sync-completed', handleSyncCompleted);
        };
    }, [loadOutboxState]);

    // Auto-sync whenever online status becomes true
    useEffect(() => {
        if (isOnline) {
            syncOutbox().then(() => {
                loadOutboxState();
            });
            refreshMasterlistCache();
        }
    }, [isOnline, loadOutboxState]);

    const handleSyncNow = useCallback(async () => {
        if (!isOnline) return;
        setIsSyncing(true);
        await syncOutbox();
        await loadOutboxState();
    }, [isOnline, loadOutboxState]);

    const handleRefreshCache = useCallback(async () => {
        if (!isOnline) return;
        await refreshMasterlistCache();
    }, [isOnline]);

    return {
        pendingCount,
        isSyncing,
        lastSyncedAt,
        outboxItems,
        syncNow: handleSyncNow,
        refreshCache: handleRefreshCache,
    };
}
