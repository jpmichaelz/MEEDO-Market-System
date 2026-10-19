# MEEDO Market System - Feature & Optimization Tasks Roadmap

This document serves as the implementation backlog and tracking roadmap for upcoming features, performance optimizations, UI/UX polish, and architectural refactoring.

---

## Progress Overview

- [x] **Task 1**: Maintenance & Stall Incident Ticketing System
- [ ] **Task 2**: Real-Time Event Broadcasting with Laravel Reverb
- [ ] **Task 3**: Inertia.js v2 Modern Capabilities Adoption
- [x] **Task 4**: Database Indexing & SVG Topology Caching
- [x] **Task 5**: Vendor Mobile-First Portal Experience & Digital Pass
- [ ] **Task 6**: UI Polish: Skeletons, Actionable Empty States & Micro-Interactions
- [ ] **Task 7**: TypeScript Domain Type Centralization
- [ ] **Task 8**: RCC Record Payments Page & Read-Only Payment Transactions

---

## Detailed Task Breakdown

### Task 1: Maintenance & Stall Incident Ticketing System

- **Category**: Feature / Backend & Frontend
- **Objective**: Enable vendors to report physical stall issues (roof leaks, electrical faults, plumbing, pests) with photo attachments, while giving supervisors a unified workflow to track and resolve tickets.
- **Deliverables**:
    - [x] **Database & Migrations**: Create `stall_maintenance_tickets` table (`ticket_id`, `stall_id`, `vendor_id`, `issue_type`, `description`, `photo_path`, `priority`, `status`, `assigned_staff_id`, `resolved_at`, `resolution_notes`, timestamps).
    - [x] **Eloquent Model & Relationships**: Create `App\Models\MaintenanceTicket` with relationships to `Vendor`, `Stall`, and `Staff`.
    - [x] **Form Requests & Policies**: Validation rules for issue reporting (including file uploads) and role-based authorization in Form Requests.
    - [x] **Vendor Portal UI**:
        - Mobile-optimized ticket submission form with direct camera capture/photo upload.
        - Active & historical tickets tracker card on the Vendor dashboard and dedicated `/vendor/maintenance-tickets` page.
    - [x] **Supervisor Workspace UI**:
        - Filterable ticketing dashboard (`/market-supervisor/maintenance-tickets`) with status transitions (`pending`, `in_progress`, `resolved`, `cancelled`).
        - Ticket detail drawer (`Sheet`) with image preview and resolution notes form.
    - [x] **Automated Tests**: Pest feature tests for submission, authorization, status updates, and notification triggers.

---

### Task 2: Real-Time Event Broadcasting with Laravel Reverb

- **Category**: Optimization & Infrastructure
- **Objective**: Replace HTTP polling hooks (`useRealTimeNotifications`) with WebSockets to provide instant UI updates and significantly reduce server load.
- **Deliverables**:
    - [ ] **Laravel Reverb Setup**: Configure `config/broadcasting.php`, install/configure Laravel Reverb server, and set up frontend Laravel Echo + Pusher JS client.
    - [ ] **Broadcasting Event Classes**:
        - `App\Events\RentalApplicationStatusUpdated`
        - `App\Events\RentalPaymentRecorded`
        - `App\Events\RentalBillGenerated`
        - `App\Events\StallStatusChanged` (for live SVG stall map updates)
        - `App\Events\MaintenanceTicketCreated`
    - [ ] **Frontend Listener Refactoring**:
        - Upgrade `useRealTimeNotifications.ts` to listen to private user channels (`private-App.Models.User.{id}`).
        - Connect the interactive Stall Map component to `presence-stalls` or public stall event channel for live occupancy feedback.
    - [ ] **Deprecation Cleanup**: Remove client-side `setInterval` polling loops.

---

### Task 3: Inertia.js v2 Modern Capabilities Adoption

- **Category**: Performance & Frontend Architecture
- **Objective**: Adopt Inertia v2 capabilities for instant page transitions, asynchronous widget rendering, and streamlined data fetching.
- **Deliverables**:
    - [ ] **Deferred Props (`Inertia::defer()`)**:
        - Wrap heavy analytics, revenue aggregates, and monthly billing charts in `Inertia::defer()` on Head and Market Supervisor dashboards.
    - [ ] **Hover Prefetching**:
        - Add `prefetch="hover"` to high-traffic `<Link>` navigation items (Stall Mapping, Rental Applications, Manage Vendors, Billing).
    - [ ] **Partial Reloads (`only`)**:
        - Configure search bars, status filters, and pagination triggers across tables to request only targeted datasets (`only: ['bills']`, `only: ['applications']`, `only: ['vendors']`).
    - [ ] **State & Scroll Preservation**:
        - Enforce `preserveScroll: true` and `preserveState: true` across all filter bars and slide-over drawer triggers.

---

### Task 4: Database Indexing & SVG Topology Caching

- **Category**: Database & Backend Optimization
- **Objective**: Speed up database queries on high-traffic tables and cache static SVG layout data.
- **Deliverables**:
    - [x] **Composite Index Migrations**:
        - `rental_bills`: Add composite index on `(rental_id, status, due_date)`.
        - `stall_rentals`: Verified composite indexes on `(stall_id, rental_status)` and `(vendor_id, rental_status)`.
        - `rental_applications`: Verified composite index on `(application_status, submitted_at)`.
    - [x] **SVG Topology Caching**:
        - Cache establishment and section SVG stall layouts via `ReferenceDataCacheService`, invalidating only when stalls are structurally added, removed, or renumbered.
    - [x] **Eloquent Query Optimization**:
        - Audit controllers and actions to eliminate N+1 queries when loading nested relationships (`bills.payments`, `stalls.section.establishment`).

---

### Task 5: Vendor Mobile-First Portal Experience & Digital Pass

- **Category**: UI / UX & Mobile Optimization
- **Objective**: Tailor the vendor portal specifically for handheld smartphone use in the field.
- **Deliverables**:
    - [x] **Bottom Navigation Bar**:
        - Add a sticky, thumb-friendly mobile bottom tab bar (Dashboard, My Stalls, Billing, Support).
    - [x] **Digital Vendor Pass & QR Modal**:
        - Dedicated full-screen high-contrast QR pass displaying vendor identity, registered stall number, and account status for instant scanning by Revenue Collectors.
    - [x] **Billing Timeline & Dues Component**:
        - Redesign billing view into a clean timeline distinguishing "Paid", "Due Soon", and "Overdue" with semantic badges and quick action buttons.
    - [x] **Touch Target Compliance**:
        - Ensure all interactive buttons, inputs, and tabs maintain at least 44×44px touch targets.

---

### Task 6: UI Polish: Skeletons, Actionable Empty States & Micro-Interactions

- **Category**: UI / UX Design System
- **Objective**: Remove generic loading spinners, abrupt layout shifts, and unhelpful empty screens adhering to `frontend-ui-ux-design` guidelines.
- **Deliverables**:
    - [ ] **Content-Shaped Skeletons**:
        - Build skeleton placeholders matching exact table rows, summary cards, and metrics cards to display during deferred prop loads.
    - [ ] **Actionable Empty States**:
        - Standardize empty state views across all tables and drawers with dedicated icons, descriptive text, and primary call-to-action buttons (e.g., _"No open maintenance tickets. Report an issue"_).
    - [ ] **Framer Motion Micro-Interactions**:
        - Implement smooth transitions for slide-over drawers, modal overlays, tab switches, and badge state changes.
    - [ ] **Visual Hierarchy & Token Audit**:
        - Enforce a strict single focal point per view, consistent typography scales, and 100% token usage from `@/consts/color`.

---

### Task 7: TypeScript Domain Type Centralization

- **Category**: Codebase Health & Developer Experience
- **Objective**: Eliminate duplicate interfaces and align frontend types with backend Eloquent models.
- **Deliverables**:
    - [ ] **Create Domain Type Files** in `resources/js/types/`:
        - `resources/js/types/stall.d.ts` (Stall, Section, Establishment, StallRental, SvgCell)
        - `resources/js/types/billing.d.ts` (RentalBill, RentalPayment, RentBillStatus, RentalPaymentStatus)
        - `resources/js/types/vendor.d.ts` (Vendor, AccountStatus, ApprovalStatus, LetterOfIntent)
        - `resources/js/types/maintenance.d.ts` (MaintenanceTicket, TicketStatus, IssueType, Priority)
    - [ ] **Refactor Component Imports**:
        - Update components in `resources/js/pages/` and `resources/js/components/` to import from the centralized `types/` directory.
    - [ ] **Type Check Validation**:
        - Run `npm run type-check` (or `npx tsc --noEmit`) to verify zero type mismatches across the repository.

---

### Task 8: RCC Record Payments Page & Read-Only Payment Transactions

- **Category**: UI / UX & Frontend Architecture (Revenue Clerk Collector)
- **Objective**: Move all payment recording to a new senior-friendly `Record Payments` page (RCC users are 50+). Make `Payment Transactions` a read-only ledger. No backend payment logic changes; reuse `RecordPaymentController`, `RecordSecurityDepositController`, `VoidPaymentController`, `GetVendorPaymentsController`.
- **Design rules**: 16px+ body text, 48px+ buttons, high contrast, plain words ("Collect Payment", "Owes ₱3,000"), one primary action per screen, confirm summary before save, big success screen. Follow `frontend-ui-ux-design` and `tailwindcss-development` skills.
- **Decisions**: pending security deposits live on the new page; search-first layout (big search + QR scan), no vendor-card grid.
- **Build order**: Phase 0 → 1 → 2 → 4 → 3 → 5 (ship new page first; strip old page only after the new flow is verified).
- **Deliverables**:
    - [x] **Phase 0 — Safety net**:
        - [x] 0.1 Pest tests for `POST /rcc/vendors/{id}/record-payment` (success, duplicate OR, inactive tenancy, idempotency key).
        - [x] 0.2 Pest tests for `record-security-deposit` and `DELETE /rcc/payments/{id}/void` (reason required, OR gets `-VOID`).
        - [x] 0.3 Pest test: non-RCC roles get 403 on `/rcc/*`.
        - [x] 0.4 Confirm whether `partial` / `overdue` / "Collect" rows are fed by the QR flow (`GetVendorPaymentsController`); decides if they are dead code. (Confirmed: fed by QR flow `GetVendorPaymentsController`; not dead code in QR/record payments, will only be removed from Payment Transactions table in Phase 3).
    - [x] **Phase 1 — Backend: route + page data**:
        - [x] 1.1 Add `GET /rcc/record-payment` (`rcc.record-payment.index`) in the RCC route group.
        - [x] 1.2 `RecordPaymentPageController` renders `Revenue-clerk-collector/record-payments/Index` with `pendingDeposits` (extract Part B query from `IndexPaymentRecordController` into shared trait/method, no copy-paste).
        - [x] 1.3 JSON `GET /rcc/record-payment/search?q=` (vendor name / stall number, limit 10, active rentals only) + Pest test.
        - [x] 1.4 Keep `GET /rcc/vendors/{id}/payments` unchanged for owed-amount view.
        - [x] 1.5 Run `php artisan wayfinder:generate`.
    - [x] **Phase 2 — Frontend: Record Payments page** (`resources/js/pages/Revenue-clerk-collector/record-payments/`):
        - [x] 2.1 `Index.tsx` layout, breadcrumbs, title "Record Payments".
        - [x] 2.2 `VendorSearch.tsx`: large debounced search + big "Scan QR" button; reuse `QuickScanModal` / Alt+Q.
        - [x] 2.3 `VendorSummary.tsx`: vendor, stalls, plain-language amount owed per stall.
        - [x] 2.4 Big green "Collect Payment" per stall → reuse `ProcessPaymentModal`.
        - [x] 2.5 `PendingDeposits.tsx`: list above search; big "Record Deposit" → `ProcessSecurityDepositModal`.
        - [x] 2.6 Extract `handleRecordPayment`, `handleRecordPaymentSubmit`, `isDepositRequiredForPayment`, receipt auto-print, and offline queue wiring from `PaymentTransactionList.tsx` into hook `useRecordPaymentFlow` (shared with `QRCodeScanner`).
        - [x] 2.7 Success screen: "Payment recorded", OR number, Print Receipt, "Next vendor".
        - [x] 2.8 Empty / loading / offline states with plain messages.
    - [x] **Phase 3 — Payment Transactions read-only**:
        - [x] 3.1 Remove row buttons Collect / Record / Advance / Pay Bal / Pay Balance (mobile and desktop).
        - [x] 3.2 Remove `deposits` tab and pending-deposit rows; drop Part B from `IndexPaymentRecordController` and `pendingDepositsCount`; keep totals correct.
        - [x] 3.3 Remove payment modal mounts and unused handlers; delete dead `partial` / `overdue` themes if 0.4 confirms; type-check clean.
        - [x] 3.4 Keep View Details, receipt view/print, and Void (inside `ViewModal` only).
        - [x] 3.5 Add prominent "Record Payment" header link to the new page.
        - [x] 3.6 Keep instant client-side filtering per `AGENTS.md` (no query params, no `router.get`).
    - [x] **Phase 4 — Navigation & dashboard**:
        - [x] 4.1 "Record Payments" as first RCC sidebar item.
        - [x] 4.2 Large "Record Payment" quick-action on RCC dashboard.
        - [x] 4.3 `QRCodeScanner` success → Record Payments with vendor preselected.
        - [x] 4.4 Handle post-save `recordedPaymentId` flash on the new page.
    - [x] **Phase 5 — QA & polish**:
        - [x] 5.1 Offline queue: disconnect → record → reconnect → syncs once, no duplicates.
        - [x] 5.2 Double-click / idempotency on "Collect Payment" yields one payment.
        - [x] 5.3 Accessibility pass (contrast, focus order, keyboard-only, 200% zoom).
        - [x] 5.4 Responsive (tablet + mobile) and dark mode checks.
        - [x] 5.5 `vendor/bin/pint --dirty`, eslint, types check, full Pest run green.
        - [x] 5.6 Usability run-through: scan → collect → print in under 5 clicks.
- **Risks**: `QRCodeScanner` and offline queue share handlers with the list (do 2.6 before 3.x); removing Part B changes counts (update `Index.tsx` stats with 3.2); no tests exist today (Phase 0 mandatory).
