# Fix Plan: Rental Application Pending vs Stall Reserved (APP-0010 / GYM-25)

Branch: `fix-issue-in-rental`. Status: PLAN ONLY, awaiting approval.

## Correction to earlier audit

Earlier claim "submit reserves stall" was **wrong for the live flow**.

- `ApplicationProcessorService::createApplication` and `StallManagementService::reserveStall` have **zero callers** (dead code).
- Live submit = `Vendor/RentalApplication/StoreRentalApplicationController` (L152-247). It requires stall `available`, creates application `pending`, **never writes stall status**. Rule "pending must not reserve" already holds.
- Local DB: 0 reserved stalls, so bug not reproducible locally. Hosted data must be inspected (see Verification).

## Root cause

Stall is reserved legitimately by **another** application (approved, deposit hold: `StallRental.rental_status='pending'`) or by a stale/orphan state. Map then shows the **wrong applicant**:

1. `app/Services/StallService.php` L50-58: for reserved/occupied stalls picks latest application by `created_at` of **any status** (`orderByDesc('created_at')->unique('stall_id')`). Newest = pending APP-0010 -> shown as "Reserved Applicant" with "Approved -> Deposit Hold" stage.
2. Same flaw: `StallService::formatStallData` L397, `Http/Resources/StallResource.php` L25, `StallMappingController` L275, `Stall/CreateStallController` L99 use `rentalApplications->first()` (unfiltered `hasMany`, `Models/Stall.php` L56).
3. Approve of APP-0010 then fails by design: `Actions/ApproveRentalApplicationAndCreateTenancy` L45-69 throws `Stall X is currently reserved!` (stall reserved, no pending rental belonging to this app) or `...already has an active or pending rental with another vendor!`. Transaction rolls back; app stays `pending`, stall stays `reserved`. Correct behavior, bad UX.
4. Misleading success toast: screenshot shows `Application approved` alongside the error toast. Controller returns success only after action succeeds; so success toast is from another app/row, or frontend shows a generic toast on a 400/`back()->with('error')`. Needs frontend check (see Step 4).
5. Approve button is enabled for a pending app whose stall is held by someone else. No pre-check.

## Fix steps (smallest set)

### Step 1 - Show the real holder (backend)

Resolve the reservation holder deterministically. Add to `Stall` model (reuse, no new table):

```php
public function holderApplication() // hasOne
{
    return $this->hasOne(RentalApplication::class, 'stall_id', 'stall_id')
        ->where('application_status', 'approved')->latestOfMany('application_id');
}
```

Use it in `StallService` L50-58 (add `->where('application_status','approved')` for reserved/occupied stalls), `formatStallData` L397, `StallResource` L25, `StallMappingController` L275, `CreateStallController` L99. If no approved app exists for a reserved stall -> treat as orphan: show no applicant, status "Reserved (no holder)".

### Step 2 - Block approval of conflicting apps early

In `ViewRentalApplicationsController` payload, add `stall_blocked` + reason per pending application (stall status not `available` and no pending rental owned by this app). Frontend disables Approve and shows tooltip "Stall held by another vendor until <deposit due>". Keep the action guard as the backend source of truth.

### Step 3 - Orphan reserved stalls

- `Console/Commands/CleanupOrphanedStalls.php` L35-46 resets reserved stalls with NO applications at all. Extend: reserved stalls with no pending `StallRental` and no approved app -> `available`. Remove/guard L87-99 (forces `reserved` for any pending/under_review app; contradicts the rule and can recreate this bug). Confirm whether it is scheduled (`routes/console.php` grep found no reference; check `bootstrap/app.php` / server cron).
- Delete dead reserve-on-submit code (`createApplication` L37-48 reserve writes, `reserveStall`) only if confirmed unused; otherwise leave.

### Step 4 - Toast correctness (frontend)

Inspect the approve handler in the Market Supervisor rental-applications React page (find via `ApproveRentalApplicationController` route `PATCH /market-supervisor/rental-applications/{id}/approve`). Ensure success toast only on `flash.success`/2xx `success:true`; show `flash.error` otherwise and do not optimistically mark Approved.

### Step 5 - Data repair for hosted DB (one-time, after backup)

Reserved stalls without a pending `StallRental` and without an approved application -> set `available`. GYM-25 only if verification shows no holder.

## Verification

Hosted DB queries (read-only first):

```sql
SELECT a.application_id,a.application_status,a.stall_id FROM rental_applications a WHERE a.stall_id=(SELECT stall_id FROM stalls WHERE stall_number='GYM-25');
SELECT rental_id,vendor_id,application_id,rental_status,security_deposit_due_at FROM stall_rentals WHERE stall_id=(SELECT stall_id FROM stalls WHERE stall_number='GYM-25');
SELECT status FROM stalls WHERE stall_number='GYM-25';
```

Outcomes: (a) another approved app + pending rental = legit hold -> Steps 1,2 fix UI. (b) no holder -> orphan -> Steps 3,5.
Check `storage/logs/laravel.log` for `APPROVAL BLOCKED` and `Error approving rental application`.

Tests (`tests/Feature/RentalApplicationLifecycleTest.php`, Pest):

- submit leaves stall `available`.
- stall held by approved app A + pending app B: map shows A as holder; approving B fails, B stays pending, no rows changed.
- approve app on available stall -> app approved, pending StallRental, stall reserved.
- orphan reserved stall resets to available by cleanup.

## Out of scope

Deposit payment/occupancy flow, walk-in flow, raffle logic.
