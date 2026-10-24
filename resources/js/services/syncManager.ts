import { secureFetch } from '@/lib/csrf';
import {
    getPendingOutboxItems,
    removeOutboxItem,
    resetSyncingItems,
    setMasterlistCache,
    updateOutboxItemStatus,
    type OutboxItem,
} from '@/services/offlineDb';

export interface SyncStats {
    total: number;
    synced: number;
    failed: number;
    inProgress: boolean;
    lastSyncedAt: Date | null;
}

let isSyncing = false;
let lastSyncedAt: Date | null = null;

/**
 * Trigger immediate batch sync of all queued outbox actions.
 */
export async function syncOutbox(): Promise<{
    total: number;
    synced: number;
    failed: number;
}> {
    if (isSyncing) {
        return { total: 0, synced: 0, failed: 0 };
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return { total: 0, synced: 0, failed: 0 };
    }

    try {
        const pendingItems = await getPendingOutboxItems();
        if (pendingItems.length === 0) {
            return { total: 0, synced: 0, failed: 0 };
        }

        isSyncing = true;
        window.dispatchEvent(
            new CustomEvent('meedo:sync-status', {
                detail: { inProgress: true, total: pendingItems.length, synced: 0, failed: 0 },
            })
        );

        // Mark items as syncing
        for (const item of pendingItems) {
            await updateOutboxItemStatus(item.client_uuid, 'syncing');
        }

        // Send payload in batches of 25 with dependency preservation
        const BATCH_SIZE = 25;
        let totalSynced = 0;
        let totalFailed = 0;
        const failedEntityKeys = new Set<string>();

        for (let i = 0; i < pendingItems.length; i += BATCH_SIZE) {
            const rawChunk = pendingItems.slice(i, i + BATCH_SIZE);
            const chunk: OutboxItem[] = [];

            for (const item of rawChunk) {
                if (item.entity_key && failedEntityKeys.has(item.entity_key)) {
                    // Dependent item failed earlier; revert back to pending to avoid out-of-order execution
                    await updateOutboxItemStatus(item.client_uuid, 'pending');
                    continue;
                }
                chunk.push(item);
            }

            if (chunk.length === 0) continue;

            const payload = {
                items: chunk.map((item) => ({
                    client_uuid: item.client_uuid,
                    action_type: item.action_type,
                    payload: item.payload,
                    client_timestamp: item.client_timestamp,
                    user_id: item.user_id,
                    entity_key: item.entity_key,
                })),
            };

            const response = await secureFetch('/api/v1/sync/batch', {
                method: 'POST',
                body: JSON.stringify(payload),
            });

            if (!response.ok && response.status !== 207) {
                const errorText = await response.text();
                for (const item of chunk) {
                    await updateOutboxItemStatus(item.client_uuid, 'failed', `Server error (${response.status}): ${errorText.substring(0, 100)}`);
                    totalFailed++;
                    if (item.entity_key) {
                        failedEntityKeys.add(item.entity_key);
                    }
                }
                continue;
            }

            const data = await response.json();
            const results: Array<{ client_uuid: string; status: string; error?: string }> = data.results || [];

            for (const res of results) {
                const matchingItem = chunk.find((it) => it.client_uuid === res.client_uuid);
                if (res.status === 'synced' || res.status === 'already_synced') {
                    await removeOutboxItem(res.client_uuid);
                    totalSynced++;
                } else if (res.status === 'conflict') {
                    await updateOutboxItemStatus(res.client_uuid, 'conflict', res.error || 'Server state conflict');
                    totalFailed++;
                    if (matchingItem?.entity_key) {
                        failedEntityKeys.add(matchingItem.entity_key);
                    }
                } else {
                    await updateOutboxItemStatus(res.client_uuid, 'failed', res.error || 'Sync failed');
                    totalFailed++;
                    if (matchingItem?.entity_key) {
                        failedEntityKeys.add(matchingItem.entity_key);
                    }
                }
            }
        }

        lastSyncedAt = new Date();

        window.dispatchEvent(
            new CustomEvent('meedo:sync-completed', {
                detail: { total: pendingItems.length, synced: totalSynced, failed: totalFailed, lastSyncedAt },
            })
        );

        return { total: pendingItems.length, synced: totalSynced, failed: totalFailed };
    } catch (error: any) {
        console.error('Failed to sync outbox queue:', error);
        await resetSyncingItems();
        return { total: 0, synced: 0, failed: 1 };
    } finally {
        await resetSyncingItems();
        isSyncing = false;
        window.dispatchEvent(
            new CustomEvent('meedo:sync-status', {
                detail: { inProgress: false, total: 0, synced: 0, failed: 0, lastSyncedAt },
            })
        );
    }
}

/**
 * Fetch and refresh the offline masterlist cache for the logged in user
 */
export async function refreshMasterlistCache(): Promise<boolean> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return false;
    }

    try {
        const response = await secureFetch('/api/v1/sync/masterlist');
        if (!response.ok) return false;

        const data = await response.json();
        await setMasterlistCache('masterlist', data);
        window.dispatchEvent(new CustomEvent('meedo:cache-updated', { detail: data }));
        return true;
    } catch (e) {
        console.warn('Could not refresh masterlist cache:', e);
        return false;
    }
}
