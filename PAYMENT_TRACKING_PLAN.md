# Rent Payment Tracking System Implementation Plan

## Overview

Implementation of a **rent payment tracking system** (no actual payment processing) for the MEEDO Market System.

---

## Current Schema Analysis

### Existing Tables

1. **`stall_rentals`**
    - Tracks active stall rentals
    - Has monthly_rent, payment_status (unpaid/partial/paid)
    - Missing: occupancy_start_date, link to rental_application, balance tracking

2. **`rental_payments`**
    - Tracks individual payments
    - Missing: link to specific bill, payment tracking status

3. **`rental_applications`**
    - Tracks rental applications
    - Missing: link to created stall_rental

### What's Missing

1. **`rent_bills` table** - Critical for monthly bill tracking
2. **Additional columns** in existing tables to support tracking
3. **Proper relationships** between all entities

---

## Implementation Plan

<!-- ### 1. Database Migrations

#### A. Create `rent_bills` Table (New Table)

```
Columns:
- bill_id (primary key)
- rental_id (foreign key to stall_rentals)
- bill_number (unique string)
- billing_month (date - first day of month)
- due_date (date)
- amount_due (decimal 12,2 - monthly rent)
- amount_paid (decimal 12,2 - default 0)
- status (enum: pending, overdue, paid, partial)
- notes (text, nullable)
- created_at, updated_at

Indexes:
- rental_id
- billing_month
- status
```

#### B. Modify `stall_rentals` Table

- Add `occupancy_start_date` (date, required) - explicitly set by supervisor on approval
- Add `application_id` (unsigned bigint, foreign key to rental_applications) - link to original application
- Add `current_balance` (decimal 12,2, default 0) - tracks total outstanding balance for this rental
- Add `last_bill_generated_date` (date, nullable) - track when last bill was generated
- Modify foreign key to include stall_id

#### C. Modify `rental_payments` Table

- Add `bill_id` (unsigned bigint, foreign key to rent_bills, nullable) - link payment to specific bill
- Add `payment_tracking_number` (string, nullable) - unique identifier for tracking
- Add `recorded_by` (unsigned bigint, foreign key to users, nullable) - who recorded the payment
- Keep `rental_id` for payments not tied to a specific bill

#### D. Modify `rental_applications` Table

- No schema changes needed, just add relationship in model

---

### 2. Enums

#### New Enums

- **`RentBillStatus`**: pending, overdue, paid, partial
- **`RentalPaymentStatus`**: completed (only needed for tracking)

---

### 3. Models & Relationships

#### New Model: `RentBill`

- BelongsTo `StallRental`
- HasMany `RentalPayment`
- Methods:
    - `calculateRemainingBalance()`
    - `isOverdue()`
    - `markAsPaid()`
    - `applyPayment($amount)`

#### Update `StallRental` Model

- BelongsTo `RentalApplication`
- HasMany `RentBill`
- HasMany `RentalPayment`
- Methods:
    - `generateMonthlyBill()`
    - `calculateOutstandingBalance()`
    - `getOutstandingBills()`
    - `getOverdueBills()`
    - `applyPaymentToBalance($amount)`

#### Update `RentalPayment` Model

- BelongsTo `StallRental`
- BelongsTo `RentBill` (nullable)
- BelongsTo `User` (recordedBy)

#### Update `RentalApplication` Model

- HasOne `StallRental`

---

### 4. Actions & Business Logic

#### New Action Classes

- **`ApproveRentalApplicationAndCreateTenancy`**
    - Approves rental application
    - Sets occupancy_start_date
    - Creates StallRental record
    - Generates first RentBill

- **`GenerateMonthlyRentBills`**
    - Generates bills for all active rentals
    - Can be run as console command or manually
    - Handles overdue status updates

- **`RecordRentalPayment`**
    - Records a payment (full or partial)
    - Applies payment to oldest overdue bills first
    - Updates bill statuses and rental balance

- **`UpdateOverdueBills`**
    - Checks pending bills and marks as overdue if due date passed

--- DONE ---- -->

### 5. Console Command

- **`billing:generate-monthly-bills`** - Artisan command to generate monthly bills (can be scheduled)

---

### 6. Controllers

#### Market Supervisor / Head Admin Controllers

- **`RentalApplicationController@approve`** - Updated to accept and set occupancy_start_date
- **`RentBillController`** - View all bills, view vendor bills, mark bills as paid manually
- **`RentalPaymentController`** - Record payments on behalf of vendors
- **`VendorController@show`** - Show vendor details including payment history and balance

#### Vendor Controllers

- **`Vendor\BillingController@index`** - Dashboard: outstanding balance, recent bills, payment history
- **`Vendor\BillingController@bills`** - List all bills with status
- **`Vendor\BillingController@showBill`** - Show single bill details
- **`Vendor\BillingController@history`** - Full payment history

---

### 7. React/Inertia UI Pages

#### Market Supervisor / Admin Pages

- **Approve Rental Application** - Form with occupancy_start_date date picker
- **Vendor Billing Overview** - Shows outstanding balance, overdue status, billing history
- **Record Payment** - Form to record payment for vendor (select bill or apply to balance)
- **Bills Dashboard** - All bills filterable by status, vendor, date

#### Vendor Pages

- **Billing Dashboard** - Summary: current balance, overdue bills count, recent payments
- **My Bills** - Table of all bills (due date, amount, status, remaining balance)
- **Bill Details** - Show single bill details and payment history for that bill
- **Payment History** - Complete history of all payments

---

### 8. Flow Summary

1. Vendor submits rental application
2. Market supervisor approves and sets \*\*occupancy_start_date
3. System creates **StallRental** and generates first \*\*RentBill
4. Every month (via console command or manually), system generates new \*\*RentBill
5. If bill due date passes without full payment, it becomes \*\*overdue
6. When a payment is recorded:
    - Applied to oldest overdue bills first
    - Any remaining goes to pending bills
    - Updates bill statuses and rental current_balance
7. Partial payments are supported and tracked
8. Vendor sees current balance and payment history
9. Supervisor sees overdue vendors and outstanding balances

---

### 9. Key Features

- Monthly bill generation
- Partial payment tracking
- Overdue bill tracking
- Balance accumulation
- Complete payment history
- Bill-level and rental-level balance tracking
