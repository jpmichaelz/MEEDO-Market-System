# MEEDO Market System - System Architecture

This document describes the architectural blueprints, directory patterns, data flow mechanisms, and design systems of the MEEDO Market System.

---

## 1. High-Level System Architecture

The MEEDO Market System follows a **modern monolithic architecture with a unified client-server interface**:

- **Server**: Laravel 12 acts as the authoritative application server, handling routing, authorization, domain actions, database transactions, background jobs, and scheduled tasks.
- **Client**: React 19 rendered as an Inertia.js v2 Single Page Application (SPA), avoiding full browser reloads while retaining standard server-side routing paradigms.
- **Communication Protocol**: Standard session-cookie authenticated HTTP requests for page navigation and Inertia prop passing; targeted JSON endpoints for high-throughput map coordinates and offline sync batching.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT BROWSER                                 │
│  React 19 + TypeScript  ·  Inertia.js v2 SPA  ·  Radix UI / Tailwind CSS v4 │
│  Shared Design Tokens (@/consts/color)  ·  Wayfinder (@/routes, @/actions)   │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ HTTP / JSON (Session Authenticated)
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           LARAVEL 12 BACKEND                                │
│                                                                             │
│  [Middleware Pipeline]                                                      │
│    AuthenticateSession ➔ RoleMiddleware ➔ VendorApproval ➔ AddSecurityHdrs │
│                                                                             │
│  [HTTP Layer]                                                               │
│    Inertia Controllers (Thin) ➔ Form Requests ➔ Policies                    │
│                                                                             │
│  [Domain & Business Logic Layer]                                            │
│    ├── Dedicated Action Classes (Single-purpose state mutators)             │
│    └── Core Domain Services (Stalls, Payments, Ledger, Offline, Analytics)  │
│                                                                             │
│  [Caching & Storage Layer]                                                  │
│    ├── DashboardCacheService & ReferenceDataCacheService                    │
│    └── Eloquent ORM ➔ MySQL Database (Indexed & Foreign Key Constrained)   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Backend Architecture (`app/`)

### 2.1 Directory Structure & Organization

```
app/
├── Actions/               # Single-purpose domain action classes (Transaction-safe)
│   ├── Fortify/           # User authentication, registration, & password actions
│   ├── MarketSupervisor/  # Supervisor actions (TerminateStallRental)
│   ├── Vendor/            # Vendor actions (RequestStallTermination)
│   ├── ApproveRentalApplicationAndCreateTenancy.php
│   ├── GenerateMonthlyRentBills.php
│   ├── RecordRentalPayment.php
│   ├── RecordSecurityDeposit.php
│   ├── UpdateOverdueBills.php
│   └── VoidRentalPayment.php
├── Concerns/              # Shared behavioral traits
├── Console/Commands/      # Artisan commands (billing engine, log cleanup, stall sync)
├── Enums/                 # Strongly typed enums (UserRole, RentBillStatus, RentalPaymentStatus)
├── Exceptions/            # Custom application exceptions with production-safe handlers
├── Exports/               # Excel report export classes (payments, stalls, vendors)
├── Http/
│   ├── Controllers/       # Thin HTTP controllers grouped by user role
│   │   ├── Api/           # High-performance API endpoints (e.g. OfflineSyncController)
│   │   ├── Auth/          # Password management & force-change controllers
│   │   ├── Head/          # System administrator controllers (user lifecycle, audit)
│   │   ├── MarketSupervisor/ # Stalls, SVG map, applications, payments, ledger, walk-in
│   │   ├── RevenueClerkCollectorController/ # Payments, QR scanner, ledger, receipts
│   │   ├── Settings/      # User security and profile controllers
│   │   ├── Vendor/        # Vendor portal, my stalls, LOI, wizard, billing, tickets
│   │   ├── ActivityLogController.php
│   │   ├── HelpSupportController.php
│   │   └── NotificationController.php
│   ├── Middleware/        # Guards (HandleInertiaRequests, RoleMiddleware, VendorApproval)
│   ├── Requests/          # Form request classes with validation and authorization
│   ├── Resources/         # Inertia & API data transformation resources
│   └── Responses/         # Custom HTTP response classes
├── Imports/               # Batch Excel/CSV data import classes
├── Jobs/                  # Background queued jobs (e.g. RunAutoBackup)
├── Models/                # Eloquent models with typed casts and explicit relationships
├── Notifications/         # Multi-channel notification classes (Database, Mail, SMS)
├── Observers/             # Model lifecycle observers (Activity log hooks)
├── Policies/              # Granular authorization policies
├── Providers/             # Application service providers
└── Services/              # Complex domain services
    ├── Analytics/         # MarketAnalyticsService
    ├── Cache/             # DashboardCacheService, ReferenceDataCacheService
    ├── Help/              # HelpService
    ├── Reports/           # ReportGenerationService
    ├── ActivityLogger.php # Centralized audit logging
    ├── ActivityLogCleanupService.php
    ├── HttpSmsService.php # SMS gateway provider
    ├── NavigationBadgeService.php # Dynamic sidebar/header counter aggregator
    ├── NotificationService.php
    ├── NumberToWordsService.php # Receipt currency-to-words converter
    ├── OfficialReceiptService.php # Receipt numbering & formatting
    ├── OfflineSyncService.php # Offline transaction batch processing engine
    ├── PaymentLedgerService.php # Ledger calculation & running balances
    ├── StallService.php   # Stall allocation & SVG coordinate management
    ├── VendorQrCodeService.php # Digital pass & QR generation
    └── VendorService.php  # Vendor onboarding & profiling
```

### 2.2 Design Patterns: Thin Controllers, Actions & Domain Services

1. **Thin Controllers**: Controllers never contain database queries or business computations directly. They validate incoming requests (via Form Requests), invoke an Action or Service, and return an Inertia render or JSON response.
2. **Single-Purpose Action Classes (`app/Actions/`)**: Used whenever a critical state mutation occurs (e.g. approving a stall application and creating a tenancy, recording payments, voiding payments). Every Action runs inside a DB transaction where applicable to guarantee atomic execution.
3. **Domain Services (`app/Services/`)**: Used for reusable calculations, external system integrations, and multi-model business logic (e.g. `PaymentLedgerService`, `StallService`, `OfflineSyncService`, `MarketAnalyticsService`).

### 2.3 Caching Strategy

- **`ReferenceDataCacheService`**: Caches static market metadata (Establishments, Sections, Stall baseline configs) with automatic invalidation on updates.
- **`DashboardCacheService`**: Aggregates high-cost administrative KPIs (occupancy rates, collection totals, pending application counts) with tag-based caching to maintain sub-second response times.

---

## 3. Frontend Architecture (`resources/js/`)

### 3.1 Directory Structure & Organization

```
resources/js/
├── actions/               # Wayfinder auto-generated TypeScript action invokers
├── components/            # Reusable UI component library
│   ├── common/            # Tables, search bars, stat cards, empty states
│   ├── mobile-nav/        # Bottom navigation bar & mobile action sheet
│   ├── notifications/     # Notification drawer, item cards, and indicator badges
│   ├── Print/             # Official thermal receipt and ledger print templates
│   ├── sidebar/           # Role-based sidebar menu items, navigation links, and badges
│   ├── stall-map/         # Interactive SVG map canvas, zoom/pan controls, stall drawers
│   └── ui/                # Radix UI primitives (Button, Dialog, Drawer, Sheet, Input)
├── consts/                # Single source of truth for constants & color design tokens
│   └── color.ts           # Canonical stall colors, themes, status badges, chart palettes
├── data/                  # Static geometries and floor definitions
├── hooks/                 # Custom React hooks (useRealTimeNotifications, useDebounce, etc.)
├── layouts/               # Role-based layout shells
│   ├── AppLayout.tsx      # Main layout for administrative roles (Head, Supervisor, RCC)
│   ├── AuthLayout.tsx     # Clean centered layout for login/registration
│   └── VendorLayout.tsx   # Mobile-first optimized layout for market vendors
├── lib/                   # Utilities (cn class merger, date formatters, currency helpers)
├── pages/                 # Inertia page views structured by role and domain
│   ├── ActivityLogs/      # System audit logs with instant in-memory filtering
│   ├── Archive/           # Soft-deleted records repository and restoration interface
│   ├── Head/              # Executive dashboard, user management, analytics
│   ├── Help/              # Knowledge base, FAQs, user manuals
│   ├── Landing-Page/      # Public landing page with LOI wizard
│   ├── Market-Supervisor/ # Supervisor dashboard, stalls, map, applications, payments
│   ├── Notifications/     # Notification center and history
│   ├── Revenue-clerk-collector/ # RCC collection terminal, QR scanner, ledger
│   ├── Vendor/            # Vendor dashboard, LOI, application wizard, stalls, tickets
│   ├── auth/              # Authentication screens (Login, Register, 2FA)
│   ├── dashboard/         # Role-based redirection hub
│   └── settings/          # Profile, password, two-factor auth settings
├── providers/             # React context providers (Theme, Toast, Auth)
├── routes/                # Wayfinder auto-generated typed route functions
├── types/                 # Centralized TypeScript domain interfaces and model types
├── utils/                 # Printing helpers, number-to-words, SVG utilities
└── wayfinder/             # Wayfinder runtime router integration
```

### 3.2 Canonical Design Tokens (`resources/js/consts/color.ts`)

`resources/js/consts/color.ts` is the **canonical single source of truth** for all visual states, status badges, and map geometries:

- **SVG Stall Palette (`STALL_SVG_COLORS`)**: Strict fill, stroke, hover, and selection colors for:
    - `available` (Green / Emerald)
    - `occupied` (Rose / Red)
    - `reserved` (Amber / Orange)
    - `maintenance` (Neutral Slate / Gray)
    - `under_review` (Indigo / Blue)
- **Status Badges & Drawer Themes**: Unified helpers (`getAccountStatusClasses`, `getPaymentStatusClasses`, `getStallDrawerStatusTheme`, `getRoleColor`) guarantee visual consistency between tables, cards, and interactive SVG drawers.

> [!IMPORTANT]
> **No Arbitrary Hex Codes**: Components must NEVER define raw hex colors (e.g. `#10B981`) or ad-hoc Tailwind color classes for domain statuses. Always import tokens from `@/consts/color`.

### 3.3 Routing & Type Safety via Laravel Wayfinder

All frontend components communicate with backend endpoints using **Laravel Wayfinder**:

- **Imports**: Always import from `@/routes` (e.g. `import { route } from '@/routes'`) or `@/actions`.
- **Zero URL Hardcoding**: URLs are never typed as strings (`/market-supervisor/stalls`). Wayfinder generates fully typed TypeScript signatures matching Laravel route definitions.

### 3.4 Instant In-Memory Filtering Standard

Per project architectural guidelines:

- Tabular views with status filters (Rental Applications, Maintenance Tickets, Activity Logs, Archive) **filter purely in client-side React state**.
- Do not trigger full Inertia server visits (`router.get`) or append URL query strings for quick category or tab toggles.
- Benefits: Instant 0ms response time, zero page reload progress bars, reduced server query load, and zero URL pollution.
