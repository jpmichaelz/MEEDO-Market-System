# MEEDO Market System - Domain Models & Database Schema

This document details the core domain entities, Eloquent models, database relationships, enums, and role permission matrices in the MEEDO Market System.

---

## 1. Domain Entities & Eloquent Models

The application manages 15 primary Eloquent models residing in `app/Models/`:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                             CORE ENTITY MAP                                 │
│                                                                             │
│               ┌───────────────┐              ┌───────────────┐              │
│               │  User (Auth)  │              │ Establishment │              │
│               └───────┬───────┘              └───────┬───────┘              │
│          ┌────────────┴────────────┐                 │ 1:N                  │
│          ▼                         ▼                 ▼                      │
│   ┌──────────────┐          ┌─────────────┐   ┌─────────────┐               │
│   │    Staff     │          │   Vendor    │   │   Section   │               │
│   └──────────────┘          └──────┬──────┘   └──────┬──────┘               │
│                                    │                 │ 1:N                  │
│                                    │                 ▼                      │
│                                    │          ┌─────────────┐               │
│                                    │          │    Stall    │               │
│                                    │          └──────┬──────┘               │
│                                    │ 1:N             │ 1:N                  │
│                                    ▼                 ▼                      │
│                           ┌─────────────────────────────────┐               │
│                           │        RentalApplication        │               │
│                           └────────────────┬────────────────┘               │
│                                            ▼ Approved                       │
│                                   ┌─────────────────┐                       │
│                                   │   StallRental   │                       │
│                                   └────────┬────────┘                       │
│                                            │ 1:N                            │
│                                            ▼                                │
│                                   ┌─────────────────┐                       │
│                                   │   RentalBill    │                       │
│                                   └────────┬────────┘                       │
│                                            │ 1:N                            │
│                                            ▼                                │
│                                   ┌─────────────────┐                       │
│                                   │  RentalPayment  │                       │
│                                   └────────┬────────┘                       │
│                                            │ 1:N                            │
│                                            ▼                                │
│                                   ┌─────────────────┐                       │
│                                   │PaymentAllocation│                       │
│                                   └─────────────────┘                       │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1.1 User & Identity

- **`User`** (`user_id`): Authenticated account entity using Fortify.
  - *Attributes*: `name`, `email`, `password`, `role` (`UserRole` enum), `avatar`, `must_change_password`, timestamps.
  - *Relationships*: `hasOne(Vendor)`, `hasOne(Staff)`, `hasMany(ActivityLog)`.
- **`Staff`** (`staff_id`): Administrative personnel profile.
  - *Attributes*: `user_id`, `employee_number`, `position`, `department`, `contact_number`.
  - *Relationships*: `belongsTo(User)`.
- **`Vendor`** (`vendor_id`): Market vendor record.
  - *Attributes*: `user_id`, `first_name`, `last_name`, `email`, `contact_number`, `emergency_contact`, `account_status` (`pending`, `approved`, `rejected`), `approval_status`, `qr_code`.
  - *Relationships*: `belongsTo(User)`, `hasOne(LetterOfIntent)`, `hasMany(RentalApplication)`, `hasMany(StallRental)`, `hasMany(MaintenanceTicket)`.

### 1.2 Market Physical Topography

- **`Establishment`** (`establishment_id`): Physical municipal market building/location.
  - *Attributes*: `name`, `code`, `description`, `floors_count`.
  - *Relationships*: `hasMany(Section)`, `hasManyThrough(Stall)`.
- **`Section`** (`section_id`): Market commodity zones (e.g. Fish, Meat, Dry Goods, Vegetables).
  - *Attributes*: `establishment_id`, `name`, `floor_number`, `color_code`.
  - *Relationships*: `belongsTo(Establishment)`, `hasMany(Stall)`.
- **`Stall`** (`stall_id`): Physical vendor stall space.
  - *Attributes*: `section_id`, `establishment_id`, `stall_number`, `rental_rate`, `status` (`available`, `occupied`, `reserved`, `maintenance`, `under_review`), `svg_cell_id`, `dimensions`, `floor_level`.
  - *Relationships*: `belongsTo(Section)`, `belongsTo(Establishment)`, `hasMany(RentalApplication)`, `hasMany(StallRental)`.

### 1.3 Tenancy & Leasing

- **`RentalApplication`** (`application_id`): Formal stall lease application filed by a vendor.
  - *Attributes*: `vendor_id`, `stall_id`, `application_status` (`pending`, `under_review`, `approved`, `rejected`, `selected_for_raffle`, `raffle_winner`), `submitted_at`, `reviewed_at`, `reviewed_by`, `rejection_reason`.
  - *Relationships*: `belongsTo(Vendor)`, `belongsTo(Stall)`, `belongsTo(User, 'reviewed_by')`.
- **`StallRental`** (`rental_id`): Active or historical tenancy contract.
  - *Attributes*: `vendor_id`, `stall_id`, `start_date`, `end_date`, `monthly_rate`, `security_deposit_status` (`pending`, `paid`), `deposit_amount`, `deposit_paid_at`, `rental_status` (`active`, `pending`, `terminated`, `completed`), `termination_reason`, `terminated_at`.
  - *Relationships*: `belongsTo(Vendor)`, `belongsTo(Stall)`, `hasMany(RentalBill)`, `hasMany(MaintenanceTicket)`.

### 1.4 Financial & Payment Ledger

- **`RentalBill`** (`bill_id`): Invoiced rent charge for a specific billing month.
  - *Attributes*: `rental_id`, `bill_number`, `billing_month`, `due_date`, `amount_due`, `amount_paid`, `status` (`RentBillStatus` enum: `unpaid`, `partial`, `paid`, `overdue`), `notes`.
  - *Relationships*: `belongsTo(StallRental, 'rental_id')`, `hasMany(PaymentAllocation)`, `hasManyThrough(RentalPayment)`.
- **`RentalPayment`** (`payment_id`): Payment transaction record.
  - *Attributes*: `rental_id`, `bill_id`, `receipt_number`, `amount`, `payment_date`, `payment_method` (`cash`, `gcash`, `bank_transfer`), `status` (`RentalPaymentStatus` enum: `completed`, `voided`), `collected_by`, `voided_by`, `void_reason`.
  - *Relationships*: `belongsTo(StallRental)`, `belongsTo(RentalBill)`, `belongsTo(User, 'collected_by')`, `hasMany(PaymentAllocation)`.
- **`PaymentAllocation`** (`allocation_id`): Detailed breakdown mapping payments to individual bills.
  - *Attributes*: `payment_id`, `bill_id`, `charge_type` (`monthly_rent`, `security_deposit`, `advance_rent`), `amount_applied`, `billing_period_label`, `allocation_status`.
  - *Relationships*: `belongsTo(RentalPayment, 'payment_id')`, `belongsTo(RentalBill, 'bill_id')`.

### 1.5 Maintenance, Audit, & Offline Sync

- **`MaintenanceTicket`** (`ticket_id`): Stall damage, electrical, or plumbing issue report.
  - *Attributes*: `rental_id`, `vendor_id`, `issue_type`, `priority` (`low`, `medium`, `high`, `urgent`), `status` (`pending`, `in_progress`, `resolved`, `cancelled`), `description`, `photo_path`, `reported_at`, `resolved_at`, `assigned_to`, `resolution_notes`.
  - *Relationships*: `belongsTo(StallRental)`, `belongsTo(Vendor)`, `belongsTo(Staff, 'assigned_to')`.
- **`LetterOfIntent`** (`loi_id`): Preliminary application intent filed by vendors.
  - *Attributes*: `vendor_id`, `business_type`, `preferred_section`, `status`, `generated_pdf_path`.
  - *Relationships*: `belongsTo(Vendor)`.
- **`ActivityLog`** (`id`): Centralized audit trail.
  - *Attributes*: `log_name`, `description`, `subject_type`, `subject_id`, `causer_type`, `causer_id`, `properties`, `created_at`.
  - *Morphs*: `morphTo(subject)`, `morphTo(causer)`.
- **`OfflineSyncLog`** (`sync_id`): Audit record for mobile/offline payment batch operations.
  - *Attributes*: `client_uuid`, `user_id`, `action_type`, `status`, `payload`, `response_data`, `error_message`, `client_timestamp`.
  - *Relationships*: `belongsTo(User)`.

---

## 2. Enums (`app/Enums/`)

| Enum | Class | Values |
| :--- | :--- | :--- |
| **User Role** | `UserRole` | `head`, `market_supervisor`, `revenue_clerk_collector`, `vendor` |
| **Rent Bill Status** | `RentBillStatus` | `unpaid`, `partial`, `paid`, `overdue` |
| **Payment Status** | `RentalPaymentStatus` | `completed`, `voided` |

---

## 3. Role & Permissions Matrix

| Feature / Domain Module | Head Admin | Market Supervisor | Revenue Collector (RCC) | Market Vendor |
| :--- | :---: | :---: | :---: | :---: |
| **User Lifecycle Management** | Full CRUD | ❌ | ❌ | ❌ |
| **System Audit Logs & Archive Purge** | Full (Purge/Clear) | View / Restore | ❌ | ❌ |
| **Database Backup Management** | ✅ | ❌ | ❌ | ❌ |
| **Vendor Document Verification & Approval** | View | Full CRUD | ❌ | ❌ |
| **Interactive Stall Map Configuration** | View | Full CRUD | View | View |
| **Rental Application Review & Raffle Draw**| View | Full Action | ❌ | Create / View Own |
| **Tenancy Creation & Contract Termination** | View | Full Action | ❌ | Request Termination |
| **Walk-In Vendor Batch Import** | View | Full Action | ❌ | ❌ |
| **Payment Collection Terminal & QR Scanner**| View | View | Full Action | ❌ |
| **Advance Payment Auto-Settlement** | View | View | Full Action | ❌ |
| **Payment Voiding with Audit Guard** | View | View | Authorized Void | ❌ |
| **Official Receipt Thermal & PDF Printing** | Print | Print | Full Action | Print Own |
| **Maintenance Ticket Triage & Assignment** | View | Full Action | ❌ | Create / View Own |
| **Vendor Dashboard & Digital Stall Pass** | ❌ | ❌ | ❌ | Full Access |
