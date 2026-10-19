# MEEDO Market System - Project Context

**Capstone Project Title:**  
*"Design and Development of Vendor and Stall Monitoring for MEEDO of Balingasag with Mapping and Analytics."*

---

> [!NOTE]
> **Modular Documentation Available**: This project documentation is organized modularly in the [`docs/`](docs/README.md) directory:
> - 🏛️ **[Architecture Context](docs/architecture.md)** — Backend/frontend structure, design tokens, data flows, and caching.
> - 🗃️ **[Domain Models & Schema](docs/domain-models.md)** — Models, database relationships, enums, and permissions matrix.
> - 🚀 **[Features & Business Logic](docs/features.md)** — Interactive SVG mapping, application wizard, raffle draw, RCC payments, advance billing, and ledger.
> - 🧪 **[Testing & Quality Assurance](docs/testing.md)** — Pest 4 test architecture and critical business test suites.
> - 🛠️ **[Development & Operations Guide](docs/development-guide.md)** — Setup, commands, and mandatory engineering guidelines.
> - 📑 **[Reports, Audits & Runbooks](docs/README.md#reports-audits--operational-guides)** — Deployment, Security, Audit, Roadmap, QA checklist, and Demo script.

---

## 1. Overview

The **MEEDO Market System** is a vendor and stall monitoring, mapping, billing, and municipal enterprise management system developed for the **Municipal Economic Enterprise Development Office (MEEDO)** of Balingasag, Misamis Oriental.

Built with **Laravel 12** and **React 19** using **Inertia.js v2**, it features an interactive two-floor SVG stall map, automated monthly billing and overdue calculations, multi-month advance payment auto-settlement, live QR code scanning and receipt generation, vendor application workflows with raffle dispute resolution, field collector offline synchronization, maintenance ticketing, and real-time administrative analytics.

---

## 2. Tech Stack

- **Backend**: Laravel 12 (PHP 8.2+)
- **Frontend**: React 19 + Inertia.js v2 + TypeScript
- **Authentication**: Laravel Fortify (Session-based `web` guard)
- **Routing & Actions**: Laravel Wayfinder, Tightenco/Ziggy
- **UI Components & Icons**: Radix UI, Lucide React, Framer Motion
- **Styling**: Tailwind CSS v4 (with centralized design tokens in `resources/js/consts/color.ts`)
- **Testing**: Pest 4 PHP Testing Framework
- **Reports, Exports & Backups**: Maatwebsite/Excel, Barryvdh/Laravel-Dompdf, Spatie/Laravel-Backup
- **Dev & Tooling**: Laravel Boost, Laravel Debugbar, Laravel Pint, Laravel Pail, Vite, PWA Workbox

---

## 3. High-Level Directory Structure

### Backend (`app/`)

```
app/
├── Actions/               # Single-purpose domain action classes
│   ├── Fortify/           # User authentication & profile actions
│   ├── MarketSupervisor/  # Supervisor actions (e.g. terminate stall rental)
│   ├── Vendor/            # Vendor actions (e.g. request termination)
│   ├── ApproveRentalApplicationAndCreateTenancy.php
│   ├── GenerateMonthlyRentBills.php
│   ├── RecordRentalPayment.php
│   ├── RecordSecurityDeposit.php
│   ├── UpdateOverdueBills.php
│   └── VoidRentalPayment.php
├── Concerns/              # Reusable traits
├── Console/Commands/      # Artisan commands (billing engine, log retention, stall sync)
├── Enums/                 # RentBillStatus, RentalPaymentStatus, UserRole
├── Exceptions/            # Custom application exceptions with production-safe handlers
├── Exports/               # Excel export classes (payments, stalls, vendors)
├── Http/
│   ├── Controllers/       # Role-organized HTTP controllers
│   │   ├── Api/           # High-throughput API & offline sync endpoints
│   │   ├── Auth/          # Authentication & password management controllers
│   │   ├── Head/          # Head admin (user management, system reports, audit)
│   │   ├── MarketSupervisor/ # Vendors, stalls, SVG mapping, applications, payments, walk-in
│   │   ├── RevenueClerkCollectorController/ # Payments, live QR scanner, ledger, receipts
│   │   ├── Settings/      # User profile, password, security settings
│   │   ├── Vendor/        # Vendor dashboard, my stalls, billing, ledger, LOI, tickets
│   │   ├── ActivityLogController.php # System activity logs with instant filtering
│   │   ├── HelpSupportController.php # Help documentation & support articles
│   │   └── NotificationController.php # In-app notification center & mark-as-read
│   ├── Middleware/        # Middleware (HandleInertiaRequests, role guards, security headers)
│   ├── Requests/          # Form request validation classes
│   ├── Resources/         # Inertia & API resources
│   └── Responses/         # Custom response objects
├── Imports/               # Excel/CSV imports (e.g. WalkInVendorsImport)
├── Jobs/                  # Queued background jobs (e.g. RunAutoBackup)
├── Models/                # Eloquent models
├── Notifications/         # Laravel notification classes (database, mail, SMS)
├── Observers/             # Model observers (Audit logging)
├── Policies/              # Authorization policies
├── Providers/             # Service providers
└── Services/              # Core business services
    ├── Analytics/         # MarketAnalyticsService
    ├── Cache/             # DashboardCacheService, ReferenceDataCacheService
    ├── Help/              # HelpService & knowledge base utilities
    ├── Reports/           # ReportGenerationService
    ├── ActivityLogger.php # Centralized audit & event logging
    ├── ActivityLogCleanupService.php # Automatic retention & log pruning
    ├── HttpSmsService.php # SMS gateway integration
    ├── NavigationBadgeService.php # Dynamic sidebar/header badge counters
    ├── NotificationService.php # Centralized notification dispatcher
    ├── NumberToWordsService.php # Currency to words for official receipts
    ├── OfficialReceiptService.php # Receipt numbering & formatting
    ├── OfflineSyncService.php # Field offline collection sync engine
    ├── PaymentLedgerService.php # Running balance calculation & statements
    ├── StallService.php   # Stall allocation, SVG coordinate mapping, status management
    ├── VendorQrCodeService.php # Digital stall pass & QR generation
    └── VendorService.php  # Vendor onboarding, verification, profile services
```

### Frontend (`resources/js/`)

```
resources/js/
├── actions/               # Wayfinder auto-generated TypeScript action helpers
├── components/            # Reusable UI components
│   ├── ui/                # Base primitives (buttons, dialogs, drawers, badges, sheet)
│   ├── notifications/     # Notification drawer, list, and item components
│   ├── stall-map/         # Interactive SVG map canvas, controls, and stall cards
│   ├── mobile-nav/        # Responsive mobile action sheet and vendor bottom navigation
│   ├── sidebar/           # Role-based sidebar menu items, navigation links, and badges
│   ├── Print/             # Official thermal receipt and ledger print templates
│   └── common/            # Tables, search bars, empty states, stat widgets
├── consts/                # Centralized constants & color design tokens
│   └── color.ts           # Canonical stall colors, themes, status badges, chart palettes
├── data/                  # Static reference data & mapping geometries
├── hooks/                 # Custom React hooks (useRealTimeNotifications, useDebounce, etc.)
├── layouts/               # Role-based shell layouts (AppLayout, VendorLayout, AuthLayout)
├── lib/                   # Utilities, class merger (cn), and formatting helpers
├── pages/                 # Inertia page views
│   ├── ActivityLogs/      # System audit logs with instant client-side filtering
│   ├── Archive/           # Dedicated archive repository & soft-deleted record restoration
│   ├── Head/              # Head Admin dashboard, user management, analytics
│   ├── Help/              # Help center, documentation, and user guides
│   ├── Landing-Page/      # Public landing page with market directory & LOI wizard
│   ├── Market-Supervisor/ # Supervisor dashboard, stalls, map, applications, payments, ledger
│   ├── Notifications/     # Notification center & history
│   ├── Revenue-clerk-collector/ # Payment terminal, live QR scanner, ledger, receipts
│   ├── Vendor/            # Vendor dashboard, LOI, multi-step wizard, stalls, billing, tickets
│   ├── auth/              # Login, registration, password reset, two-factor
│   ├── dashboard/         # Role redirect & overview hub
│   └── settings/          # Profile, password, two-factor, notification preferences
├── providers/             # React context providers (Theme, Toast, Auth)
├── routes/                # Wayfinder auto-generated route functions
├── types/                 # TypeScript interfaces and backend model types
├── utils/                 # Formatting, currency, dates, stall status utilities, printable ledger helpers
└── wayfinder/             # Wayfinder runtime helpers
```

---

## 4. Shared Design Tokens (`resources/js/consts/color.ts`)

`resources/js/consts/color.ts` is the single source of truth for color tokens and styling utilities across the entire frontend application. Always import via `@/consts/color`.

- **Canonical SVG Stall Colors (`STALL_SVG_COLORS`)**: Map fill, stroke, hover, and active states for `available`, `occupied`, `reserved`, `maintenance`, and `under_review`.
- **Stall Drawer Themes (`STALL_DRAWER_STATUS_THEMES`, `getStallDrawerStatusTheme`)**: Badges, gradients, and icon themes for supervisor/admin stall inspection drawers.
- **Vendor Stall Drawer Themes (`getStallDrawerVendorTheme`)**: Vendor-facing stall overview themes.
- **Account & Payment Status Badges (`getAccountStatusClasses`, `getPaymentStatusClasses`)**: Consistent Tailwind utility strings for tables and cards.
- **Role Badges (`getRoleColor`)**: Standardized badge colors for `head`, `market_supervisor`, `revenue_clerk_collector`, and `vendor`.
- **Chart & Analytics Palettes**: High-contrast, theme-consistent color sets for operational dashboards.

---

## 5. Core Entities & Models

- **`User`** (`user_id`): System accounts with roles defined by `UserRole` enum (`vendor`, `market_supervisor`, `revenue_clerk_collector`, `head`).
- **`Staff`** (`staff_id`): Administrative personnel profiles (Head Admin, Market Supervisor, Revenue Collector).
- **`Vendor`** (`vendor_id`): Registered market vendors with digital QR pass (`qr_code`).
- **`Establishment`** (`establishment_id`): Physical market buildings/locations (e.g. Public Market).
- **`Section`** (`section_id`): Market zones/sections (e.g., Fish, Meat, Dry Goods, Vegetables).
- **`Stall`** (`stall_id`): Individual market stalls with SVG cell mappings.
- **`RentalApplication`** (`application_id`): Formal stall applications submitted by vendors.
- **`StallRental`** (`rental_id`): Active tenancy agreements / leases.
- **`RentalBill`** (`bill_id`): Monthly rental invoices generated for tenancies.
- **`RentalPayment`** (`payment_id`): Recorded payment transactions.
- **`PaymentAllocation`** (`allocation_id`): Granular payment-to-bill allocation tracking for advance/partial payments.
- **`MaintenanceTicket`** (`ticket_id`): Stall maintenance and repair requests with photo attachments.
- **`LetterOfIntent`** (`loi_id`): Preliminary intent documents filed by vendors.
- **`ActivityLog`** (`id`): Centralized audit trail with subject morphs and causer tracking.
- **`OfflineSyncLog`** (`sync_id`): Audit record for field collector offline sync batches.

---

## 6. Key Features & Architectural Highlights

- **Interactive SVG Stall Mapping & Spatial Selection**: Dynamic two-floor SVG map with pan/zoom controls, section highlighting, click-to-inspect drawers, floating map legend, and real-time status styling driven by `@/consts/color`.
- **Multi-Step Rental Application Wizard**: Stepper-based flow (`HorizontalStepper`, `PersonalInfoStep`, `StallSelectionStep`, `ReviewStep`) with client-side form validation, real-time stall availability checks, and draft persistence.
- **Contested Stall Conflict Resolution & Raffle System**: Automated detection of overlapping applications for the same stall. Supervisors conduct animated raffle draws (`RaffleDrawModal`) or execute early manual selections with safety confirmation dialogs (`EarlyManualSelectionWarningDialog`).
- **Camera QR Code Scanner & Rapid Collection Terminal**: Integrated webcam/device QR scanner (`QRCodeScanner.tsx`) in the RCC payment interface for rapid vendor identification, invoice matching, partial/full payments, and security deposit processing.
- **Advance Payment Auto-Settlement Engine**: Intelligent billing processor (`RecordRentalPayment`) that calculates multi-month advance payments, automatically generates future monthly invoices, settles paid bills, and creates partial remainder bills seamlessly.
- **Market Rental Ledger & Printing Suite**: Unified ledger system (`PaymentLedgerService`) providing running balance calculations, debit/credit records, and printable statements (`printMarketRentalLedger.ts`) alongside thermal receipt printing.
- **Automated Billing Engine**: Scheduled command (`GenerateMonthlyRentBills`) automating monthly bill generation with overdue tracking and late fee handling.
- **Offline Sync Engine for Field Collectors**: Allows collectors to record payments in low-connectivity areas with local storage and sync in atomic batches (`/api/v1/sync/batch`).
- **Maintenance & Incident Ticketing**: Photo upload and priority-based tracking system for stall repairs.
- **Client-Side Instant In-Memory Filtering**: High-performance local React state filtering for tabular views (Rental Applications, Maintenance Tickets, Activity Logs, Archive) without full-page reloads or URL clutter.
- **Tenancy Safety Guards on Archiving**: Vendor archival enforces a strict business guard preventing vendors with active or pending tenancies from being archived or purged without prior contract termination. Soft-deleted records remain restorable in `/archive` with all financial history intact.

---

## 7. Important Development Guidelines

- **Consult Modular Docs**: Refer to [`docs/architecture.md`](docs/architecture.md), [`docs/domain-models.md`](docs/domain-models.md), [`docs/features.md`](docs/features.md), [`docs/testing.md`](docs/testing.md), and [`docs/development-guide.md`](docs/development-guide.md).
- **Clean Routing**: Use Wayfinder route and action helpers (`@/routes`, `@/actions`) instead of hardcoded strings.
- **Instant In-Memory Filtering**: Views with tab/status filters must filter in local React state without triggering full Inertia page visits or unnecessary query parameter spam.
- **Consistent Styling**: Maintain design tokens from `@/consts/color` with Tailwind CSS v4 and avoid arbitrary hex codes.
- **Service & Action Architecture**: Keep controllers thin by delegating business logic and state transitions to dedicated `Actions/` and `Services/`.
