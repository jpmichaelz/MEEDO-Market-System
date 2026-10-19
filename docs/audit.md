# Project Audit

---

# Executive Summary

| Metric                    | Value                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------ |
| **Overall Project Score** | **68 / 100**                                                                                     |
| **Production Readiness**  | ⚠️ Not Ready — Several critical security, performance, and code-quality issues must be addressed |

## Major Strengths

- **Well-structured role-based architecture** — clear separation across Head, Market Supervisor, Vendor, and Revenue Clerk Collector roles
- **Good use of Laravel patterns** — Form Requests, Policies, Services, Actions, Observers, and Enums are all present
- **Database performance indexes** — a dedicated migration adds composite indexes across all high-traffic tables
- **Frontend code-splitting** — Vite `manualChunks`, lazy page loading, and React Compiler (`babel-plugin-react-compiler`) are configured
- **Caching layer** — `ReferenceDataCacheService` and `DashboardCacheService` reduce unnecessary queries
- **PWA support** — `vite-plugin-pwa` is configured with manifest and workbox
- **Comprehensive exception handling** — `Handler.php` covers validation, authorization, model-not-found, query errors, and production-safe messages
- **Activity logging** — observer-based logging with role-scoped visibility and export capability

## Major Weaknesses

- **CSRF protection disabled for all API stall mutation routes** (`POST`, `PUT`, `DELETE`) in `bootstrap/app.php`
- **Exposed secrets in `.env`** — mail credentials and APP_KEY committed to the repository
- **Empty database password** in `.env` — `DB_PASSWORD=`
- **Excessive verbose debug logging** throughout controllers (emoji logging, `\\Log::info` with full request data)
- **Duplicate code** — `formatStallData()` and `formatVendorData()` exist in both `StallService` and `StallMappingController`
- **Policy comparisons may fail** — policies compare `$user->role` against raw strings (`'market_supervisor'`) while the model casts role to `UserRole` enum
- **Static hardcoded notifications** mixed with real database notifications in `NotificationController`
- **`console.log` statements** scattered across ~15 frontend files
- **Vendor Dashboard** is a single 516-line monolith component
- **Very few unit tests** — only 1 unit test file (`ExampleTest.php`)

## Highest Priority Improvements

1. Fix CSRF exemptions for mutation endpoints
2. Remove committed secrets from `.env` and rotate credentials
3. Fix enum vs. string comparison inconsistency in Policies
4. Remove debug logging and `console.log` statements
5. Add proper test coverage for critical business flows (payments, approvals)

---

# Security

## SEC-01: CSRF Protection Disabled for API Mutation Routes

All stall API routes including `POST /api/stalls`, `PUT /api/stalls/*`, and `PUT /api/stalls/bulk-update` are exempt from CSRF verification in `bootstrap/app.php` (lines 24–32).

### Why it matters

Any authenticated user's session can be exploited via cross-site request forgery to create, modify, or bulk-update stalls without their consent.

### Recommendation

Remove `'api/stalls'`, `'api/stalls/*'`, and `'api/stalls/bulk-update'` from the CSRF exemption list. Only `GET` endpoints should be exempt (they already are via the VerifyCsrfToken middleware's `$except` array). Since the API middleware stack already appends `'web'`, the CSRF token will be available.

---

## SEC-02: Secrets Committed to Version Control

`.env` contains:

- `APP_KEY=base64:nrY/FyN8lDrY3WWA25J/JAGsqHrteRcQv0G8ge6SyaA=`
- `MAIL_USERNAME=c9c77178e4b10f`
- `MAIL_PASSWORD=4aded62cb38786`

### Why it matters

Anyone with access to the repository can decrypt sessions, forge cookies, and access the Mailtrap inbox.

### Recommendation

- Add `.env` to `.gitignore` (it currently may not be ignored based on the file being present)
- Rotate the `APP_KEY` and mail credentials immediately
- Use a secrets manager or environment variable injection in production

---

## SEC-03: Empty Database Password

`.env` line 28: `DB_PASSWORD=` (empty).

### Why it matters

In production, an empty database password allows unauthenticated database access from any network-reachable host.

### Recommendation

Use a strong database password in all non-local environments. Add validation in deployment scripts to ensure `DB_PASSWORD` is set.

---

## SEC-04: StoreRentalApplicationRequest Always Authorizes

`StoreRentalApplicationRequest::authorize()` returns `true` unconditionally (line 22). The `selectedStall` field has no `exists:stalls,stall_id` validation rule.

### Why it matters

Any authenticated user (including non-vendors) can submit rental applications. Arbitrary stall IDs can be submitted.

### Recommendation

- Return `$this->user()->role === UserRole::VENDOR` in `authorize()`
- Add `'selectedStall' => 'required|integer|exists:stalls,stall_id'` validation

---

## SEC-05: Policy Enum vs. String Comparison

Multiple policies (`StallPolicy`, `VendorPolicy`) compare `$user->role` directly against strings like `'market_supervisor'` using `in_array()`. However, the `User` model casts `role` to `UserRole` enum.

### Why it matters

`in_array(UserRole::SUPERVISOR, ['market_supervisor'])` returns `false` because the enum object does not loosely equal the string. This can silently fail authorization checks.

### Recommendation

Consistently compare against enum values: use `$user->role === UserRole::SUPERVISOR` or `$user->role->value === 'market_supervisor'`. The `StallPolicy::update()` method already handles this correctly — apply the same pattern to all other policy methods.

---

## SEC-06: Verbose Error Logging Exposes Sensitive Data

`StoreRentalApplicationRequest::failedValidation()` (line 47–51) logs `$this->all()` which may include personal vendor data.

`NotificationController::sendVendorNotification()` (lines 388–412) logs full notification data and queries all notifications on every send.

`UpdateApprovalController::update()` logs `$vendor->vendor->getOriginal()` and `$vendor->vendor->fresh()` with full model data.

### Why it matters

Logs may be stored insecurely and expose PII (names, addresses, contact numbers).

### Recommendation

Remove or reduce logging to production-appropriate levels. Never log full request payloads or model data in production. Use Laravel's `LOG_LEVEL=warning` in production.

---

## SEC-07: `sendVendorNotification` Has Manual Authorization Check

`NotificationController::sendVendorNotification()` (line 359) manually checks the role with `in_array()` instead of using middleware or policies.

### Why it matters

Manual authorization is error-prone and bypasses the middleware pipeline that already exists for role checking.

### Recommendation

Move the endpoint to a route group with `role:market_supervisor,head` middleware, or use a Policy/Gate check.

---

## SEC-08: No Rate Limiting on Sensitive Endpoints

Password reset (`/forgot-password`), login, and notification creation endpoints have no explicit rate limiting beyond Fortify defaults.

### Why it matters

Brute-force attacks against login/password reset can succeed without rate limiting.

### Recommendation

Verify that Fortify's `RateLimiter` is properly configured. Add explicit `throttle` middleware to sensitive custom endpoints.

---

# Performance

## PERF-01: N+1 Query in `StallMappingController::formatVendorData()`

The private `formatVendorData()` in `StallMappingController` (line 289) issues a separate query per vendor: `StallRental::where('vendor_id', ...)->first()`.

### Why it matters

When the stall map has 100+ occupied stalls, this generates 100+ extra queries.

### Recommendation

This is already solved in `StallService::formatStallData()` via the pre-loaded `$activeRentalsByVendorId` collection. Remove the duplicate method in the controller and use the service exclusively.

---

## PERF-02: N+1 in `Section` Model Computed Attributes

`Section::getOccupiedStallsCountAttribute()`, `getAvailableStallsCountAttribute()`, and `getTotalStallsCountAttribute()` each call `$this->stalls()->where(...)->count()`, issuing 3 queries per section access.

### Why it matters

If 10 sections are listed on a dashboard, this generates 30 additional queries.

### Recommendation

Use `withCount()` in the query: `Section::withCount(['stalls', 'stalls as occupied_stalls_count' => fn($q) => $q->where('status', 'occupied')])->get()`.

---

## PERF-03: `ActivityLogController::export()` Loads All Logs Into Memory

`export()` (line 121) calls `$query->get()` without pagination, loading potentially tens of thousands of log records.

### Why it matters

Large datasets will exhaust PHP memory and cause 500 errors.

### Recommendation

Use `$query->cursor()` or `$query->lazy()` for streaming CSV exports, or add a date-range limit.

---

## PERF-04: `Stall::getCurrentRentalAttribute()` Issues a Query on Every Access

This computed attribute (line 54–59) runs a query each time `$stall->current_rental` is accessed.

### Why it matters

In list views, this causes an N+1 query for each stall displayed.

### Recommendation

Eager-load the relationship or use `loadMissing()` before accessing the attribute.

---

## PERF-05: `Vendor::getActiveRentalAttribute()` Fallback Query

Lines 80–81: The fallback to `$this->activeRental()->first()` issues a query when neither `activeRental` nor `stallRentals` are loaded.

### Why it matters

If this accessor conflicts with the `activeRental` relationship name, it can cause unexpected query behavior. Additionally, the accessor and relationship share the same name, which creates ambiguity.

### Recommendation

Rename the accessor to `getActiveRentalInfoAttribute()` or remove it in favor of always eager-loading the relationship.

---

## PERF-06: `getVendorPayment()` Issues 4 Sequential Queries

`StallMappingController::getVendorPayment()` (lines 121–186) chains 4 separate queries: Vendor → RentalApplication → StallRental → RentalPayment.

### Why it matters

Each API call to this endpoint runs 4 database queries sequentially.

### Recommendation

Use eager loading: `Vendor::where('user_id', $userId)->with(['stallRentals.rentalPayments'])->first()`, then navigate the relationships.

---

## PERF-07: Vendor Dashboard Is 516 Lines

`resources/js/pages/Vendor/Dashboard.tsx` is a single 516-line component with inline styles and complex conditional rendering.

### Why it matters

Large components increase re-render cost, harm code readability, and make testing difficult.

### Recommendation

Extract into sub-components: `VendorStatusCard`, `BillingSummary`, `QuickActions`, `RecentActivity`.

---

## PERF-08: No Code-Splitting for Heavy Libraries

`recharts` (charts), `sweetalert2`, `html5-qrcode`, `framer-motion`, and `react-zoom-pan-pinch` are all in the main bundle or loaded eagerly.

### Why it matters

These libraries collectively add ~200KB+ to the initial JS bundle.

### Recommendation

Use `React.lazy()` and `Suspense` for pages that use charts, QR scanning, and zoom-pan-pinch features. Move `sweetalert2` to dynamic import.

---

# UI / UX

- **No skeleton loaders on data-heavy pages** — Manage Payments, Manage Vendors, and Activity Logs show no loading feedback during data fetch
- **No empty state illustrations** — tables show blank when no data exists instead of helpful empty-state UI
- **Inconsistent page header spacing** — some pages use `p-2 sm:p-4 md:p-6` while others use different values
- **Static notifications in production** — hardcoded demo notifications (`"Payment Reminder"`, `"System Update"`) appear alongside real notifications, confusing users
- **`SpotlightCard` uses `.jsx`** — only React component file not using TypeScript, breaking consistency
- **No form submission loading indicators** — forms for rental applications, vendor approval, and user creation have no disabled/loading state during submission
- **Head Reports page is 41KB (1100+ lines)** — single monolith page with no component extraction
- **Missing mobile optimizations** — QR code scanner page does not adapt well to different camera orientations
- **No toast/notification feedback** on several critical actions (vendor deletion, user creation error cases)
- **Breadcrumbs use hardcoded URLs** instead of route names: `{ title: 'Dashboard', href: '/vendor/dashboard' }` — will break if URL structure changes

---

# Code Quality

## CQ-01: Duplicated `formatStallData()` and `formatVendorData()`

Both `StallService` and `StallMappingController` contain their own implementations of these methods.

### Recommendation

Remove the controller copies. Use `StallService` as the single source of truth.

---

## CQ-02: `RentalApplicationController` (Vendor) Is Unused

`app/Http/Controllers/Vendor/RentalApplicationController.php` exists alongside the split controllers (`ShowRentalApplicationController`, `StoreRentalApplicationController`, `DeleteRentalApplicationController`). The routes reference only the split controllers.

### Recommendation

Verify it's fully unused and remove it.

---

## CQ-03: Inconsistent Naming Conventions

- Controller folder: `RevenueClerkCollectorController` (singular "Controller" in folder name)
- Page folders: `Market-Supervisor`, `Revenue-clerk-collector` (kebab-case inconsistency — one capitalized, one lowercase)
- Hook files: Mixed `useDebounce.ts` (camelCase) and `use-debounce.ts` (kebab-case)
- Model methods: `ManageVendors()` (PascalCase) on `User` model — should be `manageVendors()`

### Recommendation

Adopt a single convention per category and refactor for consistency.

---

## CQ-04: `UpdateApprovalController` Is Overloaded

This single controller handles both vendor LOI approval AND rental application status updates through a conditional (`$request->has('application_status')`).

### Recommendation

Split into `UpdateVendorApprovalController` and `UpdateRentalApplicationStatusController`.

---

## CQ-05: 19 Seeder Files With Unclear Purpose

Many seeders appear to be one-time fixes or test utilities: `FixOrphanedReservedStallsSeeder`, `TestStallsSeeder`, `UpdateStallEstablishmentIdsSeeder`, `GymnasiumStallsFixedSeeder`.

### Recommendation

Archive or delete one-time seeders. Keep only `DatabaseSeeder`, `UserSeeder`, `VendorSeeder`, `StallSeeder`, `SectionSeeder`, `EstablishmentSeeder`, `MarketDataSeeder`.

---

## CQ-06: `NotificationController` Mixes Concerns

The controller (426 lines) combines API endpoints, static notification generators, session management, test utilities, and ready-made notification methods that are never called as endpoints.

### Recommendation

Extract notification-sending logic into `NotificationService`. Move test endpoints into a separate `TestNotificationController`. Remove static notification methods that duplicate the `NotificationService`.

---

# Laravel Best Practices

| Practice                        | Status                      | Notes                                                                                          |
| ------------------------------- | --------------------------- | ---------------------------------------------------------------------------------------------- |
| Form Requests                   | ✅ Used                     | 7+ form request classes across modules                                                         |
| Policies                        | ⚠️ Partial                  | 3 policies exist but have enum comparison bugs                                                 |
| Gates                           | ❌ Not used                 | Could supplement policies for simpler checks                                                   |
| Middleware                      | ✅ Good                     | Role middleware, activity logging, CSRF, backup trigger                                        |
| Service Classes                 | ✅ Good                     | `StallService`, `VendorService`, `NotificationService`, `ActivityLogger`                       |
| Actions                         | ✅ Good                     | `ApproveRentalApplicationAndCreateTenancy`, `RecordRentalPayment`                              |
| Observers                       | ✅ Good                     | `RentalApplicationObserver`, `StallRentalObserver`, `ActivityLogObserver`                      |
| Events/Listeners                | ❌ Not used                 | Notifications are sent synchronously — should use events + queued listeners                    |
| Queues                          | ⚠️ Configured but underused | `QUEUE_CONNECTION=database` is set, but notifications are sent synchronously                   |
| API Resources                   | ✅ Partial                  | `StallResource`, `VendorResource`, `RentalApplicationResource` exist but not consistently used |
| Route Organization              | ✅ Good                     | Routes grouped by role with middleware                                                         |
| Database Transactions           | ✅ Good                     | Used in `VendorService`, `StallService`, `RecordRentalPayment`                                 |
| Soft Deletes                    | ❌ Not used                 | Critical models (Vendor, StallRental) use hard deletes                                         |
| Model `$guarded` vs `$fillable` | ✅ `$fillable` used         | Properly restricts mass assignment                                                             |

---

# React Best Practices

| Practice              | Status             | Notes                                                                      |
| --------------------- | ------------------ | -------------------------------------------------------------------------- |
| Reusable components   | ⚠️ Partial         | Good UI component library (`ui/`), but page-level components are monoliths |
| Custom hooks          | ✅ Good            | 20+ hooks including specialized ones per role                              |
| Unnecessary state     | ⚠️ Some            | Filtering/sorting in `ManagePayments` could use `useMemo` more effectively |
| Memoization           | ⚠️ Limited         | React Compiler helps, but large prop objects are not memoized              |
| Lazy loading          | ✅ Pages           | Pages are lazy-loaded, but heavy library components are not                |
| Folder organization   | ⚠️ Mixed           | Hook files use 2 different naming conventions                              |
| Component composition | ❌ Weak            | Dashboard pages (516 lines, 26KB, 41KB) need decomposition                 |
| Prop drilling         | ⚠️ Some            | Auth data is drilled through multiple levels instead of using context      |
| State management      | ✅ Good            | React Query for server state, local state for UI                           |
| TypeScript usage      | ⚠️ One `.jsx` file | `SpotlightCard.jsx` breaks the TypeScript-only convention                  |

---

# Database

## DB-01: No Soft Deletes on Critical Models

`Vendor`, `User`, `StallRental`, `RentalApplication` use hard deletes.

### Recommendation

Add `SoftDeletes` trait to `Vendor`, `StallRental`, and `RentalApplication` for data recovery and audit trails.

---

## DB-02: `Vendor.age` Column Is Redundant

The `age` column is stored alongside `birthdate`. Age changes daily and will become stale.

### Recommendation

Calculate age dynamically from `birthdate` using a model accessor.

---

## DB-03: Inconsistent Primary Key Naming

Custom primary keys: `user_id`, `vendor_id`, `stall_id`, `rental_id`, `bill_id`, `payment_id`, `section_id`, `loi_id`, `staff_id`. The `Establishment` model uses the default `id`.

### Recommendation

This is consistent within the project (custom PKs) except for `Establishment`. Either update `Establishment` to use `establishment_id` or document the exception.

---

## DB-04: Missing `rental_bills` Table Indexes

The `rental_bills` table (added in migration `2026_06_11_130421`) has no performance indexes. The `add_performance_indexes_safe` migration predates the `rental_bills` table.

### Recommendation

Add indexes on `rental_bills(rental_id, status)`, `rental_bills(due_date, status)`, and `rental_bills(billing_month)`.

---

## DB-05: 33 Migration Files With Data-Fix Migrations

Migrations like `make_section_id_nullable_in_stalls`, `remove_redundant_establishment_enum_from_stalls`, and `add_establishment_to_stalls_table` indicate schema evolution during development.

### Recommendation

Before production launch, squash migrations into a clean set of baseline migrations.

---

# API

## API-01: No Input Validation on `ActivityLogController`

`clear()`, `export()`, and filter methods use `$request->input()` without validation. The `months` parameter for `clear()` accepts any value.

### Recommendation

Add `$request->validate(['months' => 'integer|min:1|max:24'])`.

---

## API-02: Inconsistent Response Structure

- `NotificationController::delete()` uses `PATCH` HTTP method (route line 85) but performs a delete
- `checkStallAvailability()` in both `StallService` and `StallMappingController` duplicates logic
- Some endpoints return `null` for not-found (line 126) while others return proper 404 JSON

### Recommendation

Standardize: always return `{ success: bool, message: string, data: {} }`. Use proper HTTP methods.

---

## API-03: No API Versioning

API routes are under `/api/` with no version prefix.

### Recommendation

Move to `/api/v1/` for future-proofing.

---

# Error Handling

## ERR-01: Exception Handler References Sentry Without Installation

`Handler.php` line 55: `if (app()->bound('sentry'))` — Sentry is not in `composer.json`.

### Recommendation

Either install Sentry for production monitoring or remove the dead code.

---

## ERR-02: Error Response Includes Stack Trace in Non-Production

`Handler.php` line 125: `'trace' => app()->environment('production') ? [] : $e->getTrace()` — This leaks internal code structure in staging environments.

### Recommendation

Only include trace in `local` environment: `app()->environment('local')`.

---

## ERR-03: No Global Frontend Error Boundary

The React app has no `ErrorBoundary` component wrapping the main application.

### Recommendation

Add a React `ErrorBoundary` around `<App>` in `app.tsx` to catch rendering errors gracefully.

---

# Unused Files (Safe to Delete Only)

| File Path                                                     | Why Safe to Delete                                                                                                                                         | References Checked                     |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `app/Http/Controllers/Vendor/RentalApplicationController.php` | Not referenced in `routes/web.php`. Replaced by `ShowRentalApplicationController`, `StoreRentalApplicationController`, `DeleteRentalApplicationController` | Routes, imports across all controllers |
| `app/Console/Commands/TestCache.php`                          | Development-only test command, not referenced anywhere except its own file                                                                                 | All PHP files                          |
| `resources/js/components/ui/loading/example-usage.tsx`        | Example/demo file, not imported anywhere                                                                                                                   | All TSX/TS files                       |
| `database/seeders/FixOrphanedReservedStallsSeeder.php`        | One-time data fix, not in `DatabaseSeeder`                                                                                                                 | `DatabaseSeeder.php`                   |
| `database/seeders/TestStallsSeeder.php`                       | Test utility seeder, not in `DatabaseSeeder`                                                                                                               | `DatabaseSeeder.php`                   |
| `database/seeders/UpdateStallEstablishmentIdsSeeder.php`      | One-time data fix, not in `DatabaseSeeder`                                                                                                                 | `DatabaseSeeder.php`                   |
| `database/seeders/GymnasiumStallsFixedSeeder.php`             | One-time fix seeder, not in `DatabaseSeeder`                                                                                                               | `DatabaseSeeder.php`                   |
| `database/seeders/GymStallsSeeder.php`                        | Duplicated by `GymnasiumStallsFixedSeeder`, not in `DatabaseSeeder`                                                                                        | `DatabaseSeeder.php`                   |
| `database/seeders/NotificationDemoSeeder.php`                 | Demo data only, not in `DatabaseSeeder`                                                                                                                    | `DatabaseSeeder.php`                   |
| `app/Http/Middleware/VerifyCsrfToken.php`                     | CSRF exceptions are now handled in `bootstrap/app.php` (Laravel 12 style). This middleware class is the old L10 pattern and is not registered              | `bootstrap/app.php`, middleware stack  |
| `app/Http/Controllers/Vendor/Location/LocationController.php` | 149 bytes — likely a stub. Not referenced in any route                                                                                                     | `routes/web.php`, `routes/api.php`     |

---

# Dead Code

## Unused `console.log` Statements (15+ files)

Files with `console.log` still present:

- `resources/js/pages/Vendor/RentalApplicationForm/handlers/utils.ts`
- `resources/js/pages/Vendor/RentalApplicationForm/handlers/isStallSelected.ts`
- `resources/js/pages/Revenue-clerk-collector/payment-transaction/QRCodeScanner.tsx`
- `resources/js/pages/Revenue-clerk-collector/payment-transaction/PaymentTransactionFilter.tsx`
- `resources/js/pages/Revenue-clerk-collector/payments-history/utils.tsx`
- `resources/js/pages/Market-Supervisor/Rental-applications/RentalApplicationTableList.tsx`
- `resources/js/pages/Market-Supervisor/Rental-applications/Index.tsx`
- `resources/js/pages/Market-Supervisor/Manage-vendors/VendorTableList.tsx`
- `resources/js/pages/Market-Supervisor/Manage-vendors/Edit.tsx`
- `resources/js/pages/Head/Manage-Users/View.tsx`
- `resources/js/hooks/useUsers.ts`
- `resources/js/hooks/SupervisorHooks/useToggleApproval.ts`
- `resources/js/components/CompactRecentActivities.tsx`

## Debug Logging in PHP

- `StoreRentalApplicationRequest::authorize()` — emoji logging (`🔍`)
- `StoreRentalApplicationRequest::failedValidation()` — logs full request data (`🚨`)
- `UpdateApprovalController::update()` — 8 separate `\Log::info` calls with full model dumps
- `ActivityLogController::recent()` — debug logging for every request
- `NotificationController::sendVendorNotification()` — 4 debug log calls including full notification data

## Commented-Out Code

- `app/Models/User.php` line 5: `// use Illuminate\Contracts\Auth\MustVerifyEmail;`
- `routes/web.php` lines 7, 14, 24, 36: Misplaced or unused section comments (`// === VENDOR ===` appears before Market Supervisor imports)

## Static Demo Notifications

`NotificationController::getStaticNotificationsByRole()` (lines 183–248) returns hardcoded fake notifications that will appear in production.

---

# Folder Organization

## Current Structure (Good)

```
app/
├── Actions/          ✅ Clean action classes
├── Concerns/         ✅ Traits
├── Console/Commands/ ✅ Artisan commands
├── Enums/            ✅ Typed enums
├── Exceptions/       ✅ Custom exceptions
├── Exports/          ✅ Excel exports
├── Http/
│   ├── Controllers/  ⚠️ Mixed organization
│   ├── Middleware/    ✅ Clean
│   ├── Requests/     ⚠️ Mixed organization
│   └── Resources/    ✅ API resources
├── Imports/          ✅ Excel imports
├── Jobs/             ✅ Queue jobs
├── Models/           ✅ Clean
├── Notifications/    ✅ Well organized
├── Observers/        ✅ Clean with Logs subfolder
├── Policies/         ✅ Clean
├── Providers/        ✅ Clean
└── Services/         ✅ Clean with Cache/Help subfolders
```

## Suggested Improvements

### Controllers

The `RevenueClerkCollectorController` folder name includes "Controller" in the folder name — inconsistent with `MarketSupervisor`, `Head`, `Vendor`.

**Rename to:** `RevenueClerkCollector/`

### Form Requests

Form request folders (`HeadRequest`, `MarketSupervisorRequest`, `RevenueClerkCollectorRequest`, `VendorRequest`) append "Request" to folder names.

**Rename to:** `Head/`, `MarketSupervisor/`, `RevenueClerkCollector/`, `Vendor/` to match controller structure.

### Frontend Hooks

Hooks directory mixes two naming conventions:

- kebab-case: `use-debounce.ts`, `use-mobile.tsx`
- camelCase: `useApiData.ts`, `useUsers.ts`

**Standardize to kebab-case** (matching the majority) or camelCase (matching React convention).

### Frontend Pages

Page folder names mix conventions:

- PascalCase with hyphens: `Market-Supervisor`, `Landing-Page`
- Lowercase with hyphens: `Revenue-clerk-collector`
- lowercase: `auth`, `settings`, `dashboard`

**Standardize** to PascalCase for role-based pages, lowercase for shared pages.

---

# Missing Features

- **Skeleton loading screens** — replace blank states during data loading with shimmer effects
- **Empty state UI** — illustrative empty states for tables with no data
- **Optimistic updates** — vendor approval, stall status changes should update UI immediately
- **Search debouncing** — `ManagePayments` filters on every keystroke
- **Audit trail for financial operations** — payment recording should have an immutable audit log separate from activity logs
- **Bulk notification sending** — ability to send notifications to all vendors of a specific status
- **Session timeout UI** — `SessionTimeoutWarning` component exists but it's unclear if it's wired up on all pages
- **Export to PDF** — activity logs and payment reports currently only support CSV
- **Dashboard analytics charts** — Head and Supervisor dashboards could benefit from trend charts (revenue over time, occupancy rate trends)
- **Email notifications** — all notifications are database-only; no email channel configured for critical alerts (overdue payments, application decisions)
- **Password strength indicator** — registration/password change forms should show password strength
- **User avatar/profile photos** — currently no avatar support beyond initials
- **Data backup status dashboard** — auto-backup runs but there's no UI to verify backup status

---

# Priority Checklist

## High Priority

- [ ] **Fix CSRF exemptions** for `POST/PUT/DELETE` API routes in `bootstrap/app.php`
- [ ] **Remove `.env` from version control**, rotate `APP_KEY` and mail credentials
- [ ] **Fix Policy enum comparisons** — all policy methods must compare against `UserRole` enum, not raw strings
- [ ] **Remove all `console.log`** statements from 15+ frontend files
- [ ] **Remove debug `\Log::info` calls** with emoji logging and full data dumps
- [ ] **Set a database password** for production deployment
- [ ] **Add `exists` validation** to `selectedStall` in `StoreRentalApplicationRequest`
- [ ] **Add authorization check** in `StoreRentalApplicationRequest::authorize()`
- [ ] **Remove static hardcoded notifications** from `NotificationController`
- [ ] **Add indexes to `rental_bills` table** (`rental_id`, `status`, `due_date`, `billing_month`)
- [ ] **Add more test coverage** — critical business flows (payment recording, rental approval, vendor creation)

## Medium Priority

- [ ] **Remove duplicate `formatStallData/formatVendorData`** from `StallMappingController` — use `StallService` only
- [ ] **Split `UpdateApprovalController`** into separate vendor approval and rental application controllers
- [ ] **Decompose large React components** — Vendor Dashboard (516 lines), Head Reports (41KB), Head Dashboard (26KB)
- [ ] **Add soft deletes** to `Vendor`, `StallRental`, and `RentalApplication` models
- [ ] **Lazy-load heavy JS libraries** — `recharts`, `sweetalert2`, `html5-qrcode`, `react-zoom-pan-pinch`
- [ ] **Add `withCount`** to Section model queries instead of N+1 attribute accessors
- [ ] **Stream CSV exports** using `cursor()` instead of `get()` in `ActivityLogController::export()`
- [ ] **Fix notification delete route** — `PATCH` should be `DELETE`
- [ ] **Convert `SpotlightCard.jsx`** to TypeScript
- [ ] **Squash migrations** into clean baseline before production deploy
- [ ] **Delete unused seeder files** (7 one-time/test seeders identified)
- [ ] **Delete `Vendor/RentalApplicationController.php`** — fully replaced by split controllers
- [ ] **Delete `VerifyCsrfToken.php` middleware** — superseded by `bootstrap/app.php` config
- [ ] **Use queued notifications** for sending emails and database notifications asynchronously

## Low Priority

- [ ] **Add API versioning** (`/api/v1/`)
- [ ] **Standardize folder/file naming** — controllers, requests, hooks, pages
- [ ] **Add skeleton loaders** to data-heavy list pages
- [ ] **Add empty state illustrations** for tables
- [ ] **Rename `ManageVendors()` to `manageVendors()`** on User model
- [ ] **Add React Error Boundary** to `app.tsx`
- [ ] **Add email notification channel** for critical alerts
- [ ] **Remove redundant `age` column** from vendors table — compute from `birthdate`
- [ ] **Remove Sentry reference** from `Handler.php` or install Sentry
- [ ] **Only expose stack trace in `local`** environment, not all non-production
- [ ] **Use route names in breadcrumbs** instead of hardcoded URLs
- [ ] **Rename `RevenueClerkCollectorController/` folder** to `RevenueClerkCollector/`
- [ ] **Add ESLint rule** to prevent `console.log` in production code
- [ ] **Add structured logging** with context arrays instead of string interpolation

---

# Overall Recommendations

| Area                | Key Improvement                                                                       | Impact                                                     |
| ------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| **Security**        | Fix CSRF exemptions + rotate exposed secrets                                          | Critical — prevents CSRF attacks and credential theft      |
| **Performance**     | Remove N+1 queries in Section model and StallMappingController; lazy-load heavy JS    | Reduces DB queries by 30-50%; improves page load by ~200KB |
| **Scalability**     | Use queued notifications; stream large exports; add soft deletes                      | Prevents memory exhaustion; enables data recovery          |
| **Maintainability** | Remove duplicate code; decompose monolith components; standardize naming              | Reduces maintenance burden; easier onboarding              |
| **Code Quality**    | Remove debug logging; add test coverage; delete dead code                             | Cleaner logs; safer deployments; catches regressions       |
| **User Experience** | Add skeleton loaders, empty states, loading indicators, and remove fake notifications | Professional feel; prevents user confusion                 |
