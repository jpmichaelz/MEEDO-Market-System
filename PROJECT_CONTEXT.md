# MEEDO Market System - Project Context

**Capstone Project Title:** "Design and Development of Vendor and Stall Monitoring for MEEDO of Balingasag with Mapping and Analytics."

## Overview

A vendor and stall rental monitoring and management system developed for the Municipal Economic Enterprise Development Office (MEEDO) of Balingasag, Misamis Oriental. Built with Laravel 12 and React using Inertia.js v2, featuring interactive SVG stall mapping, automated billing & payment tracking, official receipt generation, vendor rental applications, maintenance ticketing, activity logging, archive/restoration, and real-time administrative analytics.

## Tech Stack

- **Backend**: Laravel 12 (PHP 8.2+)
- **Frontend**: React 19 + Inertia.js v2 + TypeScript
- **Authentication**: Laravel Fortify
- **Routing & Actions**: Laravel Wayfinder, Tightenco/Ziggy
- **UI Components & Icons**: Radix UI, Lucide React, Framer Motion
- **Styling**: Tailwind CSS v4 (with centralized design tokens in `resources/js/consts/color.ts`)
- **Testing**: Pest 4 PHP Testing Framework
- **Reports, Exports & Backups**: Maatwebsite/Excel, Barryvdh/Laravel-Dompdf, Spatie/Laravel-Backup
- **Dev & Tooling**: Laravel Boost, Laravel Debugbar, Laravel Pint, Laravel Pail, Vite

## Directory Structure

### Backend (`app/`)

```
app/
├── Actions/               # Single-purpose domain action classes
│   ├── Fortify/           # User authentication & profile actions
│   ├── MarketSupervisor/  # Supervisor actions (e.g. approve/reject applications)
│   ├── Vendor/            # Vendor-specific actions
│   ├── ApproveRentalApplicationAndCreateTenancy.php
│   ├── GenerateMonthlyRentBills.php
│   ├── RecordRentalPayment.php
│   ├── RecordSecurityDeposit.php
│   ├── UpdateOverdueBills.php
│   └── VoidRentalPayment.php
├── Concerns/              # Reusable traits
├── Console/Commands/      # Artisan commands (billing, activity log cleanup, stall status sync)
├── Enums/                 # RentBillStatus, RentalPaymentStatus, UserRole
├── Exceptions/            # Custom application exceptions
├── Exports/               # Excel export classes (payments, stalls, vendors)
├── Http/
│   ├── Controllers/       # Role-organized HTTP controllers
│   │   ├── Auth/          # Authentication & verification controllers
│   │   ├── Head/          # Head admin (user management, system reports, audit)
│   │   ├── MarketSupervisor/ # Vendors, stalls, SVG mapping, applications, payments, walk-in import, maintenance
│   │   ├── RevenueClerkCollectorController/ # Payment transactions & payment history
│   │   ├── Settings/      # User profile, password, security settings
│   │   ├── Vendor/        # Vendor dashboard, my stalls, billing, payment history, LOI, maintenance tickets
│   │   ├── ActivityLogController.php # System activity logs with instant filtering
│   │   ├── HelpSupportController.php # Help documentation & support articles
│   │   └── NotificationController.php # In-app notification center & mark-as-read
│   ├── Middleware/        # Middleware (HandleInertiaRequests shared props, role guards)
│   ├── Requests/          # Form request validation classes
│   ├── Resources/         # Inertia & API resources
│   └── Responses/         # Custom response objects
├── Imports/               # Excel/CSV imports (e.g. WalkInVendorsImport)
├── Jobs/                  # Queued background jobs (e.g. RunAutoBackup)
├── Models/                # Eloquent models
├── Notifications/         # Laravel notification classes (database, mail, SMS)
├── Observers/             # Model observers
├── Policies/              # Authorization policies
├── Providers/             # Service providers
└── Services/              # Core business services
    ├── Cache/             # DashboardCacheService, ReferenceDataCacheService
    ├── Help/              # HelpService & knowledge base utilities
    ├── ActivityLogger.php # Centralized audit & event logging
    ├── ActivityLogCleanupService.php # Automatic retention & log pruning
    ├── HttpSmsService.php # SMS gateway integration
    ├── NavigationBadgeService.php # Dynamic sidebar/header badge counters
    ├── NotificationService.php # Centralized notification dispatcher
    ├── NumberToWordsService.php # Currency to words for official receipts
    ├── StallService.php   # Stall allocation, SVG coordinate mapping, status management
    └── VendorService.php  # Vendor onboarding, verification, profile services
```

### Frontend (`resources/js/`)

```
resources/js/
├── actions/               # Wayfinder auto-generated TypeScript action helpers
├── components/            # Reusable UI components
│   ├── ui/                # Base primitives (buttons, dialogs, drawers, badges, dropdowns, sheet)
│   ├── notifications/     # Notification drawer, list, and item components
│   ├── stall-map/         # Interactive SVG map canvas, controls, and stall cards
│   ├── mobile-nav/        # Responsive mobile action sheet and vendor bottom navigation
│   ├── sidebar/           # Role-based sidebar menu items, navigation links, and badges
│   ├── Print/             # Official thermal receipt and ledger print templates
│   └── common/            # Tables, search bars, empty states, stat widgets
├── consts/                # Centralized constants & color design tokens
│   └── color.ts           # Canonical stall colors, themes, status badges, chart palettes
├── data/                  # Static reference data & mapping geometries
├── hooks/                 # Custom React hooks (useRealTimeNotifications, useDebounce, useBodyScrollLock)
├── layouts/               # Role-based shell layouts (AppLayout, VendorLayout, AuthLayout)
├── lib/                   # Utilities, class merger (cn), and formatting helpers
├── pages/                 # Inertia page views
│   ├── ActivityLogs/      # System audit logs with instant client-side filtering
│   ├── Archive/           # Dedicated archive repository & soft-deleted record restoration
│   ├── Head/              # Head Admin dashboard, user management, analytics
│   ├── Help/              # Help center, documentation, and user guides
│   ├── Landing-Page/      # Public landing page with market directory & info
│   ├── Market-Supervisor/ # Supervisor dashboard, stalls, map, applications, payments, ledger, maintenance
│   ├── Notifications/     # Notification center & history
│   ├── Revenue-clerk-collector/ # Payment terminal, live QR scanner, ledger, transaction history
│   ├── Vendor/            # Vendor dashboard, LOI, multi-step application wizard, stalls, billing, ledger, tickets
│   ├── auth/              # Login, registration, password reset, two-factor
│   ├── dashboard/         # Role redirect & overview hub
│   └── settings/          # Profile, password, two-factor, notification preferences
├── providers/             # React context providers (Theme, Toast, Auth)
├── routes/                # Wayfinder auto-generated route functions
├── types/                 # TypeScript interfaces and backend model types
├── utils/                 # Formatting, currency, dates, stall status utilities, printable ledger helpers
└── wayfinder/             # Wayfinder runtime helpers
```

## Shared Design Tokens (`resources/js/consts/color.ts`)

`resources/js/consts/color.ts` is the single source of truth for color tokens and styling utilities across the entire frontend application. Always import via `@/consts/color`.

Key features include:

- **Canonical SVG Stall Colors (`STALL_SVG_COLORS`)**: Map fill, stroke, hover, and active states for `available`, `occupied`, `reserved`, `maintenance`, and `under_review`.
- **Stall Drawer Themes (`STALL_DRAWER_STATUS_THEMES`, `getStallDrawerStatusTheme`)**: Badges, gradients, and icon themes for supervisor/admin stall inspection drawers.
- **Vendor Stall Drawer Themes (`getStallDrawerVendorTheme`)**: Vendor-facing stall overview themes.
- **Account & Payment Status Badges (`getAccountStatusClasses`, `getPaymentStatusClasses`)**: Consistent Tailwind utility strings for tables and cards.
- **Role Badges (`getRoleColor`)**: Standardized badge colors for `head`, `market_supervisor`, `revenue_clerk_collector`, and `vendor`.
- **Chart & Analytics Palettes**: High-contrast, theme-consistent color sets for operational dashboards.

> [!IMPORTANT]
> Never hardcode hexadecimal stall colors or arbitrary color classes in components. Always utilize tokens and helper functions exported from `@/consts/color`.

## Core Entities & Models

- **User** (`user_id`): System accounts with roles defined by `UserRole` enum (`vendor`, `market_supervisor`, `revenue_clerk_collector`, `head`).
    - _Relationships_: `vendor()`, `staff()`, `activityLogs()`
- **Vendor** (`vendor_id`): Registered market vendors.
    - _Attributes_: `first_name`, `last_name`, `email`, `contact_number`, `account_status`, `approval_status`, `qr_code`
    - _Relationships_: `user()`, `supervisor()`, `letterOfIntent()`, `stallRentals()`, `maintenanceTickets()`
- **Stall** (`stall_id`): Individual market stalls.
    - _Attributes_: `section_id`, `establishment_id`, `stall_number`, `rental_rate`, `status`, `svg_cell_id`
    - _Relationships_: `section()`, `establishment()`, `stallRentals()`, `rentalApplications()`
- **RentalApplication** (`application_id`): Formal stall applications submitted by vendors.
    - _Attributes_: `vendor_id`, `stall_id`, `application_status` (`pending`, `under_review`, `approved`, `rejected`, `selected_for_raffle`, `raffle_winner`), `submitted_at`, `reviewed_at`, `reviewed_by`
    - _Relationships_: `vendor()`, `stall()`, `reviewer()`
- **StallRental** (`rental_id`): Active tenancy agreements / leases.
    - _Attributes_: `vendor_id`, `stall_id`, `start_date`, `end_date`, `monthly_rate`, `security_deposit_status`, `deposit_amount`, `deposit_paid_at`, `rental_status` (`active`, `pending`, `terminated`, `completed`)
    - _Relationships_: `vendor()`, `stall()`, `rentalBills()`, `maintenanceTickets()`
- **RentalBill** (`bill_id`): Monthly rental invoices generated for tenancies.
    - _Attributes_: `rental_id`, `bill_number`, `billing_month`, `due_date`, `amount_due`, `amount_paid`, `status` (`RentBillStatus`: `unpaid`, `partial`, `paid`, `overdue`), `notes`
    - _Relationships_: `rental()`, `rentalPayments()`
- **RentalPayment** (`payment_id`): Recorded payment transactions.
    - _Attributes_: `rental_id`, `bill_id`, `receipt_number`, `amount`, `payment_date`, `payment_method` (`cash`, `gcash`, `bank_transfer`), `status` (`RentalPaymentStatus`: `completed`, `voided`), `collected_by`
    - _Relationships_: `rental()`, `bill()`, `collector()`
- **MaintenanceTicket** (`ticket_id`): Stall maintenance and repair requests.
    - _Attributes_: `rental_id`, `vendor_id`, `issue_type`, `priority`, `status`, `description`, `reported_at`, `resolved_at`, `assigned_to`
    - _Relationships_: `stallRental()`, `vendor()`, `assignedStaff()`
- **LetterOfIntent** (`loi_id`): Preliminary intent documents filed by prospective or existing vendors.
    - _Relationships_: `vendor()`
- **Establishment** (`establishment_id`): Physical market buildings/locations (e.g. Public Market).
- **Section** (`section_id`): Market zones/sections (e.g., Fish, Meat, Dry Goods, Fruits/Vegetables).
- **Staff** (`staff_id`): Administrative personnel profiles (Head Admin, Market Supervisor, Revenue Collector).
- **ActivityLog** (`id`): Centralized audit trail with subject morphs, causer tracking, and automated retention cleanup.

## User Roles & Permissions

1. **Head (System Administrator)**:
    - Full administrative oversight, user lifecycle management (create/edit/archive staff).
    - System-wide revenue, stall occupancy, and collection performance analytics.
    - Comprehensive audit log inspection, activity log clearing, and database backup management.

2. **Market Supervisor**:
    - Vendor onboarding, document verification, account approval/rejection, and unapproved vendor cleanup.
    - Interactive SVG stall mapping configuration and real-time stall status monitoring.
    - Rental application review, conflict detection, raffle draw resolution for contested stalls, and early manual selection warnings.
    - Tenancy creation, security deposit tracking, contract termination, and walk-in vendor batch import.
    - Vendor rent bills inspection, market rental ledger access, and maintenance ticket triage/assignment.

3. **Revenue Clerk Collector (RCC)**:
    - Payment collection terminal with instant bill lookup, camera QR code scanning, and manual search.
    - Advance payment settlement: automatic forward-bill generation for multi-month advance payments and partial billing calculations.
    - Security deposit recording and official receipt generation with number-to-words currency format.
    - Comprehensive market rental ledger views, payment transaction reconciliation, and safe payment voiding.

4. **Vendor**:
    - Letter of Intent (LOI) submission and tracking.
    - Multi-step rental application wizard with personal information capture, interactive SVG stall selection, conflict awareness, and draft saving.
    - Dashboard status tracker (`ApplicationStatusTrackerCard`), raffle victory celebration modal, and security deposit deadline countdown (`SecurityDepositCountdownCard`).
    - Assigned stalls monitoring (`MyStall`), monthly invoices, payment history, and printable market rental ledger.
    - Maintenance ticket submission with priority levels, categorization, and resolution tracking.

## Key Features & Architectural Highlights

- **Interactive SVG Stall Mapping & Spatial Selection**: Dynamic two-floor SVG map with responsive pan/zoom controls, section highlighting, click-to-inspect drawers, floating map legend, and real-time status styling driven by `@/consts/color`. Integrated into both supervisor management and the vendor application wizard.
- **Multi-Step Rental Application Wizard**: Stepper-based application flow (`HorizontalStepper`, `PersonalInfoStep`, `StallSelectionStep`, `ReviewStep`) with client-side form validation, real-time stall availability checks, and draft persistence.
- **Contested Stall Conflict Resolution & Raffle System**: Automated detection of overlapping applications for the same stall. Supervisors can conduct animated raffle draws (`RaffleDrawModal`) to fairly allocate stalls or execute early manual selections with safety confirmation dialogs (`EarlyManualSelectionWarningDialog`), notifying winners and updating application statuses.
- **Camera QR Code Scanner & Rapid Collection Terminal**: Integrated webcam/device QR scanner (`QRCodeScanner.tsx`) in the RCC payment interface for rapid vendor identification, invoice matching, partial/full payments, and security deposit processing.
- **Advance Payment Auto-Settlement Engine**: Intelligent billing processor (`RecordRentalPayment`) that calculates multi-month advance payments, automatically generates future monthly invoices, settles paid bills, and creates partial remainder bills seamlessly.
- **Market Rental Ledger & Printing Suite**: Unified ledger system (`LedgerPage.tsx`) accessible across Supervisor, RCC, and Vendor roles providing running balance calculation, debit/credit records, and printable statements (`printMarketRentalLedger.ts`) alongside thermal receipt printing.
- **Automated Billing Engine**: Scheduled command (`GenerateMonthlyRentBills`) automating monthly bill generation with overdue tracking and late fee handling.
- **Official Receipt & Invoice Generation**: PDF receipt generation using Barryvdh/Dompdf with number-to-words currency conversion.
- **Walk-in Vendor Import**: Two-step preview-and-commit CSV/Excel importer with validation and duplicate checking.
- **Client-Side Instant In-Memory Filtering**: High-performance local React state filtering for tabular views (Rental Applications, Maintenance Tickets, Activity Logs, Archive) without full-page reloads or URL clutter.
- **Real-Time Notification Ecosystem & Action Banners**: Multi-channel notification pipeline with in-app drawer polling (`useRealTimeNotifications`), unread count badges (`NavigationBadgeService`), and SMS alerts (`HttpSmsService`).
- **Vendor Dashboard Action Hub**: Dashboard featuring real-time status trackers (`ApplicationStatusTrackerCard`), security deposit countdown timers (`SecurityDepositCountdownCard`), overdue payment alerts, and quick access to assigned stalls.
- **Data Caching Layer**: High-speed metric aggregation via `DashboardCacheService` and reference caching via `ReferenceDataCacheService`.
- **Audit & Archiving with Tenancy Safety Guards**: Automated activity logging via `ActivityLogger` with role-scoped viewing and soft-delete record restoration. Vendor archival (`DeleteVendorController`) enforces a strict business guard preventing vendors with active or pending tenancies from being archived or purged without prior contract termination. Soft-deleting inactive vendors preserves all financial history (bills and payments) in the Archive repository (`/archive`), with support for one-click restoration or permanent purge by Head Admins and Supervisors.

## Testing Architecture

The project maintains comprehensive test coverage using **Pest 4**:

- **Feature Tests** (`tests/Feature/`):
    - `Auth/`: Authentication, password resets, role redirection, and session security.
    - `Head/`: User management, staff creation/archival, and executive report endpoints.
    - `MarketSupervisor/`: Stall management, application review, contract creation, vendor onboarding, raffle execution (`SupervisorRentalApplicationActionTest.php`), and active tenancy guard validation (`SupervisorVendorManagementTest.php`).
    - `RevenueClerkCollector/`: Payment processing, receipt numbers, bill reconciliation, and voiding safety.
    - `Vendor/`: Vendor billing, LOI, my stall views, payment history, rental application wizard & draft validation (`VendorRentalApplicationActionTest.php`), and dashboard modals.
    - `AdvancePaymentTest.php`: Multi-month advance payments, forward-bill auto-generation, partial billing remainders, and HTTP endpoint settlement.
    - `MaintenanceTicketTest.php`: Ticket submission, status transition, and assignment workflows.
    - `PaymentSafetyGuardsTest.php`: Security guards against double-payment, overpayment, and invalid voids.
    - `RentalApplicationLifecycleTest.php`: End-to-end application lifecycle from submission to active tenancy.
    - `SoftDeleteTest.php`: Vendor archival (soft-delete), active tenancy guard validation, restoration, permanent deletion, and payment/bill preservation.
    - `StallAvailabilityValidationTest.php`: Real-time stall reservation validation and concurrent application guards.
    - `StallMappingApiTest.php` & `StallMappingPerformanceTest.php`: Map coordinate queries and payload benchmarks.
    - `ActivityLogTest.php`: Role-based log visibility and cleanup schedules.
    - `NavigationBadgeServiceTest.php`: Badge counter accuracy for all roles.

## Development & Testing Commands

```bash
# Start full development environment (Laravel Server, Queue Worker, Vite)
composer run dev

# Start development environment with SSR
composer run dev:ssr

# Run full test suite (config clear, Pint lint check, Pest tests)
composer test

# Run code style formatting (Laravel Pint)
composer lint

# Run specific Pest test file
vendor/bin/pest tests/Feature/Vendor/VendorPaymentHistoryTest.php

# Start Vite dev server only
npm run dev
```

## Important Development Guidelines

- **Agent Guidelines**: Always consult `.agents/skills/` and [AGENTS.md](file:///c:/laragon/www/MEEDO-Market-System/AGENTS.md) before implementing changes.
- **Clean Routing**: Use Wayfinder route and action helpers (`@/routes`, `@/actions`) instead of hardcoded strings.
- **Instant In-Memory Filtering**: Views with tab/status filters (e.g. Vendor Rental Applications, Maintenance Tickets, Activity Logs, Archive) must filter in local React state without triggering full Inertia page visits or unnecessary query parameter spam.
- **Consistent Styling**: Maintain design tokens from `@/consts/color` with Tailwind CSS v4 and avoid arbitrary hex codes.
- **Service & Action Architecture**: Keep controllers thin by delegating business logic and state transitions to dedicated `Actions/` and `Services/`.
