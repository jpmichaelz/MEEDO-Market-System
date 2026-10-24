/**
 * Offline Database Engine (IndexedDB)
 *
 * Provides persistent local browser storage for offline outbox queues and
 * pre-cached masterlist data for Revenue Collectors and Market Supervisors.
 */

export interface OutboxItem {
    client_uuid: string;
    action_type:
        | 'rcc_payment'
        | 'rcc_security_deposit'
        | 'supervisor_loi_approval'
        | 'supervisor_application_approval'
        | 'supervisor_ticket_status'
        | 'supervisor_termination_approval';
    title: string;
    subtitle?: string;
    payload: Record<string, any>;
    client_timestamp: string;
    status: 'pending' | 'syncing' | 'failed' | 'conflict' | 'needs_review';
    error_msg?: string;
    retry_count?: number;
    next_retry_at?: string;
    user_id?: number;
    entity_key?: string;
    seq?: number;
}

export interface MasterlistCacheItem<T = any> {
    key: string;
    data: T;
    updated_at: string;
}

const DB_NAME = 'meedo_offline_db';
const DB_VERSION = 1;
const STORE_OUTBOX = 'outbox';
const STORE_CACHE = 'masterlist_cache';

let dbPromise: Promise<IDBDatabase> | null = null;

function getDb(): Promise<IDBDatabase> {
    if (typeof window === 'undefined' || !window.indexedDB) {
        return Promise.reject(new Error('IndexedDB is not supported in this environment'));
    }

    if (!dbPromise) {
        dbPromise = new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onupgradeneeded = (event) => {
                const db = (event.target as IDBOpenDBRequest).result;

                // Outbox Store
                if (!db.objectStoreNames.contains(STORE_OUTBOX)) {
                    const outboxStore = db.createObjectStore(STORE_OUTBOX, {
                        keyPath: 'client_uuid',
                    });
                    outboxStore.createIndex('status', 'status', { unique: false });
                    outboxStore.createIndex('action_type', 'action_type', { unique: false });
                    outboxStore.createIndex('client_timestamp', 'client_timestamp', { unique: false });
                }

                // Masterlist Cache Store
                if (!db.objectStoreNames.contains(STORE_CACHE)) {
                    db.createObjectStore(STORE_CACHE, { keyPath: 'key' });
                }
            };

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    return dbPromise;
}

/**
 * Generate a random UUID v4 for deterministic client-side transaction tracking
 */
export function generateClientUuid(): string {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return 'offline-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
}

// ─── OUTBOX METHODS ────────────────────────────────────────────────────────────

export async function enqueueOutboxItem(
    item: Omit<OutboxItem, 'client_timestamp' | 'status' | 'retry_count'> & {
        client_timestamp?: string;
        status?: 'pending' | 'syncing' | 'failed' | 'conflict' | 'needs_review';
    }
): Promise<OutboxItem> {
    const db = await getDb();
    const fullItem: OutboxItem = {
        ...item,
        client_timestamp: item.client_timestamp || new Date().toISOString(),
        status: item.status || 'pending',
        retry_count: 0,
        seq: item.seq || Date.now(),
    };

    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_OUTBOX, 'readwrite');
        const store = tx.objectStore(STORE_OUTBOX);
        const req = store.put(fullItem);

        req.onsuccess = () => {
            window.dispatchEvent(new CustomEvent('meedo:outbox-updated'));
            resolve(fullItem);
        };
        req.onerror = () => reject(req.error);
    });
}

export async function getPendingOutboxItems(): Promise<OutboxItem[]> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_OUTBOX, 'readonly');
        const store = tx.objectStore(STORE_OUTBOX);
        const req = store.getAll();

        req.onsuccess = () => {
            const all = (req.result as OutboxItem[]) || [];
            const now = Date.now();
            all.sort((a, b) => (a.seq ?? 0) - (b.seq ?? 0) || new Date(a.client_timestamp).getTime() - new Date(b.client_timestamp).getTime());
            resolve(
                all.filter((i) => {
                    if (i.status === 'pending') return true;
                    if (i.status === 'failed') {
                        if (!i.next_retry_at) return true;
                        return new Date(i.next_retry_at).getTime() <= now;
                    }
                    return false;
                })
            );
        };
        req.onerror = () => reject(req.error);
    });
}

export async function resetSyncingItems(): Promise<number> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_OUTBOX, 'readwrite');
        const store = tx.objectStore(STORE_OUTBOX);
        const req = store.getAll();

        req.onsuccess = () => {
            const all = (req.result as OutboxItem[]) || [];
            let resetCount = 0;
            for (const item of all) {
                if (item.status === 'syncing') {
                    item.status = 'pending';
                    store.put(item);
                    resetCount++;
                }
            }
            if (resetCount > 0) {
                window.dispatchEvent(new CustomEvent('meedo:outbox-updated'));
            }
            resolve(resetCount);
        };
        req.onerror = () => reject(req.error);
    });
}

export async function getAllOutboxItems(): Promise<OutboxItem[]> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_OUTBOX, 'readonly');
        const store = tx.objectStore(STORE_OUTBOX);
        const req = store.getAll();

        req.onsuccess = () => {
            const all = (req.result as OutboxItem[]) || [];
            all.sort((a, b) => (b.seq ?? 0) - (a.seq ?? 0) || new Date(b.client_timestamp).getTime() - new Date(a.client_timestamp).getTime());
            resolve(all);
        };
        req.onerror = () => reject(req.error);
    });
}

export async function updateOutboxItemStatus(
    client_uuid: string,
    status: 'pending' | 'syncing' | 'failed' | 'conflict' | 'needs_review',
    error_msg?: string
): Promise<void> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_OUTBOX, 'readwrite');
        const store = tx.objectStore(STORE_OUTBOX);
        const getReq = store.get(client_uuid);

        getReq.onsuccess = () => {
            const item = getReq.result as OutboxItem | undefined;
            if (item) {
                if (status === 'failed') {
                    const nextCount = (item.retry_count || 0) + 1;
                    item.retry_count = nextCount;
                    if (nextCount >= 5) {
                        item.status = 'needs_review';
                        item.next_retry_at = undefined;
                    } else {
                        item.status = 'failed';
                        // Exponential backoff: min(2^retry * 30s, 15m)
                        const delayMs = Math.min(Math.pow(2, nextCount) * 30000, 15 * 60 * 1000);
                        item.next_retry_at = new Date(Date.now() + delayMs).toISOString();
                    }
                } else if (status === 'conflict') {
                    item.status = 'conflict';
                    item.next_retry_at = undefined;
                } else {
                    item.status = status;
                    if (status === 'pending') {
                        item.next_retry_at = undefined;
                    }
                }

                if (error_msg !== undefined) item.error_msg = error_msg;
                store.put(item);
            }
        };

        tx.oncomplete = () => {
            window.dispatchEvent(new CustomEvent('meedo:outbox-updated'));
            resolve();
        };
        tx.onerror = () => reject(tx.error);
    });
}

export async function removeOutboxItem(client_uuid: string): Promise<void> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_OUTBOX, 'readwrite');
        const store = tx.objectStore(STORE_OUTBOX);
        const req = store.delete(client_uuid);

        req.onsuccess = () => {
            window.dispatchEvent(new CustomEvent('meedo:outbox-updated'));
            resolve();
        };
        req.onerror = () => reject(req.error);
    });
}

export async function getOutboxCount(): Promise<number> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_OUTBOX, 'readonly');
        const store = tx.objectStore(STORE_OUTBOX);
        const req = store.count();

        req.onsuccess = () => resolve(req.result || 0);
        req.onerror = () => resolve(0);
    });
}

// ─── CACHE METHODS ────────────────────────────────────────────────────────────

export async function setMasterlistCache<T = any>(key: string, data: T): Promise<void> {
    const db = await getDb();
    const item: MasterlistCacheItem<T> = {
        key,
        data,
        updated_at: new Date().toISOString(),
    };

    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_CACHE, 'readwrite');
        const store = tx.objectStore(STORE_CACHE);
        const req = store.put(item);

        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
    });
}

export async function getMasterlistCache<T = any>(key: string): Promise<MasterlistCacheItem<T> | null> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_CACHE, 'readonly');
        const store = tx.objectStore(STORE_CACHE);
        const req = store.get(key);

        req.onsuccess = () => resolve((req.result as MasterlistCacheItem<T>) || null);
        req.onerror = () => resolve(null);
    });
}

export async function clearOfflineData(): Promise<void> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction([STORE_OUTBOX, STORE_CACHE], 'readwrite');
        tx.objectStore(STORE_OUTBOX).clear();
        tx.objectStore(STORE_CACHE).clear();
        tx.oncomplete = () => {
            window.dispatchEvent(new CustomEvent('meedo:outbox-updated'));
            resolve();
        };
        tx.onerror = () => reject(tx.error);
    });
}

