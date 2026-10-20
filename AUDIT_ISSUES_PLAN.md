# MEEDO Market System - QA Audit Resolution Plan (By Phase)

Based on the latest QA re-audit findings and [`checklist-to-pass.md`](file:///c:/laragon/www/MEEDO-Market-System/CHECKLIST_TO_PASS.md), the remaining defects, accessibility requirements, and evidence deliverables are structured into sequential execution phases.

---

## 📊 Phase Roadmap & Current Status

| Phase        | Focus Area                                      | Items Covered                                                                                                                                              | Status                                                         |
| :----------- | :---------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------- |
| **Phase 1**  | **Payment Classification & Official Receipts**  | Item 5 (₱1 partial, Collect dialog label, Voided watermark)                                                                                                | <span style="color: green; font-weight: bold;">FINISHED</span> |
| **Phase 2**  | **Vendor Portal Fixes**                         | Item 3 (LOI re-upload dead end) & Item 4 (Vendor bills monthly period)                                                                                     | <span style="color: green; font-weight: bold;">FINISHED</span> |
| **Phase 3**  | **Head User Search & Dropdowns**                | Item 2 (Numeric ID search `#24`, supervisor filter query & dropdown persistence)                                                                           | <span style="color: green; font-weight: bold;">FINISHED</span> |
| **Phase 4**  | **Production Error Hardening & Route Security** | Item 1 (Auth redirect for `/head/users`, 404/405/500 handlers in `bootstrap/app.php`, array search sanitization)                                           | <span style="color: green; font-weight: bold;">FINISHED</span> |
| **Phase 5**  | **Audit Logging Scoping & Event Types**         | Item 7 (Void logged as `"Voided"` not `"Created"`, Supervisor personal activity causer scoping)                                                            | <span style="color: green; font-weight: bold;">FINISHED</span> |
| **Phase 6**  | **Supervisor Workflows & Accessibility**        | Item 6 (Stall map keyboard nav, Rejection reason min length & modal, QR download 403 fix, Icon button aria-labels)                                         | <span style="color: green; font-weight: bold;">FINISHED</span> |
| **Phase 7**  | **Payment & Report Defect Fixes**               | RCC Collect vendor link, void OR reuse prevention, DCR PHT timezone, RCD Report No., active lease ledgers, overdue dues tab, report billing reconciliation | <span style="color: green; font-weight: bold;">FINISHED</span> |
| **Phase 8**  | **Validation & Form Rules**                     | Enforce ₱0.01 min stall rate, password symbol rule, 11-digit phone regex (`^09\d{9}$`), `/faq` & `/contact` routes                                         | <span style="color: green; font-weight: bold;">FINISHED</span> |
| **Phase 9**  | **Security Headers & Session Policies**         | `Cache-Control: no-store` on auth routes, 30-min idle session timeout, style-src CSP review                                                                | ⏳ **PENDING**                                                 |
| **Phase 10** | **Audit Trail Diffing & Help Documentation**    | IP address & before/after logging, self-signup user attribution, Help documentation sync, LOI PDF optimization                                             | 🔄 **IN PROGRESS** (Help & PDF Optimization Done)              |
| **Phase 11** | **WCAG Accessibility Conformance**              | Autocomplete attributes, skip links, contrast tokens (4.5:1 text, 3:1 borders), session expiry warning, aria live regions                                  | 🔄 **IN PROGRESS** (1.3.1 & 4.1.2 Complete)                    |
| **Phase 12** | **Verification & Evidence Compilation**         | SRS coverage checklist, k6 load testing, OWASP ZAP scan, usability & screen-reader reports                                                                 | ⏳ **PENDING**                                                 |

---

## Phase Details & Execution Steps

### ✅ Phase 1: Payment Classification & Receipts (FINISHED)

- [x] **₱1 partial payment classification:** Future bills not labeled "Advance" unless completely settled (`balance <= 0`).
- [x] **Collect dialog:** Replaced confusing `"Up to Date"` with `"Monthly Rent"`.
- [x] **Voided watermark:** Diagonal `"VOIDED — Cancelled & Reversed"` stamp and text banner rendered on voided receipts.
- [x] **Security deposit ledger balance:** Initial balance reflects `0.00` rather than subsequent bill dues.

---

### ✅ Phase 2: Vendor Portal Fixes (FINISHED)

- [x] **Item 3: LOI Re-upload:** Upload container persists after cancellation; new LOI uploads smoothly into pending status.
- [x] **Item 4: Vendor Bills Calendar Period:** Display aligns strictly to calendar month (e.g. `Nov 1–30, 2026`).

---

### ✅ Phase 3: Head User Management (FINISHED)

- [x] **Item 2: Numeric ID search:** Search by `#24` or `24` matches `users.user_id` directly.
- [x] **Supervisor filter:** Dropdown query filters users where `users.user_id = $supervisorId` or `vendor.supervisor_id = $supervisorId`.
- [x] **Array crash resilience:** Rejects array query strings like `search[]=x` gracefully without 500 error.
- [x] **Supervisor dropdown list persistence:** Preserves full supervisor list during filtering using `allUsers`.
- [x] **Automated tests:** 7/7 Pest feature tests passing in `tests/Feature/Head/UserManagementTest.php`.

---

### ✅ Phase 4: Production Error Hardening & Security (FINISHED)

- [x] **Unauthenticated Route Protection:** `/head/users` redirects to `/head/manage-users` and non-authenticated users redirect cleanly to `/login`.
- [x] **HTTP Exception Handling (`bootstrap/app.php` & `Error.tsx`):**
    - Registered 405 Method Not Allowed in Inertia `Error` page renderer and added `ERROR_METHOD_NOT_ALLOWED` config.
    - 403, 404, 405, 419, 429, 500, 503 cleanly render custom styled Inertia `Error` page.
- [x] **Array Input Protection Across Controllers:**
    - `ViewUsersController.php`: Cast and type-check `search` before string usage.
    - `ActivityLogController.php`: Cast and type-check `search` before calling `searchDescription()`.
    - `VendorController.php`: Cast and type-check `search` before query wildcard concatenation.
    - `RentBillController.php`: Cast and type-check `search` before nested relation query.
- [x] **Automated tests:** 5/5 Pest feature tests passing in `tests/Feature/ProductionHardeningTest.php`.

---

### ✅ Phase 5: Audit Log Scoping & Event Types (FINISHED)

- [x] **Payment Void Action:** `RevenueClerkCollectorLogObserver.php` logs action as `'void'` instead of create.
- [x] **Badge Color & Format Mutators:** `ActivityLog.php` maps `'void'` action to `Voided` label and `'amber'` badge color.
- [x] **Supervisor Subtitle Alignment:** `ActivityLogs/Index.tsx` header text updated to accurately describe supervisor departmental audit trail scope without misleading "personal activity history" phrasing.
- [x] **Automated tests:** 9/9 Pest feature tests passing in `tests/Feature/ActivityLogTest.php`.

---

### ✅ Phase 6: Supervisor Workflows & Accessibility (FINISHED)

- [x] **Stall Map Keyboard Navigation:**
    - <kbd>Enter</kbd> / <kbd>Space</kbd> key handlers select stalls with `role="button"`, `tabIndex={0}`, and `aria-label` on interactive SVG cells.
    - <kbd>Esc</kbd> global listener dismisses stall details drawer and clears selection cleanly.
- [x] **Rejection Reason Minimum Length & Modal:**
    - `VendorController.php`: Backend validates `rejection_reason` with `min:10`.
    - `RejectRentalApplicationController.php`: Backend validates `rejection_reason` with `min:10`.
    - `ReasonRejection.tsx` & `RejectApplicationDialog.tsx`: Frontend validation blocks submissions < 10 characters with live counter and clear warning confirmation step.
- [x] **QR Card Download Authorization:**
    - `downloadVendorQrCard.ts`: Downloads vendor inspection pass client-side via canvas rendering without 403 forbidden hurdles.
- [x] **Accessible Icon Buttons:**
    - Added descriptive `aria-label` and `title` across Rental Applications, Manage Vendors, Bills, and Dashboard action buttons.
- [x] **Automated tests:** 11/11 Pest tests passing in `tests/Feature/RentalApplicationLifecycleTest.php`.

---

### ✅ Phase 7: Payment & Report Defect Fixes (FINISHED)

- [x] **RCC Dashboard Collect Button Route:** `routes/web.php` route `payment-transaction/{id}` accepts `{rental_id}` or `{vendor_id}` and redirects to `rcc.payment-transaction.index` with `vendor_id`, `rentalId`, and `stall` query params.
- [x] **Stop Reusing Voided Receipt Numbers:** `OfficialReceiptService::getNextOrNumber()` includes voided ORs (stripping `-VOID` suffix) so voided numbers are never reissued.
- [x] **Print DCR in Philippine Time:** `ReportGenerationService.php` converts `created_at` timestamp to `Asia/Manila` (`h:i A`).
- [x] **RCD Printed Report Number Parity:** `Index.tsx` passes `generatedReport.report_no` to print iframe so printed report number matches preview exactly (e.g. `007`).
- [x] **Payment Ledgers Active Lease Inclusivity:** `PaymentController.php` updated to include all active, pending, or balance-owing rentals so delinquent vendors with expired `end_date` are never omitted.
- [x] **RCC Overdue Dues Tab Inclusivity:** `FormatsPaymentRecords.php` prioritizes `$hasOverdue` check so overdue dues always categorize as `'overdue'`.
- [x] **Reconcile Reports Billing & Efficiency:** `ReportGenerationService.php` calculates `totalOutstanding = max(0, totalBilled - amount_paid)` so collected + unpaid = billed, and ₱0 billed months display `0%` efficiency.
- [x] **Days Overdue Numeric Display & Aging Buckets:** `ReportsGeneratorView.tsx` and `OfficialPrintLayout.tsx` format `days_overdue` as plain number of days (avoiding "₱1.00"), and `ReportGenerationService.php` correctly assigns 1-30 days to the recent arrears bucket.

---

### ✅ Phase 8: Validation & Form Rules (FINISHED)

- [x] **Prevent Stall Rates of ₱0:** In `UpdateStallRequest.php`, `StoreStallRequest.php`, `BulkAssignStallsRequest.php`, and `BulkUpdateStallsRequest.php`, changed rental rate rule to `min:0.01` and added user-friendly error messages. Aligned frontend forms (`DrawerForm.tsx`, `AssignStallsModal.tsx`).
- [x] **Enforce Password Symbol Rule:** Configured `Password::defaults()` in `AppServiceProvider.php` to enforce `min(8)->letters()->mixedCase()->numbers()->symbols()` across environments. Updated `StoreSupervisorRequest.php` and `UpdateUserRequest.php` to strictly enforce `Password::default()`.
- [x] **Philippine Phone Number Validation:** Enforced `regex:/^09\d{9}$/` with non-digit pre-sanitization across `ProfileUpdateRequest.php`, `StoreSupervisorRequest.php`, `UpdateUserRequest.php`, and `CreateNewUser.php`. Updated UI inputs to `type="tel"`, `maxLength={11}`, and digit sanitization.
- [x] **Add Missing Public Routes:** Created dedicated `/faq` and `/contact` routes and views in `routes/web.php` and verified footer/policy links.
- [x] **Reject Payment Amounts Below ₱0.01:** Enforced validation and application-level rejection for sub-cent payments.

---

### ⏳ Phase 9: Security Headers & Session Policies (Defects 1.1)

- [x] **Cache-Control No-Store:** Added `Cache-Control: no-store, no-cache, must-revalidate, max-age=0` and `Pragma: no-cache` in `AddSecurityHeaders.php` for authenticated requests.
- [x] **Shorten Idle Session Timeout:** Updated default `SESSION_LIFETIME` to `30` minutes in `config/session.php`.
- [ ] **Content Security Policy Review:** Audit and tighten `style-src` in `AddSecurityHeaders.php`.

---

### 🔄 Phase 10: Audit Trail Diffing & Help Documentation (Defects 1.5, 1.6 & 1.7)

- [x] **Audit Trail IP & Value Diffing:** Added `ip_address` and `properties` (old/new diffs) columns to `activity_logs`, updated `ActivityLogger`, `ActivityLogObserver`, API endpoints, and frontend `LogInspectorSheet.tsx` with Before/After change inspector.
- [x] **Self-Signup Causer Attribution:** Attributed self-signup user and vendor creation events to the registered user entity rather than falling back to `System Engine`.
- [x] **Help Documentation Content Sync:**
    - Vendor Help: Specify JPG/PNG only (max 5MB), 3-step wizard, and ₱5,000 security deposit requirement upon approval.
    - RCC Help: Clarify void procedures (Payments History / Payment Transaction details) and ₱100,000 amount cap.
    - Supervisor Help: Update tab names ("Payment Ledgers", "Analytics & Performance", "Reports Generator").
    - Vendor Forms: Added ₱5,000 security deposit notices to LOI pending approval, stall rental review step, and congratulations modal.
- [x] **Optimize LOI PDF Generation:** Pre-scaled high-res template logos (reduced from 700KB uncompressed to 53KB), disabled remote font lookups, and enabled HTML5 parser. PDF generation time reduced from ~6s to ~0.08s–0.15s (91% size reduction).

---

### 🔄 Phase 11: WCAG Accessibility Conformance (Defects 2.1 - 2.4)

- [x] **Info and Relationships / Name, Role, Value (1.3.1 & 4.1.2):**
    - Search boxes, selects, switches, and icon buttons have descriptive `aria-label`s.
    - Stall-form inputs in `DrawerForm.tsx` and `AssignStallsModal.tsx` linked to labels via `htmlFor` / `id`.
    - Tab navigation across all pages configured with `role="tablist"` and `role="tab"` with `aria-selected`.
    - All table header elements (`175` total `<th>` instances across 20 files) explicitly marked with `scope="col"`.
- [ ] **Identify Input Purpose:** Add standard HTML autocomplete tokens (`given-name`, `family-name`, `email`, `tel`, `bday`) to registration and profile forms.
- [ ] **Bypass Blocks:** Add `Skip to main content` anchor links on landing and public pages.
- [ ] **Color & Contrast Token Audit:** Enhance button, caption, and border contrast tokens to achieve 4.5:1 text and 3:1 non-text contrast ratios.
- [ ] **Session Expiry Warning Modal:** Implement pre-expiration warning dialog with extension countdown.
- [ ] **Live Regions & Announcements:** Add `aria-live="polite"` announcements when receipts are issued or voided.

---

### ⏳ Phase 12: External Verification & Evidence Compilation (Section 3)

- [ ] **SRS Feature Traceability Matrix:** Document 100% coverage against specified municipal market requirements.
- [ ] **k6 Load Test Execution:** Run and export 50+ concurrent user test report with CPU and memory baselines.
- [ ] **OWASP ZAP Security Audit:** Execute vulnerability scan and export zero-critical-issue report.
- [ ] **Cross-Browser & Assistive Technology Verification:** Record test logs on Firefox, Safari, mobile viewports, and NVDA screen reader.
