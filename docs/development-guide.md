# MEEDO Market System - Development & Operations Guide

This document outlines environment setup instructions, development commands, and mandatory engineering guidelines for working on the MEEDO Market System.

---

## 1. Environment & Setup

### Prerequisites

- PHP 8.2 or higher
- Composer 2.x
- Node.js 18+ & npm
- MySQL 8.0+
- Laragon (Windows local development stack)

### Quick Start Commands

```bash
# Install PHP dependencies
composer install

# Install Node dependencies
npm install

# Setup environment variables
cp .env.example .env
php artisan key:generate

# Run database migrations and seed baseline records
php artisan migrate --seed

# Start the full local development stack (Vite + Laravel + Queue Worker)
composer run dev
```

---

## 2. Common Development Commands

| Command                          | Purpose                                                                                               |
| :------------------------------- | :---------------------------------------------------------------------------------------------------- |
| `composer run dev`               | Starts Laravel server, queue worker, and Vite dev server concurrently                                 |
| `composer run dev:ssr`           | Starts development environment with server-side rendering enabled                                     |
| `composer test`                  | Clears config, runs Laravel Pint style checks, and executes the Pest test suite                       |
| `composer lint`                  | Automatically formats PHP code according to project style standards via Laravel Pint                  |
| `npm run build`                  | Builds production frontend assets via Vite                                                            |
| `php artisan wayfinder:generate` | Regenerates TypeScript route and action helpers in `resources/js/routes/` and `resources/js/actions/` |

---

## 3. Mandatory Development Guidelines

### Rule 1: Instant In-Memory Client-Side Filtering

- List views with tabs, status toggles, or category buttons (such as **Vendor Rental Applications**, **Vendor Maintenance Tickets**, **Activity Logs**, and **Archive**) must filter smoothly in local React state.
- **Do NOT trigger full Inertia server visits (`router.get`)** for simple filter toggles.
- **Do NOT spam URL query parameters** for in-memory tabs. Keep URLs clean like `/vendor/rental-application`, `/activity-logs`, and `/archive`.

### Rule 2: Wayfinder Route & Action Imports

- Never hardcode route URLs as raw strings (e.g. `router.visit('/market-supervisor/stalls')`).
- Always import typed routes from `@/routes` or `@/actions`:
    ```typescript
    import { route } from '@/routes';
    import { storeRentalApplication } from '@/actions/Vendor';
    ```

### Rule 3: Canonical Design Tokens

- Never hardcode arbitrary hex color codes or ad-hoc Tailwind colors for domain states in components.
- Always import from `@/consts/color`:
    ```typescript
    import {
        STALL_SVG_COLORS,
        getStallDrawerStatusTheme,
        getPaymentStatusClasses,
    } from '@/consts/color';
    ```

### Rule 4: Thin Controllers & Action Classes

- Keep HTTP controllers thin.
- State-mutating domain operations must reside in single-purpose Action classes in `app/Actions/` wrapped in atomic database transactions (`DB::transaction`).
- Complex calculations, external integrations, or cross-cutting queries must reside in dedicated Domain Services in `app/Services/`.

### Rule 5: Tenancy Safety Guards

- Any deletion or archival of vendors or stalls must verify that no active or pending tenancies exist before performing the operation.
- Preserve all financial audit trails (bills and payments) even when records are soft-deleted.
