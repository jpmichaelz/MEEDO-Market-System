# Notification Navigation Fix Plan

## Problem
Clicking a notification sometimes lands on 403/404.

## Root cause
1. `NotificationService::send()` always adds all `head` users, but each notification class hardcodes a role-specific URL (`/vendor/...`, `/market-supervisor/...`, `/rcc/...`). Head has no such routes -> error page.
2. Legacy stored URLs (`/vendor/payments`, `/vendor/stalls`, ...) were only remapped in the list endpoint, not in pending toasts.
3. `NotificationController` line ~191 defaults to `/vendor/dashboard` for any role.

## Fix (done)
- [x] `NotificationService::resolveUrl($url, $role)`: remap legacy paths; if URL prefix does not match recipient role, fall back to that role's dashboard.
- [x] Used in `NotificationController::index` and `NotificationService::getPendingToasts`.

## Remaining / verify
- [ ] Manual click-test per role (vendor, market_supervisor, rcc, head) for every type in `app/Notifications`.
- [ ] Optional: Head-specific destinations (e.g. `/head/reports` for payment types) via per-type map in `resolveUrl`.
- [ ] Optional: change `NotificationController` store default URL (`/vendor/dashboard`) to role-aware.
- [ ] Add Pest test: `resolveUrl` returns dashboard for mismatched role, same URL for matching role.

## URL audit (all valid for owning role)
| Notification | URL | Owner role |
|---|---|---|
| VendorSecurityDepositPaid, TerminationRequestRejected, ContractTerminated | /vendor/mystall | vendor |
| StallDueReminder, PaymentReceived, PaymentOverdue | /vendor/payment-history | vendor |
| RaffleScheduled, ApplicationRejected | /vendor/dashboard | vendor |
| ApplicationApproved | /vendor/rental-application | vendor |
| LoiApproved | /vendor/documents | vendor |
| MaintenanceTicketStatusUpdated | /vendor/maintenance-tickets | vendor |
| TerminationRequest | /market-supervisor/contract-terminations | supervisor |
| SecurityDepositReceived | /market-supervisor/manage-vendors | supervisor |
| MaintenanceTicketCreated | /market-supervisor/maintenance-tickets | supervisor |
| LoiSubmitted, ApplicationSubmitted | /market-supervisor/rental-applications | supervisor |
| TenancyCreatedRcc | /rcc/payment-transaction | rcc |
