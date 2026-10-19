# Walk-In Vendor Registration & Bulk Import Enhancement Plan

**Branch:** `enhance-bulkimport`  
**System:** MEEDO Market System (Municipal Economic Enterprise Development Office - Balingasag)  
**Stack:** Laravel 12 · React 19 · Inertia.js v2 · TypeScript · Tailwind CSS v4 · PostgreSQL/MySQL

---

## 📌 Executive Summary

The Walk-in Vendor Registration and Bulk Import feature enables the Market Supervisor to onboard on-site vendors and bulk-import legacy or roster spreadsheets into the system. While functional in basic happy-path scenarios, the current implementation exhibits critical architectural vulnerabilities (stale stall double-booking, session cookie overflow, synchronous execution timeouts) and severe friction in real-world municipal field operations (elderly vendors lacking email, credentials not distributed, unrecoverable partial validation errors, and 7-day digital LOI deadlocks).

This enhancement plan outlines a structured, 4-phase refactoring roadmap to harden data integrity, modernize the staging pipeline, and align system workflows with local public market operations.

---

## 🗺️ Roadmap & Phase Overview

```
[x] Phase 1: Immediate Critical Bugs & Data Integrity Fixes (Completed)
  ├── [x] 1.1 Atomic Stall Reservation & Race Condition Prevention
  ├── [x] 1.2 Philippine Mobile Number Sanitization & Regex Resilience
  ├── [x] 1.3 Lease Contract Duration & total_amount Calculation
  └── [x] 1.4 Purge Orphaned / Dead Code (WalkinDupCheckerController)

[x] Phase 2: Municipal Field Operations & Real-World Alignment (Completed)
  ├── [x] 2.1 Missing Email Handling & Username-First Authentication
  ├── [x] 2.2 Post-Import Credential Distribution (Printable Slips & CSV)
  └── [x] 2.3 Physical LOI Verification Option (Bypass 7-Day Deadlock)

[x] Phase 3: Robust 2-Phase Staging & Error Remediation (Completed)
  ├── [x] 3.1 Token-Based Cache Staging (Replacing Cookie Session Payload)
  ├── [x] 3.2 "Download Failed Rows" CSV Remediation Export
  └── [x] 3.3 Optimized Username Hash-Map Lookup for Scalability

[x] Phase 4: Audit Trails, Batch Management & Pest Test Coverage (Completed)
  ├── [x] 4.1 Consolidated Activity Logging & Unified Batch Timestamp
  ├── [x] 4.2 Batch Rollback / Undo Capability with Payment Safety Guard
  └── [x] 4.3 Automated Pest 4 Feature & Unit Test Suite (11/11 Passing)
```

---

## 📋 Phase 1: Immediate Critical Bugs & Data Integrity Fixes

### 1.1 Atomic Stall Reservation & Concurrency Lock

- **Problem**:
    - `WalkInController::import()` checks stall status during spreadsheet parsing.
    - `WalkInController::confirmImport()` executes minutes or hours later and creates rental records without re-verifying stall status.
    - If a stall is reserved, rented, or assigned via online applicant in the interim, `confirmImport()` double-books the stall and overwrites its status.
- **Implementation**:
    - In `confirmImport()`, wrap each stall assignment with Eloquent pessimistic locking:

        ```php
        $stall = Stall::where('stall_id', $row['stall_id'])
            ->lockForUpdate()
            ->first();

        if (! $stall || in_array($stall->status, ['occupied', 'reserved'])) {
            $skippedStalls[] = [
                'stall_id' => $row['stall_id'],
                'vendor' => $row['first_name'] . ' ' . $row['last_name'],
                'reason' => 'Stall became occupied or reserved prior to confirmation.',
            ];
            // Create vendor without stall assignment or mark for supervisor review
            continue;
        }
        ```

- **Files Modified**:
    - `app/Http/Controllers/MarketSupervisor/VendorManagement/WalkIn/WalkInController.php`

---

### 1.2 Philippine Mobile Number Sanitization

- **Problem**:
    - Excel automatically strips leading zeroes from phone numbers (`09171234567` becomes `9171234567`) or exports float scientific notation (`9.17E+09`).
    - Current controller does not sanitize inputs and defaults missing/invalid values to `'00000000000'`.
- **Implementation**:
    - Create a robust sanitization helper:

        ```php
        protected function sanitizePhilippinePhone(?string $input): ?string
        {
            if (empty($input)) return null;

            // Remove spaces, hyphens, parentheses, plus signs
            $cleaned = preg_replace('/[^0-9]/', '', $input);

            // Handle scientific notation string conversions if any
            if (str_contains(strtoupper((string) $input), 'E+')) {
                $cleaned = sprintf('%.0f', (float) $input);
            }

            // 639XXXXXXXXX -> 09XXXXXXXXX
            if (str_starts_with($cleaned, '63') && strlen($cleaned) === 12) {
                $cleaned = '0' . substr($cleaned, 2);
            }

            // 9XXXXXXXXX (10 digits, stripped leading zero) -> 09XXXXXXXXX
            if (strlen($cleaned) === 10 && str_starts_with($cleaned, '9')) {
                $cleaned = '0' . $cleaned;
            }

            return preg_match('/^09[0-9]{9}$/', $cleaned) ? $cleaned : null;
        }
        ```

- **Files Modified**:
    - `app/Http/Controllers/MarketSupervisor/VendorManagement/WalkIn/WalkInController.php`

---

### 1.3 Lease Contract Duration & `total_amount` Calculation

- **Problem**:
    - Line 377 in `WalkInController.php` sets:
      `'total_amount' => $stall->rental_rate`
      regardless of contract duration. For a 1-year contract, `total_amount` is incorrectly set to 1 month's rate.
- **Implementation**:
    - Calculate actual month span between `rental_start_date` and `rental_end_date`:

        ```php
        $start = ! empty($row['rental_start_date']) ? Carbon::parse($row['rental_start_date']) : now();
        $end = ! empty($row['rental_end_date']) ? Carbon::parse($row['rental_end_date']) : now()->addYear();

        $months = max(1, $start->diffInMonths($end));
        $totalAmount = $stall->rental_rate * $months;
        ```

- **Files Modified**:
    - `app/Http/Controllers/MarketSupervisor/VendorManagement/WalkIn/WalkInController.php`

---

### 1.4 Purge Dead & Orphaned Code

- **Problem**:
    - `WalkinDupCheckerController.php` is unrouted in `routes/web.php` and contains obsolete logic.
    - `WalkInVendorsImport.php` is an empty stub without contracts.
- **Implementation**:
    - Delete `app/Http/Controllers/MarketSupervisor/VendorManagement/WalkIn/WalkinDupCheckerController.php`.
    - Implement proper Maatwebsite Excel concerns in `WalkInVendorsImport.php` or cleanly integrate parser.

---

## 👥 Phase 2: Municipal Field Operations & Real-World Alignment

### 2.1 Missing Email Handling & Fallback Identifiers

- **Field Reality**:
    - Elderly and informal market vendors in Balingasag often do not have personal email addresses.
    - Strict validation forces supervisors to invent fake emails (`fake1@gmail.com`).
- **Implementation**:
    - If email is empty in spreadsheet:
        - Automatically generate a deterministic internal system email:
          `vendor_{username}@balingasag-market.local` or make email nullable on `vendors` table if permitted by schema.
        - Set `email_verified_at = now()`.
        - Allow vendors to authenticate using their unique `username` or `contact_number`.
- **Files Modified**:
    - `app/Http/Controllers/MarketSupervisor/VendorManagement/WalkIn/WalkInController.php`
    - `app/Models/Vendor.php`

---

### 2.2 Post-Import Credential Distribution (Printable Slips & CSV)

- **Field Reality**:
    - Currently, passwords are auto-set to `password12345`, but neither vendor nor supervisor receives a consolidated record.
- **Implementation**:
    - Upon successful import confirmation, generate an exportable batch credential dataset:
        - **Printable Slips (HTML/PDF View)**: Printable 4-per-page or grid of vendor claim cards containing:
            - Vendor Full Name
            - Assigned Stall # & Section
            - Username & Temporary Default Password
            - QR Code for stall pass / attendance verification
            - MEEDO Office Contact Information
        - **CSV Download**: `[vendor_id, full_name, stall_number, username, default_password, contact_number]`
    - Supervisor downloads/prints slips to physically distribute to walk-in vendors.
- **Files Modified / Created**:
    - `app/Http/Controllers/MarketSupervisor/VendorManagement/WalkIn/WalkInController.php`
    - `resources/js/pages/Market-Supervisor/Manage-vendors/Dialogs/ImportResultDialog.tsx`
    - `resources/views/prints/vendor-credential-slips.blade.php` (or client-side print layout)

---

### 2.3 Physical Paper LOI Verification Toggle

- **Field Reality**:
    - Walk-in vendors typically hand a physical, signed Letter of Intent (LOI) to the Market Supervisor in person.
    - The current bulk import enforces a 7-day digital deadline (`loi_required_by = now()->addDays(7)`). Unconnected vendors never upload anything and get flagged delinquent.
- **Implementation**:
    - In `ImportWalkIn.tsx` and spreadsheet schema:
        - Add an optional column: `physical_loi_submitted` (TRUE/FALSE or YES/NO).
        - Add a global modal toggle: _"Mark all imported records as physically verified with paper LOI on file"_.
    - When marked verified:
        - Set `approval_status = 'approved'` immediately.
        - Create a placeholder LOI record (`record_source = 'walk_in_physical'`, `notes = 'Paper copy verified in MEEDO office by supervisor'`).
- **Files Modified**:
    - `app/Http/Controllers/MarketSupervisor/VendorManagement/WalkIn/WalkInController.php`
    - `resources/js/pages/Market-Supervisor/Manage-vendors/ImportWalkIn.tsx`
    - `app/Exports/WalkInTemplateExport.php`

---

## ⚡ Phase 3: Robust Staging Architecture & Error Remediation

### 3.1 Token-Based Cache Staging (Eliminate Session Risk)

- **Problem**:
    - `session(['walkin_import_preview' => $validatedRows])` breaks when using `SESSION_DRIVER=cookie` (exceeds 4KB cookie header limit) or when sessions expire.
- **Implementation**:
    - Staging uses Laravel `Cache` tagged with a unique UUID `import_token`:
        ```php
        $importToken = (string) Str::uuid();
        Cache::put("walkin_import_{$importToken}", [
            'supervisor_id' => Auth::id(),
            'rows' => $validatedRows,
            'created_at' => now(),
        ], now()->addHours(2));
        ```
    - Return `import_token` to frontend in validation response.
    - `confirmImport(Request $request)` receives `import_token`, retrieves cache atomically, and purges key after execution.
- **Files Modified**:
    - `app/Http/Controllers/MarketSupervisor/VendorManagement/WalkIn/WalkInController.php`
    - `resources/js/pages/Market-Supervisor/Manage-vendors/Dialogs/ImportResultDialog.tsx`

---

### 3.2 "Download Failed Rows" CSV Export

- **Problem**:
    - If a spreadsheet of 80 rows has 15 errors, the supervisor currently sees an HTML list and must manually cross-reference and re-type the rows.
- **Implementation**:
    - In `WalkInController::import()`, retain failed rows with their respective rejection reasons.
    - Add backend route: `walk-in.export-errors` or return downloadable blob:
        - Columns: Same as original template + `validation_error`.
    - In `ImportResultDialog.tsx`:
        - Add **"Download Error Correction Sheet (CSV)"** button on the "Invalid Records" tab.
        - Supervisor opens CSV, corrects only the 15 problematic rows, and immediately re-uploads.
- **Files Modified**:
    - `resources/js/pages/Market-Supervisor/Manage-vendors/Dialogs/ImportResultDialog.tsx`
    - `app/Http/Controllers/MarketSupervisor/VendorManagement/WalkIn/WalkInController.php`

---

### 3.3 Scalable Chunking & QR Code Optimization

- **Problem**:
    - Synchronous generation of SVG QR codes on disk (`VendorQrCodeService::ensureQrCode`) and sequential username collision queries can time out on large batches (100+ vendors).
- **Implementation**:
    - Batch pre-fetch existing usernames into a memory set to eliminate sequential DB queries in the loop.
    - Chunk database inserts into transactions of 25-50 records.
    - If queue worker is active, dispatch QR code generation as an asynchronous Job (`GenerateVendorQrCodeJob`). If running synchronously, optimize SVG generation without redundant file checks.

---

## 🛡️ Phase 4: Audit Trails, Batch Management & Pest Test Coverage

### 4.1 Consolidated Activity Logging & Batch Tracking ID

- **Problem**:
    - Individual Eloquent model observer events generate hundreds of granular activity log entries for a single file upload.
- **Implementation**:
    - Tag all created records (`vendors`, `rental_applications`, `stall_rentals`) with a unique `import_batch_id`.
    - Log a single consolidated high-level audit event via `ActivityLogger`:
        ```php
        ActivityLogger::custom([
            'action' => 'BULK_IMPORT_VENDORS',
            'description' => "Imported {$importedCount} walk-in vendors across {$stallsCount} stalls via spreadsheet (Batch #{$batchId}).",
            'performed_by' => Auth::id(),
        ]);
        ```

---

### 4.2 Batch Rollback / Undo Capability

- **Field Reality**:
    - A supervisor accidentally uploads an outdated roster or wrong section spreadsheet, corrupting stall assignments.
- **Implementation**:
    - Add a **Batch History & Rollback** view in Market Supervisor settings:
        - Lists previous imports: `[Date, Supervisor, File Name, Vendors Count, Stalls Assigned]`.
        - Allows supervisor/admin to "Rollback Batch" within 24 hours (if no payments have been recorded yet).
        - Rollback cleanly marks rentals cancelled, frees reserved stalls, and archives imported vendors.

---

### 4.3 Automated Pest 4 Test Suite

- **Deliverables**:
    - Write dedicated Pest feature tests under `tests/Feature/MarketSupervisor/WalkInBulkImportTest.php`:
        - `it('downloads the walk-in vendor template with available stalls')`
        - `it('validates spreadsheet and handles missing emails with fallback generation')`
        - `it('sanitizes various formats of philippine mobile numbers')`
        - `it('prevents double-booking stalls during confirmation phase')`
        - `it('calculates total_amount correctly across multi-month contracts')`
        - `it('allows supervisor to download error correction sheet for failed rows')`
        - `it('generates batch credentials roster for distribution')`

---

## 📅 Implementation Phasing & Estimated Timeline

| Phase       | Milestone                         | Est. Effort | Target Outcome                                                                |
| :---------- | :-------------------------------- | :---------- | :---------------------------------------------------------------------------- |
| **Phase 1** | Integrity & Race Condition Fixes  | 1 Day       | Zero double-booked stalls; sanitized mobile numbers; correct lease amounts.   |
| **Phase 2** | Field UX & Credential Slips       | 1.5 Days    | Support vendors without email; printable account slips; physical LOI bypass.  |
| **Phase 3** | Staging Architecture & Error CSV  | 1.5 Days    | Cache token staging; one-click error correction sheet download; no timeouts.  |
| **Phase 4** | Audit Batch ID, Undo & Pest Tests | 1 Day       | Batch tracking; accidental import rollback; 100% test pass on critical paths. |

---

## 🎯 Verification Criteria & Definition of Done

1. **Stall Safety**: Attempting to confirm a staged import for a stall rented 1 second prior safely skips the stall and alerts supervisor without corrupting existing lease.
2. **Phone Parsing**: Inputs like `9171234567`, `639171234567`, and `0917-123-4567` all parse cleanly to `09171234567`.
3. **Field Handout**: Supervisor can print or export credential slips containing name, username, default password, and stall number immediately after confirming import.
4. **Session Resilience**: Staging 200+ vendor rows succeeds without cookie header errors or session loss.
5. **Quality**: All Pest tests in `tests/Feature/MarketSupervisor/WalkInBulkImportTest.php` pass with zero failures.
