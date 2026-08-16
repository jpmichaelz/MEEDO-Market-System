# Appendix D: Traceability Matrix

The Traceability Matrix establishes a bidirectional link between system requirements, project sources, implementation design components, and verification test cases. This matrix demonstrates end-to-end traceability across the software lifecycle for the **MEEDO Market System**.

| Req ID | Source | Design Component | Test Case ID |
| :--- | :--- | :--- | :--- |
| **FR-001** | User Story / Fortify Auth | `App\Actions\Fortify\CreateNewUser`, `resources/js/pages/auth/Register.tsx` | TC-AUTH-001 |
| **FR-002** | Business Rule / Fortify Auth | `App\Http\Controllers\Auth\PasswordResetLinkController`, `App\Http\Controllers\Auth\NewPasswordController` | TC-AUTH-002 |
| **FR-003** | Use Case / Middleware | `App\Http\Middleware\CheckRole`, `App\Enums\UserRole`, `resources/js/layouts/` | TC-AUTH-003 |
| **FR-004** | User Story / Supervisor | `App\Http\Controllers\MarketSupervisor\VendorManagement\VendorController`, `App\Http\Controllers\MarketSupervisor\UpdateApprovalController` | TC-VND-001 |
| **FR-005** | Stakeholder Request | `App\Http\Controllers\MarketSupervisor\VendorManagement\VendorDetailsController`, `App\Http\Controllers\MarketSupervisor\VendorManagement\DeleteVendorController` | TC-VND-002 |
| **FR-006** | System Requirement | `App\Http\Controllers\MarketSupervisor\VendorManagement\WalkIn\WalkInController`, `App\Imports\WalkInVendorsImport`, `App\Exports\WalkInTemplateExport` | TC-VND-003 |
| **FR-007** | System Requirement | `App\Services\StallService`, `App\Http\Controllers\Vendor\MyStall\GetQRCodeController`, `App\Models\Vendor` | TC-VND-004 |
| **FR-008** | Business Rule / Vendor | `App\Http\Controllers\Vendor\LetterOfIntent\LetterOfIntentController`, `resources/js/Pages/Landing-Page/LOI/LoiGenerator.tsx` | TC-LOI-001 |
| **FR-009** | System Requirement | `App\Services\StallService`, `App\Http\Controllers\MarketSupervisor\StallMappingController`, `resources/js/Pages/Market-Supervisor/StallMapping/Index.tsx` | TC-STL-001 |
| **FR-010** | Use Case / Stall Mgmt | `App\Http\Controllers\MarketSupervisor\StallMappingController`, `App\Services\Cache\ReferenceDataCacheService` | TC-STL-002 |
| **FR-011** | User Story / Vendor | `App\Http\Controllers\Vendor\RentalApplication\StoreRentalApplicationController`, `App\Http\Controllers\Vendor\RentalApplication\ShowRentalApplicationController` | TC-APP-001 |
| **FR-012** | Business Rule / Supervisor | `App\Http\Controllers\MarketSupervisor\RentalApplication\UpdateRentalApplicationController`, `App\Actions\ApproveRentalApplicationAndCreateTenancy` | TC-APP-002 |
| **FR-013** | Use Case / Vendor | `App\Http\Controllers\Vendor\RentalApplication\DeleteRentalApplicationController` | TC-APP-003 |
| **FR-014** | Business Rule / Automation | `App\Console\Commands\GenerateMonthlyBills`, `App\Actions\GenerateRentalBill` | TC-BIL-001 |
| **FR-015** | User Story / Supervisor & Vendor | `App\Http\Controllers\MarketSupervisor\PaymentController\RentBillController`, `App\Http\Controllers\Vendor\BillingController` | TC-BIL-002 |
| **FR-016** | System Requirement | `App\Console\Commands\UpdateOverdueBillsCommand`, `App\Enums\RentBillStatus` | TC-BIL-003 |
| **FR-017** | User Story / RCC | `App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction\RecordPaymentController`, `App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction\IndexPaymentRecordController`, `App\Actions\RecordRentalPayment` | TC-PAY-001 |
| **FR-018** | Stakeholder Request | `resources/js/Pages/Revenue-clerk-collector/payment-transaction/QRCodeScanner.tsx`, `GetVendorPaymentsController` | TC-PAY-002 |
| **FR-019** | User Story / RCC & Supervisor | `App\Http\Controllers\RevenueClerkCollectorController\PaymentsHistory\PaymentsHistoryController`, `App\Http\Controllers\MarketSupervisor\PaymentController\BillingHistoryController` | TC-PAY-003 |
| **FR-020** | User Story / Vendor | `App\Http\Controllers\Vendor\StallRental\RequestTerminationController`, `App\Models\StallRental` | TC-TRM-001 |
| **FR-021** | Business Rule / Supervisor | `App\Http\Controllers\MarketSupervisor\StallRental\TerminateStallRentalController`, `App\Http\Controllers\MarketSupervisor\StallRental\HandleTerminationRequestController` | TC-TRM-002 |
| **FR-022** | System Requirement | `App\Services\NotificationService`, `App\Http\Controllers\NotificationController`, `resources/js/hooks/useRealTimeNotifications.ts` | TC-NOT-001 |
| **FR-023** | System Requirement / Security | `App\Services\ActivityLogger`, `App\Http\Controllers\ActivityLogController`, `App\Console\Commands\CleanOldActivityLogs` | TC-ACT-001 |
| **FR-024** | Business Rule / Head Admin | `App\Http\Controllers\Head\CreateUserController`, `App\Http\Controllers\Head\UpdateUserController`, `App\Http\Controllers\Head\DeleteUserController` | TC-USR-001 |
| **FR-025** | Stakeholder Request | `App\Http\Controllers\MarketSupervisor\PaymentController\PaymentReportsController`, `App\Exports\PaymentReportExport` | TC-REP-001 |
| **FR-026** | User Story / Head Admin | `App\Http\Controllers\Head\DashboardController`, `resources/js/Pages/Head/Reports.tsx` | TC-REP-002 |
| **FR-027** | System Requirement | `App\Http\Controllers\HelpSupportController`, `resources/js/Pages/HelpSupport/` | TC-SUP-001 |
| **NFR-001** | Performance | `App\Services\Cache\DashboardCacheService`, `App\Services\Cache\ReferenceDataCacheService` | TC-PERF-001 |
| **NFR-002** | Performance / Payload | `App\Http\Resources\StallResource`, `App\Http\Resources\SectionResource`, `App\Http\Resources\VendorResource` | TC-PERF-002 |
| **NFR-003** | Security / Data Protection | `App\Http\Middleware\CheckRole`, `App\Http\Middleware\EnsureVendorIsApproved`, `App\Policies\` | TC-SEC-001 |
| **NFR-004** | Security / Auth | Fortify Authentication Guard, `bcrypt` password hashing, HTTPS enforcement | TC-SEC-002 |
| **NFR-005** | Reliability / Resilience | `App\Jobs\RunAutoBackup`, `Spatie\Backup\BackupServiceProvider` | TC-REL-001 |
| **NFR-006** | Usability / Design System | Tailwind CSS v4, `resources/js/consts/color.ts` shared design tokens | TC-USA-001 |
| **NFR-007** | Maintainability / Code Quality | Laravel 12 architecture conventions, Laravel Pint code standards, TypeScript type definitions | TC-MNT-001 |
| **NFR-008** | Interoperability / Export | `Maatwebsite\Excel` integration, `Barryvdh\DomPDF` PDF generation engine | TC-INT-001 |
