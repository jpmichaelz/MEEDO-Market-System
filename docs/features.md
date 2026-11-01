# MEEDO Market System - Features & Business Logic

This document details the functional workflows, business logic algorithms, and domain systems powering the MEEDO Market System.

---

## 1. Interactive SVG Stall Mapping & Spatial Selection

The market floor layout is modeled as a responsive vector SVG map representing the two floors of the public market.

- **Dual-Floor Topography**: Users switch seamlessly between Ground Floor and Second Floor without reloading the page.
- **Dynamic Color Engine**: Stall fill, stroke, and hover animations are bound to canonical design tokens in `@/consts/color.ts`:
    - `available` (Emerald green): Clickable for lease application.
    - `occupied` (Rose red): Assigned to an active vendor lease.
    - `reserved` (Amber orange): Application approved, awaiting contract activation.
    - `under_review` (Indigo blue): Actively contested or undergoing supervisor review.
    - `maintenance` (Neutral slate): Unavailable due to repairs.
- **Interactive Inspection Drawers**: Clicking any stall opens a slide-over `Sheet` displaying lease history, current tenant details, dimension specs, rental rate, and rapid action triggers (e.g. Apply, Terminate, or Report Maintenance).
- **Vendor Spatial Picker**: Embedded inside the Rental Application wizard, allowing vendors to visually explore market zones and pick available stalls with real-time conflict feedback.

---

## 2. Multi-Step Rental Application Wizard & Draft System

Prospective vendors follow a structured 4-step guided application flow (`HorizontalStepper`):

1. **Personal Information Step**: Captures vendor profile data, emergency contacts, identification, and business type.
2. **Stall Selection Step**: Embeds the interactive SVG map, highlighting available stalls matching the vendor's chosen commodity category.
3. **Application Review Step**: Summary of selected stall, monthly rental obligation, and required security deposit terms.
4. **Draft Persistence**: Unsubmitted applications save progress to local browser storage and database draft states, preventing lost work if the vendor navigates away.

### 2.1 Market Supervisor 2-Step Sequential Vendor Review Flow

Registration verification in the Market Supervisor **Manage Vendors** module is governed by a sequential 2-step stepper (`VendorReviewStepper`):

1. **Step 1: Profile Review (Personal & Business Information)**:
   - Supervisor inspects personal details, contact information, occupation, and business profile.
   - **Approve Profile**: Sets status to `pending_loi_review`, logs supervisor activity, and unlocks Step 2.
   - **Request Profile Changes**: Sets status to `profile_changes_required` with mandatory notes. Vendor is notified and given access to adjust and resubmit profile information.
2. **Step 2: Letter of Intent (LOI) Review (Unlocked upon Step 1 Approval)**:
   - Enforces strict sequential order (actions throw 422 if Step 1 is unapproved).
   - **Approve LOI (Final Activation)**: Marks LOI approved, activates vendor account (`approved`), generates digital QR pass, and notifies vendor.
   - **Request New LOI (Recoverable Send-Back)**: Sets status to `loi_revision_required` with mandatory notes. Old LOI is preserved in database history. Vendor profile is locked; vendor can only upload a replacement signed LOI. Upon upload, status automatically returns to `pending_loi_review`.
   - **Attempt Cap (3 Revisions)**: Upon the 3rd send-back, the status transitions to `needs_in_person_visit`. Online upload is restricted and the vendor is advised to visit the MEEDO Office in Balingasag with physical documentation. Supervisor can reset the cap via `resetLoiAttempts`.
   - **Audit Trail**: Every action (approvals, revisions, resets) creates an `ActivityLog` entry recording who, when, and supervisor notes.

---

## 3. Contested Stall Conflict Resolution & Raffle System

When multiple vendors apply for the exact same stall, the system automatically detects a conflict:

- **Conflict Highlighting**: The stall transitions to `under_review` status, alerting the Market Supervisor.
- **Fair Raffle Allocation (`RaffleDrawModal`)**: Supervisors can execute an automated, animated raffle draw selecting a winner from eligible applicants.
- **Winner Notification & Rejection Broadcast**: The winning applicant is flagged as `raffle_winner` and transitioned to `approved`, while other applicants are safely marked `rejected` with automated SMS/in-app notifications.
- **Early Manual Selection Safety Guard (`EarlyManualSelectionWarningDialog`)**: If a supervisor manually picks an applicant before the raffle period closes, a high-severity confirmation dialog explains the policy implications and requires explicit confirmation.

---

## 4. Payment Collection Terminal & Live Camera QR Scanner

Designed for the Revenue Clerk Collector (RCC) to collect rent with maximum speed:

- **Integrated Webcam/Camera Scanner (`QRCodeScanner.tsx`)**: Collectors can scan a vendor's digital QR pass directly from their phone screen or printed ID.
    > [!NOTE]
    > The QR code is strictly a digital identification pass (Vendor QR Pass) for rapid vendor/stall lookup, not a mobile wallet/payment transfer gateway. Vendors pay collectors directly (e.g., cash), and collectors record the payment into the system.
- **Instant Tenant & Bill Lookup**: Scanning or typing a vendor ID immediately pulls up current unpaid bills, overdue amounts, running balance, and security deposit status.
- **Payment Split Modes**:
    - Exact bill payment.
    - Partial bill payment (updates bill status to `partial` and credits `amount_paid`).
    - Advance payment (triggers the auto-settlement engine).
- **Official Thermal Receipt & PDF Generation**: Instant generation of standardized thermal receipts (for 58mm/80mm POS printers) and downloadable official PDF receipts with number-to-words currency formatting (`OfficialReceiptService`).
- **Voiding Safety Guards**: Voiding a payment (`VoidRentalPayment`) requires a recorded reason, restores the affected bill balances atomically, recalculates ledger running totals, and records an activity audit entry.

---

## 5. Advance Payment Auto-Settlement Engine

Located in `App\Actions\RecordRentalPayment`:

- **Forward-Bill Generation**: When a vendor pays more than their current outstanding balance, the engine automatically calculates how many future months the payment covers.
- **Automated Bill Creation**: It creates the corresponding forward `RentalBill` records for future months, marks them `paid`, and attaches `PaymentAllocation` records.
- **Remainder Calculation**: If an advance payment leaves an uneven remainder, a partial future bill is generated with the partial credit applied.

---

## 6. Market Rental Ledger & Printing Suite

Located in `App\Services\PaymentLedgerService`:

- **Unified Financial Ledger**: Provides a complete ledger view across Supervisor, RCC, and Vendor roles.
- **Debit / Credit Ledger Flow**:
    - Debits: Monthly rental billings and penalties.
    - Credits: Payments collected and security deposits applied.
    - Running Balance: Mathematically tracked per tenancy contract.
- **Printable Statements (`printMarketRentalLedger.ts`)**: Formatted ledger statement printout suitable for official municipal auditing and vendor disputes.

---

## 7. Automated Monthly Billing Engine

Automated billing operations run via scheduled console commands:

- **`GenerateMonthlyRentBills`**: Runs on the 1st of every month at midnight. Queries all active tenancies (`StallRental`), computes monthly rent (`monthly_rent`), generates standardized invoice numbers, and issues database/in-app notifications.
- **`UpdateOverdueBills`**: Runs daily to inspect pending bills past their due date, transitioning statuses from `pending` to `overdue`.

---

## 8. Offline Sync Engine for Field Collectors

Located in `App\Services\OfflineSyncService` and `App\Http\Controllers\Api\OfflineSyncController`:

- **Field Collection Support**: Revenue collectors operating in low-connectivity market alleys can store transactions locally in browser IndexedDB.
- **Masterlist Pre-caching (`GET /api/v1/sync/masterlist`)**: Downloads active vendor balances and stall directories for offline reference.
- **Batch Synchronization (`POST /api/v1/sync/batch`)**: When connectivity resumes, queued payment transactions are submitted in an atomic batch. The server processes payments, detects duplicate client UUIDs, logs entries in `OfflineSyncLog`, and returns sync receipts.

---

## 9. Maintenance & Stall Incident Ticketing System

Located in `App\Models\MaintenanceTicket`:

- **Vendor Incident Reporting**: Vendors report stall damages (roof leaks, electrical hazards, plumbing) with camera photo uploads and priority flags (`low`, `medium`, `high`, `urgent`).
- **Supervisor Triage & Assignment**: Supervisors inspect tickets in `/market-supervisor/maintenance-tickets`, assign municipal maintenance staff, update status (`pending` ➔ `in_progress` ➔ `resolved`), and attach resolution notes.

---

## 10. Audit Logging & Safe Archiving with Tenancy Guards

- **Centralized Audit Trail (`ActivityLogger`)**: Automatically records record creations, updates, voids, approvals, and contract terminations with subject morphs and causer tracking.
- **Tenancy Safety Guard (`DeleteVendorController`)**: A strict business rule prevents deleting or archiving vendors who have active or pending stall tenancies. To archive a vendor, their stall contract must first be formally terminated (`TerminateStallRental`).
- **Soft-Delete Restoration Repository (`/archive`)**: Archived vendors and stalls can be inspected and restored with one click, or permanently purged by authorized Head Administrators.
