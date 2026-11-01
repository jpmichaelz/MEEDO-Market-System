# MEEDO Market System - Domain Models & Database Schema

This document details the core domain entities, Eloquent models, database table schemas, relationships, enums, and role permission matrices in the MEEDO Market System, synchronized directly with `app/Models/` and `app/Enums/`.

---

## 1. Domain Entities & Eloquent Models

The application manages 15 primary Eloquent models residing in `app/Models/`:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                             CORE ENTITY MAP                                 │
│                                                                             │
│          ┌───────────────┐        ┌───────────────┐   ┌───────────────┐     │
│          │  User (Auth)  │        │ Establishment │   │    Section    │     │
│          └───────┬───────┘        └───────┬───────┘   └───────┬───────┘     │
│     ┌────────────┼────────────┐           │ 1:N               │ 1:N         │
│     ▼ 1:1        ▼ 1:N        ▼ 1:1       └─────────┬─────────┘             │
│ ┌───────┐ ┌─────────────┐ ┌────────┐                ▼                       │
│ │ Staff │ │ ActivityLog │ │ Vendor │          ┌───────────┐                 │
│ └───┬───┘ └─────────────┘ └───┬────┘          │   Stall   │                 │
│     │                         │               └─────┬─────┘                 │
│     │ 1:N                     ├──────────┐          │                       │
│     │                         ▼ 1:1      │ 1:N      │ 1:N                   │
│     │              ┌────────────────┐    ▼          ▼                       │
│     │              │ LetterOfIntent │ ┌───────────────────┐                 │
│     │              └────────────────┘ │ RentalApplication │                 │
│     │                                 └─────────┬─────────┘                 │
│     │                                           ▼ 1:N (Approved)            │
│     │         ┌───────────────────┐     ┌───────────────┐                   │
│     └────────►│ MaintenanceTicket │◄────┤  StallRental  │                   │
│     (Staff,   └───────────────────┘     └───────┬───────┘                   │
│      Vendor,                                    │ 1:N                       │
│      Stall)                                     ▼                           │
│                                         ┌───────────────┐                   │
│                                         │  RentalBill   │                   │
│                                         └───────┬───────┘                   │
│                                                 │ 1:N                       │
│                                                 ▼                           │
│                                         ┌───────────────┐                   │
│                                         │ RentalPayment │                   │
│                                         └───────┬───────┘                   │
│                                                 │ 1:N                       │
│                                                 ▼                           │
│                                       ┌───────────────────┐                 │
│                                       │ PaymentAllocation │                 │
│                                       └───────────────────┘                 │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1.1 User & Identity

- **`User`** (Table: `users`, PK: `user_id`): Authenticated account entity using Laravel Fortify.
    - _Attributes_: `username`, `password`, `role` (`UserRole` enum), `email_verified_at`, `must_change_password`, `remember_token`, timestamps, `deleted_at`.
    - _Relationships_: `hasOne(Vendor, 'user_id', 'user_id')`, `hasOne(Staff, 'user_id', 'user_id')`, `hasMany(Vendor, 'supervisor_id', 'user_id')`.
- **`Staff`** (Table: `staff`, PK: `staff_id`): Administrative, supervisor, and collector personnel profile.
    - _Attributes_: `user_id`, `first_name`, `last_name`, `contact_number`, `email`, `position`, `employment_status`, timestamps, `deleted_at`.
    - _Relationships_: `belongsTo(User, 'user_id', 'user_id')`.
- **`Vendor`** (Table: `vendors`, PK: `vendor_id`): Market vendor record.
    - _Attributes_: `user_id`, `supervisor_id`, `email`, `first_name`, `middle_name`, `last_name`, `address`, `birthdate`, `sex`, `residence`, `civil_status`, `occupation`, `annual_gross_income`, `contact_number`, `account_status` (`active`, `inactive`, `suspended`), `approval_status` (`VendorReviewStatus` enum: `pending_profile_review`, `profile_changes_required`, `pending_loi_review`, `loi_revision_required`, `needs_in_person_visit`, `approved`), `record_source`, `loi_required_by`, `imported_at`, `imported_by`, `rejection_reason` (stores active revision notes), `qr_value`, `qr_code`, timestamps, `deleted_at`.
    - _Relationships_: `belongsTo(User, 'user_id', 'user_id')`, `belongsTo(User, 'supervisor_id', 'user_id')`, `hasOne(LetterOfIntent, 'vendor_id', 'vendor_id')` (`letterOfIntent`), `hasMany(LetterOfIntent, 'vendor_id', 'vendor_id')` (`lettersOfIntent`), `hasMany(RentalApplication, 'vendor_id', 'vendor_id')`, `hasMany(StallRental, 'vendor_id', 'vendor_id')`, `hasOne(StallRental, 'vendor_id', 'vendor_id')` (`activeRental`), `hasMany(MaintenanceTicket, 'vendor_id', 'vendor_id')`.

### 1.2 Market Physical Topography

- **`Establishment`** (Table: `establishments`, PK: `id`): Physical municipal market building/location.
    - _Attributes_: `name`, timestamps.
    - _Relationships_: `hasMany(Stall, 'establishment_id')`.
- **`Section`** (Table: `sections`, PK: `section_id`): Market commodity zones (e.g. Fish, Meat, Dry Goods, Vegetables).
    - _Attributes_: `section_name`, `description`, timestamps.
    - _Relationships_: `hasMany(Stall, 'section_id', 'section_id')`.
- **`Stall`** (Table: `stalls`, PK: `stall_id`): Physical vendor stall space bound to the interactive SVG floor map.
    - _Attributes_: `section_id`, `establishment_id`, `stall_number`, `title`, `rental_rate`, `status` (`available`, `occupied`, `reserved`, `maintenance`, `under_review`), `svg_cell_id`, timestamps, `deleted_at`.
    - _Relationships_: `belongsTo(Section, 'section_id', 'section_id')`, `belongsTo(Establishment, 'establishment_id')`, `hasMany(RentalApplication, 'stall_id', 'stall_id')`, `hasOne(RentalApplication, 'stall_id', 'stall_id')` (`holderApplication`), `hasMany(StallRental, 'stall_id', 'stall_id')`, `hasOne(StallRental, 'stall_id', 'stall_id')` (`activeRental`), `hasMany(MaintenanceTicket, 'stall_id', 'stall_id')`.

### 1.3 Tenancy & Leasing

- **`RentalApplication`** (Table: `rental_applications`, PK: `application_id`): Formal stall lease application filed by a vendor.
    - _Attributes_: `vendor_id`, `stall_id`, `application_status` (`pending`, `under_review`, `approved`, `rejected`, `selected_for_raffle`, `raffle_winner`), `record_source`, `submitted_at`, `reviewed_at`, `reviewed_by`, `scheduled_raffle_at`, `rejection_reason`, `notes`, timestamps, `deleted_at`.
    - _Relationships_: `belongsTo(Vendor, 'vendor_id', 'vendor_id')`, `belongsTo(Stall, 'stall_id', 'stall_id')`, `belongsTo(User, 'reviewed_by', 'user_id')`, `hasOne(StallRental, 'application_id', 'application_id')`, `hasMany(StallRental, 'application_id', 'application_id')`.
- **`StallRental`** (Table: `stall_rentals`, PK: `rental_id`): Active or historical tenancy contract created upon application approval.
    - _Attributes_: `vendor_id`, `stall_id`, `application_id`, `occupancy_start_date`, `intended_start_date`, `security_deposit_due_at`, `start_date`, `end_date`, `rental_status` (`active`, `pending`, `terminated`, `completed`, `expired`), `record_source`, `monthly_rent`, `total_amount`, `payment_status`, `current_balance`, `last_bill_generated_date`, `terminated_at`, `termination_reason`, `termination_notes`, `terminated_by`, `termination_requested_at`, `termination_requested_by`, `termination_request_status`, `termination_request_rejection_reason`, `balance_override`, `balance_override_notes`, `notes`, timestamps, `deleted_at`.
    - _Relationships_: `belongsTo(Vendor, 'vendor_id', 'vendor_id')`, `belongsTo(Stall, 'stall_id', 'stall_id')`, `belongsTo(RentalApplication, 'application_id', 'application_id')`, `belongsTo(User, 'terminated_by', 'user_id')`, `belongsTo(User, 'termination_requested_by', 'user_id')`, `hasMany(RentalBill, 'rental_id', 'rental_id')`, `hasMany(RentalPayment, 'rental_id', 'rental_id')`, `hasOne(RentalPayment, 'rental_id', 'rental_id')` (`latestPayment`).

### 1.4 Financial & Payment Ledger

- **`RentalBill`** (Table: `rental_bills`, PK: `bill_id`): Invoiced rent charge for a specific billing month.
    - _Attributes_: `rental_id`, `bill_number`, `billing_month`, `due_date`, `amount_due`, `amount_paid`, `status` (`RentBillStatus` enum: `pending`, `overdue`, `paid`, `partial`, `cancelled`), `notes`, timestamps.
    - _Relationships_: `belongsTo(StallRental, 'rental_id', 'rental_id')`, `hasMany(RentalPayment, 'bill_id', 'bill_id')`, `hasMany(PaymentAllocation, 'bill_id', 'bill_id')`.
- **`RentalPayment`** (Table: `rental_payments`, PK: `payment_id`): Payment transaction record.
    - _Attributes_: `rental_id`, `bill_id`, `payment_tracking_number`, `or_number`, `idempotency_key`, `payment_type`, `amount`, `payment_date`, `payment_method` (`cash`, `gcash`, `bank_transfer`), `recorded_by`, `status` (`RentalPaymentStatus` enum: `active`, `completed`, `voided`), `voided_at`, `void_reason`, `voided_by`, `notes`, timestamps.
    - _Relationships_: `belongsTo(StallRental, 'rental_id', 'rental_id')`, `belongsTo(RentalBill, 'bill_id', 'bill_id')`, `belongsTo(User, 'recorded_by', 'user_id')`, `belongsTo(User, 'voided_by', 'user_id')`, `hasMany(PaymentAllocation, 'payment_id', 'payment_id')`.
- **`PaymentAllocation`** (Table: `payment_allocations`, PK: `allocation_id`): Detailed breakdown mapping payments to individual bills or deposits.
    - _Attributes_: `payment_id`, `bill_id`, `charge_type` (`monthly_rent`, `security_deposit`, `advance_rent`), `amount_applied`, `billing_period_label`, `allocation_status`, `notes`, timestamps.
    - _Relationships_: `belongsTo(RentalPayment, 'payment_id', 'payment_id')`, `belongsTo(RentalBill, 'bill_id', 'bill_id')`.

### 1.5 Maintenance, LOI, Audit, & Offline Sync

- **`MaintenanceTicket`** (Table: `stall_maintenance_tickets`, PK: `ticket_id`): Stall damage, electrical, or plumbing issue report.
    - _Attributes_: `ticket_number`, `stall_id`, `vendor_id`, `assigned_staff_id`, `issue_type`, `title`, `description`, `photo_path`, `priority` (`low`, `medium`, `high`, `urgent`), `status` (`open`, `pending`, `in_progress`, `resolved`, `closed`, `cancelled`), `resolution_notes`, `resolved_at`, timestamps.
    - _Relationships_: `belongsTo(Stall, 'stall_id', 'stall_id')`, `belongsTo(Vendor, 'vendor_id', 'vendor_id')`, `belongsTo(Staff, 'assigned_staff_id', 'staff_id')`.
- **`LetterOfIntent`** (Table: `letter_of_intent`, PK: `loi_id`): Preliminary Letter of Intent document filed by vendors.
    - _Attributes_: `vendor_id`, `reviewed_by`, `file_path`, `file_name`, `file_size`, `approval_status` (`pending`, `approved`, `rejected`), `review_date`, timestamps.
    - _Relationships_: `belongsTo(Vendor, 'vendor_id', 'vendor_id')`, `belongsTo(Staff, 'reviewed_by', 'staff_id')`.
- **`ActivityLog`** (Table: `activity_logs`, PK: `id`): Centralized system audit trail.
    - _Attributes_: `user_id`, `action`, `subject_type`, `subject_id`, `description`, `user_agent`, `ip_address`, `properties`, timestamps.
    - _Relationships_: `belongsTo(User, 'user_id', 'user_id')`, `morphTo('subject')`.
- **`OfflineSyncLog`** (Table: `offline_sync_logs`, PK: `sync_id`): Audit record for mobile/offline payment batch operations.
    - _Attributes_: `client_uuid`, `user_id`, `action_type`, `status`, `payload`, `response_data`, `error_message`, `client_timestamp`, timestamps.
    - _Relationships_: `belongsTo(User, 'user_id', 'user_id')`.

---

## 2. Enums (`app/Enums/`)

| Enum                     | Class                 | Values                                                                                                                                   |
| :----------------------- | :-------------------- | :--------------------------------------------------------------------------------------------------------------------------------------- |
| **User Role**            | `UserRole`            | `head`, `market_supervisor`, `revenue_clerk_collector`, `vendor`                                                                         |
| **Rent Bill Status**     | `RentBillStatus`      | `pending`, `overdue`, `paid`, `partial`, `cancelled`                                                                                     |
| **Payment Status**       | `RentalPaymentStatus` | `active`, `completed`, `voided`                                                                                                          |
| **Vendor Review Status** | `VendorReviewStatus`  | `pending_profile_review`, `profile_changes_required`, `pending_loi_review`, `loi_revision_required`, `needs_in_person_visit`, `approved` |

---

## 3. Role & Permissions Matrix

| Feature / Domain Module                           |     Head Admin     | Market Supervisor | Revenue Collector (RCC) |    Market Vendor    |
| :------------------------------------------------ | :----------------: | :---------------: | :---------------------: | :-----------------: |
| **User Lifecycle Management**                     |     Full CRUD      |        ❌         |           ❌            |         ❌          |
| **System Audit Logs & Archive Purge**             | Full (Purge/Clear) |  View / Restore   |           ❌            |         ❌          |
| **Database Backup Management**                    |         ✅         |        ❌         |           ❌            |         ❌          |
| **Vendor Document Verification & Approval**       |        View        |     Full CRUD     |           ❌            |         ❌          |
| **Interactive Stall Map Configuration**           |        View        |     Full CRUD     |          View           |        View         |
| **Rental Application Review & Raffle Draw**       |        View        |    Full Action    |           ❌            |  Create / View Own  |
| **Tenancy Creation & Contract Termination**       |        View        |    Full Action    |           ❌            | Request Termination |
| **Walk-In Vendor Batch Import**                   |        View        |    Full Action    |           ❌            |         ❌          |
| **Payment Collection Terminal & QR Lookup**       |        View        |       View        |       Full Action       |         ❌          |
| **Advance Payment Auto-Settlement**               |        View        |       View        |       Full Action       |         ❌          |
| **Payment Voiding with Audit Guard**              |        View        |       View        |     Authorized Void     |         ❌          |
| **Official Receipt Thermal & PDF Printing**       |       Print        |       Print       |       Full Action       |      Print Own      |
| **Maintenance Ticket Triage & Assignment**        |        View        |    Full Action    |           ❌            |  Create / View Own  |
| **Vendor Dashboard & Digital Stall Pass (QR ID)** |         ❌         |        ❌         |           ❌            |     Full Access     |
