# Offline Enhancement: Plan Review & Solutions

Branch: `enhance-offlinefeat`. Based on reading code (codegraph + targeted reads). Not runtime-tested.
Companion doc: `docs/offline-features.md` (current behaviour).

## A. Review of the proposed 5-phase plan

Order is right: sync-engine safety first, then data layer, then actions, navigation, polish.

### Confirmed by code
- `syncing` items are never retried (`getPendingOutboxItems` returns only `pending|failed`; `syncOutbox` marks `syncing` before the request and does not revert in `catch`).
- `failed` items retry forever (no cap/backoff).
- Payments already have server guards in `RecordRentalPayment`: rental must be `active`, `idempotency_key` duplicate rejected, OR number uniqueness checked. These guards `throw`, so a conflict is currently reported as plain `failed` and retried forever.

### New findings (not in the plan)
1. **No per-action authorization.** `BatchSyncRequest::authorize()` allows any staff role. `processItem()` never checks role vs `action_type`. An RCC user can submit `supervisor_termination_approval`.
2. **Supervisor handlers have no state guards:**
   - `handleSupervisorTerminationApproval` terminates any rental and frees the stall, even if no termination was requested.
   - `handleSupervisorApplicationApproval` does not check the application is still pending (the shared action only checks stall status).
   - `handleSupervisorTicketStatus` accepts any status string, any ticket state.
   - `handleSupervisorLoiApproval` does not check current LOI status.
3. **Security deposit is queued as `rcc_payment`** (`ProcessSecurityDepositModal.tsx:138`, ref `DEP-OFF-...`). On sync it goes through `handleRccPayment` -> `RecordRentalPayment::execute` (monthly rent logic), not `RecordSecurityDeposit`. Likely wrong accounting / rejected for non-active tenancy. Needs its own action type (`rcc_security_deposit`) and handler.
4. **Batch failure granularity:** HTTP error marks the whole 25-item chunk failed (`syncManager.ts`).
5. **Ordering** relies on client clock (`client_timestamp`); wrong device clock reorders actions.
6. **Shared device:** IndexedDB (outbox + masterlist) is not cleared on logout/user switch; next user can see/sync previous user's data.
7. **Service worker caching** of Inertia: HTML and JSON (`X-Inertia`) share a URL; and `autoUpdate` can swap scripts under an open page.

### Comments on the plan items
| Plan item | Verdict |
|---|---|
| Reset syncing -> pending | Do. Both app load and `catch`. |
| Max retries 5 + backoff | Do. Use `retry_count` (already stored); add `next_retry_at`. |
| `conflict` result, no auto-retry | Do, but handlers need real guards first (item 2). |
| `user_id` in outbox + Gate at sync | Do, but make it a per-`action_type` role map in `processItem`, plus `user_id` must equal the authenticated user. |
| Stop chunk on dependent failure | Needs a dependency key (see B5); otherwise stops unrelated items. |
| Per-entity stores + `useOfflineData` | Good. Add `fetched_at`, stale banner, clear on logout. |
| Phase 3 actions | Good. Gate each action on its server guard + Pest test. |
| Workbox NetworkFirst + Inertia cache | Good. Key Inertia requests separately; plan cache versioning. |

## B. Solutions (what we will do)

### Phase 1 - Sync engine and server safety (first)
1. **Stuck `syncing`**
   - `offlineDb.ts`: add `resetSyncingItems()` (status `syncing` -> `pending`).
   - Call it on app load (`useSyncManager` mount) and in `syncOutbox` `catch`/`finally` for unsent chunks.
2. **Retry cap + backoff**
   - Add `next_retry_at` to `OutboxItem`; delay = `min(2^retry_count * 30s, 15min)`.
   - `getPendingOutboxItems` skips items not yet due.
   - After 5 failures set status `needs_review` (new status); only manual "Retry" in `OfflineSyncBadge` resets it.
3. **Conflict result**
   - Server: new `OfflineConflictException`; `processItem` catches it first -> returns `{status:'conflict', error}` and logs `OfflineSyncLog.status = 'conflict'`.
   - Client: `conflict` -> status `conflict`, never auto-retried, shown with "Review / Discard" in the badge dialog.
   - Convert payment guards: rental not active, OR number taken -> `conflict` (money flagged for manual review, never dropped).
4. **Authorization**
   - `OfflineSyncService`: `ACTION_ROLES = ['rcc_payment' => ['revenue_clerk_collector'], 'supervisor_*' => ['market_supervisor'], ...]`; reject with `failed: Not permitted` before dispatch. Head/admin per business rule.
   - Outbox item gets `user_id`; server rejects if it differs from `Auth::id()` (prevents a different user syncing leftover items).
5. **Dependency-aware chunking**
   - Add `entity_key` to outbox items (e.g. `rental:123`). In `syncOutbox`, if an item for an `entity_key` fails/conflicts, skip later items with the same key in that run (mark them `pending`, not failed).
6. **Handler state guards** (return `conflict` when violated)
   - Application: must be `pending`.
   - Termination: `termination_requested` must be true (approve/reject).
   - Ticket: status must be a valid transition; validate enum.
   - LOI: LOI must be in a pending state.
7. **Security deposit**
   - New action type `rcc_security_deposit` -> handler calling `RecordSecurityDeposit` action; update `ProcessSecurityDepositModal.tsx` to use it.
8. **Ordering**: add local monotonic `seq` to outbox; sort by `seq`, use `client_timestamp` only for audit.
9. **Per-item errors**: on HTTP 422/5xx for a chunk, retry items individually (or bisect) so one bad item does not fail 24 good ones.
10. **Logout hygiene**: clear `outbox`-owner mismatches and `masterlist_cache` on logout; scope outbox by `user_id`.

### Phase 2 - Offline data layer
- New stores: `rentals` (with bills), `rental_applications` (pending), `lois`, `maintenance_tickets`, `termination_requests`, each with `fetched_at`.
- Extend `GET /api/v1/sync/masterlist` (or add `/sync/{entity}`) scoped by role; refresh at login + reconnect.
- `useOfflineData(store, props)`: online -> use Inertia props + write-through to IndexedDB; offline -> read IndexedDB; show "Offline data as of <time>".

### Phase 3 - Core actions (one at a time, each: server guard + Pest test + manual test)
1. Record payment (change form data source to IndexedDB).
2. Rental application approval (+ "Approved (waiting for sync)" badge, `pending_sync` flag, conflict handling).
3. Security deposit (needs item 7 above).
4. LOI approval/reject.
5. Maintenance ticket status, termination approval.

### Phase 4 - Navigation
- Workbox: `NetworkFirst` for navigations; separate cache for `X-Inertia` requests (custom cache key incl. header).
- Warm-up prefetch of offline-enabled routes after login.
- Offline fallback page for uncached routes.
- Versioned caches; prompt user to reload on new build instead of silent swap.

### Phase 5 - Polish and tests
- "Pending official receipt" label on `OFF-` / `DEP-OFF-` receipts.
- Pest: `handleRccPayment` (success, inactive rental, duplicate OR, idempotency), each supervisor handler (success + conflict), authorization map, retry/needs-review flow, batch bisect.
- Manual: DevTools Offline -> record payment + approve -> close tab mid-sync -> reopen -> verify nothing stuck/duplicated; two clerks same OR; terminated rental conflict.

## C. Stays online-only (document as accepted limitations in capstone)
- File uploads (walk-in documents).
- Post-approval steps: clearance, permit, new bills.
- Flows relying on real-time data from other users.
- First visit to a page never loaded online.

## D. Suggested commit sequence
1. `fix(offline): reset stuck syncing items + retry cap/backoff`
2. `feat(offline): server conflict status + action-role authorization`
3. `fix(offline): handler state guards + security deposit action type`
4. `feat(offline): entity stores + useOfflineData`
5. Per-action offline commits (each with tests)
6. `feat(pwa): navigation caching + fallback`
