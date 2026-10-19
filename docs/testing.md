# MEEDO Market System - Testing & Quality Assurance

This document details the automated testing architecture, test suites, and quality assurance workflows for the MEEDO Market System.

---

## 1. Testing Framework: Pest 4

The application uses **Pest 4** as its primary testing framework. All tests are located under the `tests/` directory and leverage Laravel's testing helpers, database transactions, and custom factory generators.

---

## 2. Test Suites Overview (`tests/Feature/`)

### 2.1 Role-Specific Feature Tests

- **`Auth/`**:
    - Validates user login, logout, registration rate limits, password reset workflows, and forced password changes (`ForcePasswordChangeMiddleware`).
- **`Head/`**:
    - Tests executive user management: creating staff accounts, updating roles, archiving staff, and viewing system reports.
- **`MarketSupervisor/`**:
    - `SupervisorRentalApplicationActionTest.php`: Application approval, rejection, and raffle winner selection.
    - `SupervisorVendorManagementTest.php`: Vendor onboarding, unapproved vendor cleanup, and active tenancy guards.
    - Stall mapping update and coordinate validation.
- **`RevenueClerkCollector/`**:
    - Payment collection workflows, official receipt generation, ledger lookups, and payment voiding validations.
- **`Vendor/`**:
    - `VendorRentalApplicationActionTest.php`: Wizard step validation, draft saving, and stall conflict prevention.
    - Vendor LOI filing, digital stall pass inspection, and ticket creation.

### 2.2 Critical Domain & Financial Safety Suites

- **`AdvancePaymentTest.php`**:
    - Multi-month advance payments.
    - Forward `RentalBill` generation.
    - Remainder bill partial allocations.
    - HTTP endpoint settlement verification.
- **`PaymentSafetyGuardsTest.php`**:
    - Prevents double-payment of the same bill.
    - Blocks negative or zero payment amounts.
    - Rejects unauthorized void attempts.
    - Verifies atomic balance rollbacks upon payment voiding.
- **`RentalApplicationLifecycleTest.php`**:
    - End-to-end lifecycle: Submission ➔ Supervisor Review ➔ Conflict Detection ➔ Raffle Draw ➔ Contract Tenancy Creation.
- **`SoftDeleteTest.php`**:
    - Tenancy safety guards: Verifies that vendors with active/pending leases CANNOT be deleted or archived.
    - Verifies soft-deleted records appear in `/archive`.
    - Verifies one-click restoration and permanent deletion.
    - Confirms financial history (bills and payments) remains preserved after vendor archival.
- **`StallAvailabilityValidationTest.php`**:
    - Real-time stall reservation validation.
    - Concurrent application locks preventing double-booking of stalls.
- **`StallMappingApiTest.php` & `StallMappingPerformanceTest.php`**:
    - Benchmarks SVG coordinate queries and response payload sizes.
- **`MaintenanceTicketTest.php`**:
    - Vendor photo attachment upload.
    - Status transitions (`pending` ➔ `in_progress` ➔ `resolved`).
    - Supervisor triage and assignment to staff.

---

## 3. Running Tests & Quality Commands

```bash
# Run full automated test suite
composer test

# Run code style formatting & linting with Laravel Pint
composer lint

# Run a specific test file using Pest
vendor/bin/pest tests/Feature/AdvancePaymentTest.php

# Run tests matching a specific group or description
vendor/bin/pest --filter="AdvancePayment"

# Run tests with code coverage analysis
vendor/bin/pest --coverage
```
