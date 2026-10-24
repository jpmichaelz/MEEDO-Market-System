# Offline Features: Flow & Logic

Scope: RCC payments + Market Supervisor actions queued offline, synced on reconnect.
Source: code read only (not runtime-tested).

## 1. Components

| Layer | File | Role |
|---|---|---|
| Local DB | `resources/js/services/offlineDb.ts` | IndexedDB `meedo_offline_db`: stores `outbox`, `masterlist_cache` |
| Sync engine | `resources/js/services/syncManager.ts` | `syncOutbox()`, `refreshMasterlistCache()` |
| React hook | `resources/js/hooks/useSyncManager.ts` | Auto-sync on online, exposes count/status/`syncNow` |
| UI | `components/OfflineSyncBadge.tsx` (in `nav-user.tsx`) | Outbox dialog, pending count, per-item remove |
| API | `app/Http/Controllers/Api/OfflineSyncController.php` | `POST /api/v1/sync/batch`, `GET /api/v1/sync/masterlist` |
| Validation | `app/Http/Requests/Offline/BatchSyncRequest.php` | Validates batch |
| Server logic | `app/Services/OfflineSyncService.php` | Idempotent processing + handlers |
| Audit | `OfflineSyncLog` model | One row per `client_uuid` |
| PWA | `vite.config.ts` (VitePWA) | Service worker, asset caching |

## 2. Outbox item

`client_uuid`, `action_type`, `title`, `subtitle`, `payload`, `client_timestamp`, `status` (`pending|syncing|failed`), `error_msg`, `retry_count`.

Action types: `rcc_payment`, `supervisor_loi_approval`, `supervisor_application_approval`, `supervisor_ticket_status`, `supervisor_termination_approval`.

Queue callers (14): `useRecordPaymentFlow`, `ProcessSecurityDepositModal`, supervisor Rental-applications, Manage-vendors (Approval/Reject handlers), Maintenance, Contract-terminations dialog.

## 3. End-to-end: offline payment (RCC)

1. RCC submits Process Payment form -> `useRecordPaymentFlow` (line ~128).
2. Offline detection: `!isOnline || !navigator.onLine` -> queue directly.
   Online path uses `router.post(RecordPaymentController)`; on `onError` with network error (or `navigator.onLine` false) or a thrown exception -> queue as fallback.
3. `saveToOfflineQueue()`:
   - `client_uuid = data.idempotency_key || generateClientUuid()`
   - fallback ref `OFF-YYYYMMDD-XXXX` (used as `payment_tracking_number`; `or_number` stays `null` unless user typed one)
   - `enqueueOutboxItem(...)` -> IndexedDB, emits `meedo:outbox-updated`
4. UI shows an optimistic payment (balance/status/advance computed locally) + success modal with `isOfflineQueued: true`. Receipt number shown is the `OFF-...` reference, not an official OR.
5. Reconnect -> `useSyncManager` effect (`isOnline` true) -> `syncOutbox()` + `refreshMasterlistCache()`.
6. `syncOutbox()`:
   - skips if already syncing or offline
   - loads items with status `pending` OR `failed`, sorted oldest first
   - marks each `syncing`
   - POSTs in chunks of 25 to `/api/v1/sync/batch`
   - result `synced|already_synced` -> remove from outbox
   - other -> `failed` + error, `retry_count++`
   - HTTP error (non-2xx, non-207) -> whole chunk marked `failed`
   - emits `meedo:sync-status` / `meedo:sync-completed`
7. Server `OfflineSyncService::processBatch` -> `processItem` per item:
   - missing `client_uuid`/`action_type` -> failed
   - existing log with `processed` -> return `already_synced` (idempotency)
   - `DB::transaction` -> `match(action_type)` handler
   - `handleRccPayment`: needs `rental_id`, `amount > 0`; calls `RecordRentalPayment::execute(... idempotencyKey: client_uuid, orNumber: payload.or_number)` (server assigns next OR when null); returns payment id, OR number, vendor, stall.
   - writes `OfflineSyncLog` (`processed` or `failed` + message). One failure does not abort the batch.

## 4. Masterlist cache

`GET /api/v1/sync/masterlist` (outstanding bills, next OR number, etc.) -> `setMasterlistCache('masterlist', data)` -> emits `meedo:cache-updated`. Refreshed on every reconnect and manually via `refreshCache`.

## 5. Retry behaviour (answer to prior question)

- Failed items ARE retried automatically: every `syncOutbox()` run picks `pending` + `failed`. Triggers: reconnect, "Sync now", hook mount while online.
- No backoff, no max retry cap (`retry_count` only recorded). Permanent failures (e.g. deleted rental) retry forever until user removes them in the badge dialog.

## 6. Gaps / risks

1. **Stuck `syncing` items:** items are set `syncing` before the request. If tab closes / network drops mid-sync (fetch throws -> outer catch), status stays `syncing`; `getPendingOutboxItems` excludes `syncing`, so they are never retried. Fix: reset `syncing` -> `pending` on startup and in the catch block.
2. **Network throw in `syncOutbox`:** returns `{failed:1}` but does not revert the items marked `syncing` (same cause as #1).
3. **Optimistic receipt shows `OFF-...` ref**, but real OR number is assigned server-side after sync; user may print a non-official reference.
4. **Stale offline math:** optimistic balance computed from cached row; can diverge from server (multiple clerks / bills changed).
5. **No retry cap/backoff** (see 5).
6. **PWA:** `navigateFallback: null`, page HTML not cached; only pages/JS already visited work offline.
7. **Tests:** only `tests/Feature/OfflineSync/OfflineSyncTest.php` (batch endpoint); `handleRccPayment` and frontend sync have no direct tests.

## 6a. Suggested fixes (not applied)

- `syncOutbox`: in `catch`, mark chunk items back to `pending`; on app load, reset all `syncing` to `pending`.
- Add max retries (e.g. 5) -> stop auto-retry, require manual action.
- Label offline receipts clearly "Pending official receipt".
