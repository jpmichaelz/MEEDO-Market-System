# Vendor Payer Rating Filter

Add a "Payer Rating" system that classifies vendors as **Good Payer**, **Bad Payer**, or **Neutral** based on their bill payment history, then allow filtering by this rating.

## Classification Logic (Frontend)

Computed per-vendor from `active_stalls[].payments[]` and bill data. Since bills aren't currently sent to the frontend, we'll compute the rating **on the backend** and pass it as a new field.

**Rating rules** (based on `RentalBill` statuses across all active stalls):
- **Good Payer** – No overdue bills and ≥80% of bills are `paid` on time
- **Bad Payer** – Has any currently `overdue` bills OR >50% of historical bills were overdue at some point
- **Neutral** – Everyone else (mix of on-time and late payments)

> [!IMPORTANT]
> The current frontend data doesn't include individual bill statuses/due dates — only aggregated `payment_status` per rental. To properly classify payers, we need to **load bill history from the backend**.

## Open Questions

> [!IMPORTANT]
> **Q1**: Should the rating consider ALL historical bills or only the current year's bills?
> 
> **Q2**: Are you okay with the 80%/50% thresholds above, or do you want different cutoffs?
> 
> **Q3**: Should the payer rating be a **visible badge/column** in the table, or just a hidden filter criteria?

## Proposed Changes

### Backend – PaymentController

#### [MODIFY] [PaymentController.php](file:///c:/laragon/www/MEEDO-Market-System/app/Http/Controllers/MarketSupervisor/PaymentController/PaymentController.php)

- Eager-load `rentalBills` alongside `rentalPayments` in the `index()` query
- Add a `payer_rating` field to `mapVendor()` output, computed by analyzing bill statuses:
  ```php
  'payer_rating' => $this->computePayerRating($vendor),
  ```
- New `computePayerRating(Vendor $vendor): string` method:
  - Collects all `RentalBill` records across active stall rentals
  - Counts bills by status (`paid`, `overdue`, `partial`, `pending`)
  - Returns `'good'`, `'bad'`, or `'neutral'` based on thresholds

---

### Frontend Types

#### [MODIFY] [payment_types.ts](file:///c:/laragon/www/MEEDO-Market-System/resources/js/pages/Market-Supervisor/Manage-payments/payment_types.ts)

- Add `payer_rating: 'good' | 'bad' | 'neutral'` to `VendorPaymentRow`
- Add `payerRating: '' | 'good' | 'bad' | 'neutral'` to `VendorPaymentFilters`

---

### Frontend Filter UI

#### [MODIFY] [PaymentFilter.tsx](file:///c:/laragon/www/MEEDO-Market-System/resources/js/pages/Market-Supervisor/Manage-payments/PaymentFilter.tsx)

- Add a `StatusFilter` (existing reusable component) with payer rating options:
  - 🟢 Good Payer (green)
  - 🔴 Bad Payer (red)
  - 🟡 Neutral (yellow)

---

### Frontend Filter Logic

#### [MODIFY] [Index.tsx](file:///c:/laragon/www/MEEDO-Market-System/resources/js/pages/Market-Supervisor/Manage-payments/Index.tsx)

- Initialize `payerRating: ''` in filters state
- Add filter condition: `if (filters.payerRating && vendor.payer_rating !== filters.payerRating) return false`

---

### Table Column (Badge)

#### [MODIFY] [PaymentTableList.tsx](file:///c:/laragon/www/MEEDO-Market-System/resources/js/pages/Market-Supervisor/Manage-payments/PaymentTableList.tsx)

- Add a **"Payer Rating"** column after "Total Balance" showing a colored badge:
  - Good → emerald pill with ✓ icon
  - Bad → red pill with ✗ icon  
  - Neutral → amber pill with ~ icon

#### [MODIFY] [PaymentTableMobileCards.tsx](file:///c:/laragon/www/MEEDO-Market-System/resources/js/pages/Market-Supervisor/Manage-payments/PaymentTableMobileCards.tsx)

- Show payer rating badge on mobile cards as well

## Verification Plan

### Manual Verification
- Verify the filter cycles through All → Good → Bad → Neutral → All
- Confirm badge colors render correctly in light/dark mode
- Test with vendors that have varying bill histories
