# MEEDO Market System - Project Context

## Overview

A stall rental management system for a market, built with Laravel 12 and React using Inertia.js.

## Tech Stack

- **Backend**: Laravel 12 (PHP 8.2+)
- **Frontend**: React + Inertia.js v2 + TypeScript
- **Authentication**: Laravel Fortify
- **Routing helpers**: Laravel Wayfinder, Tightenco/Ziggy
- **Testing**: Pest 4
- **Styling**: Tailwind CSS v4
- **Other**: Maatwebsite/Excel, Spatie/Laravel-Backup, Barryvdh/Laravel-Dompdf
- **Dev**: Laravel Boost, Laravel Debugbar, Laravel Pint, Laravel Pail

## Directory Structure

### Backend (app/)

```
app/
├── Actions/               # Single-purpose business actions (e.g. RecordRentalPayment, ApproveRentalApplicationAndCreateTenancy)
├── Concerns/              # Reusable traits
├── Console/Commands/      # Artisan commands (billing, activity log cleanup, stall cleanup)
├── Enums/                 # UserRole, RentBillStatus, RentalPaymentStatus
├── Exceptions/            # Custom exceptions
├── Exports/               # Excel export classes
├── Http/
│   ├── Controllers/       # HTTP controllers organized by role
│   │   ├── Head/          # Head admin (users, reports)
│   │   ├── MarketSupervisor/ # Vendors, stalls, mapping, applications, payments, walk-in import
│   │   ├── RevenueClerkCollectorController/ # Payment recording & history
│   │   ├── Settings/      # Settings controllers
│   │   ├── Vendor/        # Vendor billing, LOI, applications, stalls
│   │   └── NotificationController.php
│   ├── Middleware/        # Custom middleware (incl. HandleInertiaRequests shared props)
│   ├── Requests/          # Form request validation
│   ├── Resources/         # API resources
│   └── Responses/         # Custom responses
├── Imports/               # Excel import classes (incl. WalkInVendorsImport)
├── Jobs/                  # Queued jobs (e.g. RunAutoBackup)
├── Models/                # Eloquent models
├── Notifications/         # Laravel notifications (vendor approval/rejection, etc.)
├── Observers/             # Model observers
├── Policies/              # Authorization policies
├── Providers/             # Service providers
└── Services/              # Business logic services
    ├── Cache/             # DashboardCacheService, ReferenceDataCacheService
    ├── ActivityLogger.php
    ├── ActivityLogCleanupService.php
    ├── NotificationService.php
    ├── StallService.php
    └── VendorService.php
```

### Frontend (resources/js/)

```
resources/js/
├── actions/               # Wayfinder-generated action helpers
├── components/            # Reusable UI components (incl. notifications/)
├── consts/                # Shared constants (color tokens)
├── data/                  # Static/frontend data
├── hooks/                 # Custom React hooks (incl. useRealTimeNotifications)
├── layouts/               # Layout components
├── lib/                   # Shared libraries/utilities
├── pages/                 # Inertia page components by role
│   ├── ActivityLogs/
│   ├── Head/
│   ├── Market-Supervisor/ # Dashboard, vendors, mapping, applications, payments, reports
│   ├── Notifications/
│   ├── Revenue-clerk-collector/
│   ├── Vendor/
│   ├── auth/
│   ├── dashboard/
│   └── settings/
├── providers/             # React context providers
├── routes/                # Wayfinder-generated route helpers
├── types/                 # TypeScript type definitions
├── utils/                 # Utility functions
└── wayfinder/             # Wayfinder runtime helpers
```

### Shared Frontend Constants (resources/js/consts/)

```
resources/js/consts/
└── color.ts               # Centralized color and theme constants
```

`resources/js/consts/color.ts` is the single source of truth for UI color tokens and Tailwind class helpers used across the app. Import via `@/consts/color`. It includes:

- Brand, stall, payment, application, and role status colors
- **Canonical SVG stall colors** (`STALL_SVG_COLORS`) — all map fill/stroke values derive from here
- Stall drawer themes (`STALL_DRAWER_STATUS_THEMES`, `getStallDrawerStatusTheme`)
- Vendor stall drawer themes with icons (`getStallDrawerVendorTheme`)
- Stall form drawer themes (`STALL_FORM_STATUS_THEMES`, `getStallFormStatusTheme`)
- Vendor account status badge classes (`getAccountStatusClasses`)
- Chart, neutral, and semantic color palettes
- Utility helpers such as `getStallSvgColors`, `getStallStatusColor`, and `getRoleColor`

`resources/js/utils/stallStatus.ts` re-exports `STATUS_COLORS` from `@/consts/color` for backward compatibility. Do not define stall color hex values inline in components.

## Core Entities & Models

- **User** (primary key: user_id): System users with roles (`UserRole` enum: `vendor`, `market_supervisor`, `revenue_clerk_collector`, `head`)
    - Relationships: vendor(), staff(), ManageVendors()
- **Vendor** (primary key: vendor_id): Market vendors
    - Relationships: user(), supervisor(), letterOfIntent(), stallRentals()
    - Attributes: first_name, last_name, email, contact_number, account_status, approval_status, qr_code
- **Stall** (primary key: stall_id): Market stalls available for rent
    - Relationships: section(), establishment(), stallRentals(), rentalApplications()
    - Attributes: section_id, stall_number, rental_rate, status, establishment_id, svg_cell_id
- **RentalApplication** (primary key: application_id): Stall rental applications by vendors
    - Relationships: vendor(), stall(), reviewer()
    - Attributes: vendor_id, stall_id, application_status, submitted_at, reviewed_at, reviewed_by
- **StallRental** (primary key: rental_id): Active stall rentals / tenancies
    - Relationships: rentalBills(), payments, vendor, stall
- **RentalBill** (primary key: bill_id): Monthly rental bills per tenancy
    - Relationships: rental(), rentalPayments()
    - Attributes: rental_id, bill_number, billing_month, due_date, amount_due, amount_paid, status, notes
    - Statuses via `RentBillStatus` enum (pending, overdue, partial, paid, etc.)
- **RentalPayment** (primary key: payment_id): Payments applied to bills
    - Statuses via `RentalPaymentStatus` enum
- **Establishment** (primary key: establishment_id): Public market and other establishment locations
- **Section** (primary key: section_id): Sections within Public Market establishments
- **LetterOfIntent** (primary key: loi_id): Letters of intent from vendors
- **Staff** (primary key: staff_id): Staff members (Market Supervisor, Revenue Clerk Collector, Head Admin)
- **ActivityLog** (primary key: id): System activity tracking (role-separated views; auto-cleaned when old)

## User Roles

- **Head** — system administrator (user management, reports/analytics)
- **Market Supervisor** — manages vendors, stalls/mapping, rental applications, billing overview, walk-in import
- **Revenue Clerk Collector** — records and tracks vendor payment transactions
- **Vendor** — applies for stalls, views billing and payment history, submits LOI

## Key Features

- Vendor management (registration, approval/rejection, profiles, QR codes)
- Walk-in vendor Excel/CSV import (preview + confirm flow)
- Stall management (availability, SVG stall mapping, rental rates)
- Rental application processing (submission, review, approval → tenancy + first bill)
- Monthly rental billing (`GenerateMonthlyBills`, overdue updates)
- Payment recording and history (RCC; payments applied to `RentalBill`s)
- Letter of Intent (LOI) management
- In-app notifications (bell, dropdown, notifications page; real-time polling hook)
- Activity logging with per-role log views and scheduled cleanup
- Role-based access control (RBAC)
- Reports and analytics (Head / Market Supervisor)
- Data caching (`DashboardCacheService`, `ReferenceDataCacheService`)
- Excel imports/exports and PDF generation
- Automatic database backups (Spatie/Laravel-Backup + `RunAutoBackup` job)

## Existing Documentation

- DEVELOPMENT_GUIDELINES.md: Coding conventions and best practices
- TASKS_ROADMAP.md: Implementation task backlog and tracking roadmap
- CACHING_PLAN.md: Caching strategy implementation
- DEPLOYMENT.md: Deployment instructions

## Development Commands

- `composer run dev`: Starts Laravel server, queue worker, and Vite dev server
- `composer run dev:ssr`: Dev stack with Inertia SSR
- `composer test`: Clears config, runs Pint `--test`, then Pest
- `composer lint`: Runs Laravel Pint for code formatting
- `npm run dev`: Starts Vite dev server

## Important Notes

- Follow DEVELOPMENT_GUIDELINES.md for coding standards
- Use thin controllers, service/action layer, and form request validation
- Implement proper caching as per CACHING_PLAN.md
- Use Pest 4 for testing (feature tests under `tests/Feature`, including stall mapping)
- Use Tailwind CSS v4 for styling; prefer shared tokens from `@/consts/color`
- Use Inertia.js for client-side navigation and forms; prefer Wayfinder route/action helpers over hard-coded URLs
- Branch `fix-performance` work focuses on stall mapping / shared Inertia props / notification UI performance
