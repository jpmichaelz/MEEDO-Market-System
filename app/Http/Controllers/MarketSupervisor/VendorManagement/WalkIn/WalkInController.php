<?php

namespace App\Http\Controllers\MarketSupervisor\VendorManagement\WalkIn;

use App\Enums\RentalPaymentStatus;
use App\Exports\MarketStateExport;
use App\Exports\VendorCredentialsExport;
use App\Exports\WalkInFailedRowsExport;
use App\Exports\WalkInSampleSheetExport;
use App\Exports\WalkInTemplateExport;
use App\Http\Controllers\Controller;
use App\Imports\WalkInVendorsImport;
use App\Models\LetterOfIntent;
use App\Models\PaymentAllocation;
use App\Models\RentalApplication;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Services\ActivityLogger;
use App\Services\OfficialReceiptService;
use App\Services\VendorQrCodeService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class WalkInController extends Controller
{
    /**
     * Download sample walk-in vendor template (Excel or CSV).
     *
     * @return BinaryFileResponse
     */
    public function template(Request $request)
    {
        $format = strtolower($request->query('format', 'xlsx'));
        $fileName = 'walk_in_vendor_template_'.now()->format('Y-m-d');

        if ($format === 'csv') {
            return Excel::download(new WalkInSampleSheetExport, $fileName.'.csv', \Maatwebsite\Excel\Excel::CSV);
        }

        return Excel::download(new WalkInTemplateExport, $fileName.'.xlsx', \Maatwebsite\Excel\Excel::XLSX);
    }

    /**
     * Export the current market state to Excel or CSV.
     *
     * @return BinaryFileResponse
     */
    public function export(Request $request)
    {
        $format = $request->get('format', 'xlsx');
        $fileName = 'market_state_'.now()->format('Y-m-d_H-i-s');

        if ($format === 'csv') {
            return Excel::download(new MarketStateExport, $fileName.'.csv', \Maatwebsite\Excel\Excel::CSV);
        }

        return Excel::download(new MarketStateExport, $fileName.'.xlsx', \Maatwebsite\Excel\Excel::XLSX);
    }

    /**
     * Import walk-in vendors from Excel or CSV with partial import handling and validation.
     *
     * @return RedirectResponse
     */
    public function import(Request $request)
    {
        Log::info('Walk-in import request received', [
            'has_file' => $request->hasFile('file'),
            'file_name' => $request->file('file')?->getClientOriginalName(),
            'file_size' => $request->file('file')?->getSize(),
        ]);

        $request->validate([
            'file' => 'required|file|mimes:xlsx,csv,txt|extensions:xlsx,csv,txt|max:10240',
        ]);

        try {
            $file = $request->file('file');
            $data = Excel::toArray(new WalkInVendorsImport, $file);
            $allRows = $data[0] ?? [];

            if (empty($allRows)) {
                throw new \Exception('The uploaded file is empty.');
            }

            // Get the first row as headings and normalize them
            $rawHeadings = $allRows[0];
            $normalizedHeadings = [];
            foreach ($rawHeadings as $key => $heading) {
                $normalizedHeading = strtolower(preg_replace('/[^a-zA-Z0-9]+/', '_', trim($heading)));
                $normalizedHeading = trim($normalizedHeading, '_');
                $normalizedHeadings[$key] = $normalizedHeading;
            }

            // Process data rows (skip heading row) and map to normalized headings
            $rows = [];
            for ($i = 1; $i < count($allRows); $i++) {
                $row = $allRows[$i];
                $normalizedRow = [];
                foreach ($row as $key => $value) {
                    $normalizedKey = $normalizedHeadings[$key] ?? "column_{$key}";
                    $normalizedRow[$normalizedKey] = $value;
                }
                $rows[] = $normalizedRow;
            }

            // Log for debugging
            Log::info('Walk-in import raw headings:', $rawHeadings);
            Log::info('Walk-in import normalized headings:', $normalizedHeadings);
            if (! empty($rows)) {
                Log::info('Walk-in import first data row:', $rows[0]);
            }

            $successfulRecords = [];
            $failedRecords = [];
            $validatedRows = [];
            $fileEmails = [];
            $fileStalls = [];

            foreach ($rows as $index => $row) {
                $rowNum = $index + 2; // +1 for 0-index, +1 for heading row

                $email = trim($row['new_vendor_email'] ?? $row['email'] ?? '');
                $firstName = trim($row['new_vendor_first_name'] ?? $row['first_name'] ?? '');
                $middleName = trim($row['new_vendor_middle_name'] ?? $row['middle_name'] ?? '');
                $lastName = trim($row['new_vendor_last_name'] ?? $row['last_name'] ?? '');
                $rawContactNumber = trim($row['new_vendor_contact_number'] ?? $row['contact_number'] ?? '');
                $contactNumber = $this->sanitizePhilippinePhone($rawContactNumber) ?? ($rawContactNumber ?: '00000000000');
                $address = trim($row['new_vendor_address'] ?? $row['address'] ?? '');
                $stallRaw = trim($row['stall_id'] ?? $row['stall_number'] ?? $row['stall'] ?? '');
                $sectionRaw = trim($row['section'] ?? $row['section_name'] ?? $row['section_id'] ?? '');
                $establishmentRaw = trim($row['establishment'] ?? $row['establishment_name'] ?? '');

                // New columns for backup/restore
                $rentalStartDate = trim($row['current_rental_start_date'] ?? $row['rental_start_date'] ?? '');
                $rentalEndDate = trim($row['current_rental_end_date'] ?? $row['rental_end_date'] ?? '');
                $applicationStatus = trim($row['rental_application_status'] ?? $row['application_status'] ?? 'approved');
                $applicationSubmittedAt = trim($row['rental_application_submitted_at'] ?? $row['submitted_at'] ?? '');
                $applicationReviewedAt = trim($row['rental_application_reviewed_at'] ?? $row['reviewed_at'] ?? '');

                // Skip completely unassigned template rows (where vendor info is entirely empty)
                if (empty($email) && empty($firstName) && empty($lastName)) {
                    continue;
                }

                $vendorName = trim(preg_replace('/\s+/', ' ', "$firstName $middleName $lastName")) ?: 'Unknown Vendor';

                // Check physical LOI status
                $paperLoiRaw = strtolower(trim((string) ($row['paper_loi_verified'] ?? $row['physical_loi_submitted'] ?? $row['loi_verified'] ?? '')));
                $paperLoiVerified = in_array($paperLoiRaw, ['yes', 'true', '1', 'y']) || $request->boolean('all_paper_loi_verified');

                // Check security deposit status
                $depositRaw = strtolower(trim((string) ($row['security_deposit_paid'] ?? $row['deposit_paid'] ?? '')));
                $securityDepositPaid = in_array($depositRaw, ['yes', 'true', '1', 'y'])
                    || $request->boolean('all_security_deposit_paid')
                    || (empty($depositRaw) && $paperLoiVerified);
                $depositOrNumber = trim((string) ($row['security_deposit_or_number'] ?? $row['deposit_or'] ?? $row['or_number'] ?? ''));

                // 1. Validate Email (Optional for walk-ins; auto-generates internal ID if empty)
                if (! empty($email)) {
                    if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
                        $failedRecords[] = [
                            'row' => $rowNum,
                            'name' => $vendorName,
                            'email' => $email,
                            'stall' => $stallRaw ?: 'None',
                            'establishment' => $establishmentRaw ?: null,
                            'section' => $sectionRaw ?: null,
                            'reason' => "The provided email '{$email}' has an invalid format.",
                            'raw_row' => $row,
                        ];

                        continue;
                    }

                    // Check duplicate email within the uploaded file
                    if (in_array($email, $fileEmails)) {
                        $failedRecords[] = [
                            'row' => $rowNum,
                            'name' => $vendorName,
                            'email' => $email,
                            'stall' => $stallRaw ?: 'None',
                            'establishment' => $establishmentRaw ?: null,
                            'section' => $sectionRaw ?: null,
                            'reason' => 'Email is duplicated within the uploaded file.',
                            'raw_row' => $row,
                        ];

                        continue;
                    }

                    // Check existing email in DB
                    if (Vendor::where('email', $email)->exists()) {
                        $failedRecords[] = [
                            'row' => $rowNum,
                            'name' => $vendorName,
                            'email' => $email,
                            'stall' => $stallRaw ?: 'None',
                            'establishment' => $establishmentRaw ?: null,
                            'section' => $sectionRaw ?: null,
                            'reason' => "Email '{$email}' already exists in the system.",
                            'raw_row' => $row,
                        ];

                        continue;
                    }

                    $fileEmails[] = $email;
                }

                // 1b. Validate Contact Number format if provided
                if (! empty($rawContactNumber) && ! $this->sanitizePhilippinePhone($rawContactNumber)) {
                    $failedRecords[] = [
                        'row' => $rowNum,
                        'name' => $vendorName,
                        'email' => $email ?: 'Auto-generated ID',
                        'stall' => $stallRaw ?: 'None',
                        'establishment' => $establishmentRaw ?: null,
                        'section' => $sectionRaw ?: null,
                        'reason' => "Contact number '{$rawContactNumber}' is invalid. Please provide an 11-digit Philippine mobile number (e.g. 09171234567).",
                        'raw_row' => $row,
                    ];

                    continue;
                }

                // 4. Validate Stall if provided
                $stallObj = null;
                if (! empty($stallRaw)) {
                    $stallQuery = Stall::query()->with(['section', 'establishment']);

                    if (! empty($establishmentRaw)) {
                        $normalizedEst = strtolower(str_replace(' ', '_', $establishmentRaw));
                        $stallQuery->whereHas('establishment', function ($q) use ($establishmentRaw, $normalizedEst) {
                            $q->where('name', $establishmentRaw)
                                ->orWhere('name', $normalizedEst);
                        });
                    }

                    if (! empty($sectionRaw)) {
                        $stallQuery->whereHas('section', function ($q) use ($sectionRaw) {
                            $q->where('section_name', $sectionRaw)
                                ->orWhere('section_id', $sectionRaw)
                                ->orWhereRaw('LOWER(section_name) = ?', [strtolower($sectionRaw)]);
                        });
                    }

                    if (is_numeric($stallRaw)) {
                        $stallObj = (clone $stallQuery)->where('stall_id', (int) $stallRaw)->first()
                            ?? Stall::with(['section', 'establishment'])->find((int) $stallRaw);
                    }

                    if (! $stallObj) {
                        $stallObj = $stallQuery->where('stall_number', $stallRaw)->first()
                            ?? Stall::with(['section', 'establishment'])->where('stall_id', $stallRaw)->orWhere('stall_number', $stallRaw)->first();
                    }

                    if (! $stallObj) {
                        $failedRecords[] = [
                            'row' => $rowNum,
                            'name' => $vendorName,
                            'email' => $email,
                            'stall' => $stallRaw,
                            'establishment' => $establishmentRaw ?: null,
                            'section' => $sectionRaw ?: null,
                            'reason' => "Stall ID/Number '{$stallRaw}' does not exist.",
                            'raw_row' => $row,
                        ];

                        continue;
                    }

                    if (in_array($stallObj->status, ['occupied', 'reserved'])) {
                        $failedRecords[] = [
                            'row' => $rowNum,
                            'name' => $vendorName,
                            'email' => $email,
                            'stall' => $stallObj->stall_number ?: $stallRaw,
                            'establishment' => $stallObj->establishment?->name ?? ($establishmentRaw ?: null),
                            'section' => $stallObj->section?->section_name ?? ($sectionRaw ?: null),
                            'reason' => "Stall '{$stallObj->stall_number}' is already {$stallObj->status}.",
                            'raw_row' => $row,
                        ];

                        continue;
                    }

                    if (in_array($stallObj->stall_id, $fileStalls)) {
                        $failedRecords[] = [
                            'row' => $rowNum,
                            'name' => $vendorName,
                            'email' => $email,
                            'stall' => $stallObj->stall_number ?: $stallRaw,
                            'establishment' => $stallObj->establishment?->name ?? ($establishmentRaw ?: null),
                            'section' => $stallObj->section?->section_name ?? ($sectionRaw ?: null),
                            'reason' => "Stall '{$stallObj->stall_number}' is already assigned to another vendor in this import file.",
                            'raw_row' => $row,
                        ];

                        continue;
                    }

                    $fileStalls[] = $stallObj->stall_id;
                }

                $successfulRecords[] = [
                    'row' => $rowNum,
                    'name' => $vendorName,
                    'email' => $email ?: 'Auto-generated (No email)',
                    'contact_number' => $contactNumber ?: 'None',
                    'stall' => $stallObj
                        ? ($stallObj->stall_number ?: $stallObj->stall_id)
                        : 'None',
                    'establishment' => $stallObj?->establishment?->name ?? ($establishmentRaw ?: null),
                    'section' => $stallObj?->section?->section_name ?? ($sectionRaw ?: null),
                    'loi_status' => $paperLoiVerified ? 'Verified (Physical LOI)' : 'Pending (7-day upload)',
                    'deposit_status' => $securityDepositPaid ? 'Paid (Security Deposit)' : 'Pending (RCC Window)',
                ];

                $validatedRows[] = [
                    'email' => $email,
                    'first_name' => $firstName,
                    'middle_name' => $middleName ?: null,
                    'last_name' => $lastName,
                    'contact_number' => $contactNumber,
                    'address' => $address,
                    'birthdate' => ! empty($row['birthdate'] ?? $row['birth_date'] ?? $row['dob'] ?? null) ? (string) ($row['birthdate'] ?? $row['birth_date'] ?? $row['dob']) : null,
                    'sex' => ! empty($row['sex'] ?? $row['gender'] ?? null) ? strtolower((string) ($row['sex'] ?? $row['gender'])) : null,
                    'residence' => ! empty($row['residence'] ?? null) ? (string) $row['residence'] : null,
                    'civil_status' => ! empty($row['civil_status'] ?? null) ? (string) $row['civil_status'] : null,
                    'occupation' => ! empty($row['occupation'] ?? null) ? (string) $row['occupation'] : null,
                    'annual_gross_income' => ! empty($row['annual_gross_income'] ?? $row['gross_income'] ?? $row['income'] ?? null) ? (float) ($row['annual_gross_income'] ?? $row['gross_income'] ?? $row['income']) : null,
                    'stall_id' => $stallObj?->stall_id,
                    'rental_start_date' => $rentalStartDate,
                    'rental_end_date' => $rentalEndDate,
                    'application_status' => $applicationStatus,
                    'application_submitted_at' => $applicationSubmittedAt,
                    'application_reviewed_at' => $applicationReviewedAt,
                    'paper_loi_verified' => $paperLoiVerified,
                    'security_deposit_paid' => $securityDepositPaid,
                    'security_deposit_or_number' => $depositOrNumber,
                ];
            }

            $importToken = (string) Str::uuid();

            // Cache validated rows for confirmation (2 hours)
            Cache::put("walkin_import_{$importToken}", $validatedRows, now()->addHours(2));

            // Cache failed rows for remediation export (2 hours)
            if (! empty($failedRecords)) {
                Cache::put("walkin_import_failed_{$importToken}", $failedRecords, now()->addHours(2));
            }

            session([
                'walkin_import_preview' => $validatedRows,
                'walkin_import_token' => $importToken,
            ]);

            $importResult = [
                'total_processed' => count($successfulRecords) + count($failedRecords),
                'successful_count' => count($successfulRecords),
                'failed_count' => count($failedRecords),
                'successful_records' => $successfulRecords,
                'failed_records' => $failedRecords,
                'import_token' => $importToken,
            ];

            // Return JSON directly for AJAX (fetch) requests so the frontend
            // can read the result without relying on Inertia flash data.
            if ($request->wantsJson() || $request->ajax()) {
                return response()->json([
                    'importResult' => $importResult,
                    'message' => 'Validation completed with '.count($successfulRecords).' valid and '.count($failedRecords).' invalid records.',
                ]);
            }

            Inertia::flash([
                'success' => 'Validation completed with '.count($successfulRecords).' valid and '.count($failedRecords).' invalid records.',
                'importResult' => $importResult,
            ]);

            return back();
        } catch (\Exception $e) {
            return back()->with('error', 'Import processing failed: '.$e->getMessage());
        }
    }

    public function confirmImport(Request $request)
    {
        $token = $request->input('import_token') ?? session('walkin_import_token');
        $rows = [];
        if ($token) {
            $rows = Cache::get("walkin_import_{$token}", []);
        }
        if (empty($rows)) {
            $rows = session('walkin_import_preview', []);
        }

        if (empty($rows)) {
            return back()->with('error', 'No import data found or session expired. Please re-upload your spreadsheet.');
        }

        DB::beginTransaction();

        try {
            $importedCount = 0;
            $skippedStallsCount = 0;
            $importedCredentials = [];
            $importTime = now();

            // Pre-fetch existing usernames to eliminate repeated DB queries during bulk generation
            $existingUsernames = User::pluck('username')->flip()->toArray();

            foreach ($rows as $row) {

                $baseUsername = strtolower(preg_replace('/[^a-zA-Z0-9]/', '', $row['first_name'].$row['last_name']));

                if (empty($baseUsername)) {
                    $baseUsername = ! empty($row['email']) ? explode('@', $row['email'])[0] : 'vendor';
                }

                $username = $baseUsername;
                $counter = 1;

                while (isset($existingUsernames[$username])) {
                    $username = $baseUsername.$counter;
                    $counter++;
                }
                $existingUsernames[$username] = true;

                $user = User::create([
                    'username' => $username,
                    'password' => Hash::make('password12345'),
                    'role' => 'vendor',
                    'email_verified_at' => now(),
                    'must_change_password' => true,
                ]);

                // Assign email or fallback internal local identifier
                $vendorEmail = ! empty($row['email'])
                    ? $row['email']
                    : "vendor_{$username}@balingasag-market.local";

                $paperLoiVerified = (bool) ($row['paper_loi_verified'] ?? false);

                $vendor = Vendor::create([
                    'user_id' => $user->user_id,
                    'email' => $vendorEmail,
                    'first_name' => $row['first_name'],
                    'middle_name' => $row['middle_name'] ?? null,
                    'last_name' => $row['last_name'],
                    'contact_number' => $row['contact_number'],
                    'address' => $row['address'],
                    'birthdate' => ! empty($row['birthdate']) ? rescue(fn () => Carbon::parse($row['birthdate']), null, false) : null,
                    'sex' => ! empty($row['sex']) ? strtolower($row['sex']) : null,
                    'residence' => $row['residence'] ?? null,
                    'civil_status' => $row['civil_status'] ?? null,
                    'occupation' => $row['occupation'] ?? null,
                    'annual_gross_income' => ! empty($row['annual_gross_income']) ? (float) $row['annual_gross_income'] : null,
                    'supervisor_id' => Auth::id(),
                    'account_status' => 'active',
                    'approval_status' => $paperLoiVerified ? 'approved' : 'pending',
                    'record_source' => 'walk_in_digital',
                    'loi_required_by' => $paperLoiVerified ? null : now()->addDays(7),
                    'imported_at' => $importTime,
                    'imported_by' => Auth::id(),
                ]);

                // Ensure QR code is generated for the walk-in vendor
                app(VendorQrCodeService::class)->ensureQrCode($vendor);

                // If physical paper LOI is verified, create an approved LOI record
                if ($paperLoiVerified) {
                    LetterOfIntent::create([
                        'vendor_id' => $vendor->vendor_id,
                        'file_path' => 'physical_loi_on_file',
                        'file_name' => 'Physical Paper LOI (Verified in Office)',
                        'file_size' => 1024,
                        'approval_status' => 'approved',
                    ]);
                }

                $assignedStall = null;

                if (! empty($row['stall_id'])) {
                    // Pessimistic lock on stall to ensure atomic reservation and prevent race condition
                    $stall = Stall::where('stall_id', $row['stall_id'])
                        ->lockForUpdate()
                        ->first();

                    if (! $stall || in_array($stall->status, ['occupied', 'reserved'])) {
                        $skippedStallsCount++;
                        Log::warning('Stall became unavailable during walk-in import confirmation', [
                            'stall_id' => $row['stall_id'],
                            'stall_status' => $stall?->status,
                            'vendor_id' => $vendor->vendor_id,
                        ]);
                    } else {
                        $assignedStall = $stall;

                        // Parse dates from import, use defaults if not provided
                        $submittedAt = ! empty($row['application_submitted_at']) ? Carbon::parse($row['application_submitted_at']) : now();
                        $reviewedAt = ! empty($row['application_reviewed_at']) ? Carbon::parse($row['application_reviewed_at']) : now();
                        $startDate = ! empty($row['rental_start_date']) ? Carbon::parse($row['rental_start_date']) : now();
                        $endDate = ! empty($row['rental_end_date']) ? Carbon::parse($row['rental_end_date']) : now()->addYear();

                        $durationMonths = max(1, $startDate->diffInMonths($endDate));
                        $totalAmount = round((float) ($stall->rental_rate ?? 0) * $durationMonths, 2);

                        $securityDepositPaid = isset($row['security_deposit_paid'])
                            ? (bool) $row['security_deposit_paid']
                            : $paperLoiVerified;
                        $isActive = $paperLoiVerified && $securityDepositPaid;

                        $rentalApplication = RentalApplication::create([
                            'vendor_id' => $vendor->vendor_id,
                            'stall_id' => $stall->stall_id,
                            'application_status' => $paperLoiVerified ? 'approved' : 'pending',
                            'record_source' => 'walk_in_digital',
                            'submitted_at' => $submittedAt,
                            'reviewed_at' => $reviewedAt,
                            'reviewed_by' => Auth::id(),
                            'notes' => 'Imported via walk-in vendor CSV/XLSX file upload',
                        ]);

                        $stallRental = StallRental::create([
                            'vendor_id' => $vendor->vendor_id,
                            'stall_id' => $stall->stall_id,
                            'application_id' => $rentalApplication->application_id,
                            'start_date' => $startDate,
                            'end_date' => $endDate,
                            'occupancy_start_date' => $isActive ? $startDate : null,
                            'intended_start_date' => $startDate,
                            'rental_status' => $isActive ? 'active' : 'pending',
                            'record_source' => 'walk_in_digital',
                            'monthly_rent' => $stall->rental_rate,
                            'total_amount' => $totalAmount,
                            'current_balance' => $isActive ? (float) $stall->rental_rate : 0.0,
                            'security_deposit_due_at' => $isActive ? null : now()->addDays(7),
                        ]);

                        $stall->update([
                            'status' => $isActive ? 'occupied' : 'reserved',
                        ]);

                        if ($isActive) {
                            $depositAmount = (float) ($stall->rental_rate ?? 0);
                            if ($depositAmount > 0) {
                                $depositOrNumber = trim((string) ($row['security_deposit_or_number'] ?? ''));
                                $effectiveOrNumber = ! empty($depositOrNumber) ? $depositOrNumber : OfficialReceiptService::getNextOrNumber();

                                while (RentalPayment::where('or_number', $effectiveOrNumber)->where('status', '!=', 'voided')->exists()) {
                                    $effectiveOrNumber = OfficialReceiptService::incrementOrString($effectiveOrNumber);
                                }

                                $trackingNumber = 'DEP-'.$stallRental->rental_id.'-'.now()->format('YmdHis').'-'.rand(100, 999);

                                $payment = RentalPayment::create([
                                    'rental_id' => $stallRental->rental_id,
                                    'bill_id' => null,
                                    'payment_tracking_number' => $trackingNumber,
                                    'or_number' => $effectiveOrNumber,
                                    'payment_type' => 'security_deposit',
                                    'amount' => $depositAmount,
                                    'payment_date' => $startDate->toDateString(),
                                    'payment_method' => 'cash',
                                    'recorded_by' => Auth::id(),
                                    'notes' => 'Security deposit recorded via walk-in vendor bulk import',
                                    'status' => RentalPaymentStatus::COMPLETED,
                                ]);

                                PaymentAllocation::create([
                                    'payment_id' => $payment->payment_id,
                                    'bill_id' => null,
                                    'charge_type' => 'security_deposit',
                                    'amount_applied' => $depositAmount,
                                    'billing_period_label' => 'Security Deposit (1-Month)',
                                    'allocation_status' => 'full',
                                    'notes' => '1-month advance security deposit',
                                ]);
                            }

                            $firstBillDate = $startDate->copy()->addMonth();
                            $billingMonth = $firstBillDate->copy()->startOfMonth()->toDateString();
                            $dueDay = min((int) $startDate->day, (int) $firstBillDate->copy()->endOfMonth()->day);
                            $dueDate = $firstBillDate->copy()->setDay($dueDay);
                            $isOverdue = $dueDate->copy()->startOfDay()->lt(now()->startOfDay());

                            $billNumber = 'BILL-'.$stallRental->rental_id.'-'.now()->format('YmdHis').'-'.rand(1000, 9999);

                            RentalBill::create([
                                'rental_id' => $stallRental->rental_id,
                                'bill_number' => $billNumber,
                                'billing_month' => $billingMonth,
                                'due_date' => $dueDate,
                                'amount_due' => $stall->rental_rate,
                                'amount_paid' => 0,
                                'status' => $isOverdue ? 'overdue' : 'pending',
                                'notes' => 'Generated on walk-in vendor bulk import',
                            ]);

                            $stallRental->update([
                                'last_bill_generated_date' => $billingMonth,
                                'payment_status' => $isOverdue ? 'overdue' : 'paid',
                            ]);
                        }
                    }
                }

                $importedCredentials[] = [
                    'vendor_id' => $vendor->vendor_id,
                    'full_name' => trim("{$vendor->first_name} {$vendor->last_name}"),
                    'username' => $username,
                    'default_password' => 'password12345',
                    'stall' => $assignedStall ? ($assignedStall->stall_number ?: "Stall #{$assignedStall->stall_id}") : 'Unassigned',
                    'contact_number' => $vendor->contact_number,
                    'email' => $vendor->email,
                    'approval_status' => $vendor->approval_status,
                    'created_at' => now()->toDateTimeString(),
                ];

                $importedCount++;
            }

            ActivityLogger::log(
                action: 'bulk_import',
                subjectType: Vendor::class,
                subjectId: null,
                description: "Bulk imported {$importedCount} walk-in vendors (Batch at {$importTime->toDateTimeString()}). {$skippedStallsCount} stall(s) skipped.",
                user: Auth::user()
            );

            DB::commit();

            session()->forget(['walkin_import_preview', 'walkin_import_token']);
            if ($token) {
                Cache::forget("walkin_import_{$token}");
            }
            session(['last_imported_batch_timestamp' => $importTime->toDateTimeString()]);
            session(['last_imported_credentials' => $importedCredentials]);

            $successMsg = $skippedStallsCount > 0
                ? "{$importedCount} walk-in vendors imported. Note: {$skippedStallsCount} stall(s) could not be reserved because they are no longer available."
                : 'Walk-in vendors imported successfully.';

            Inertia::flash('success', $successMsg);
            Inertia::flash('importedCredentials', $importedCredentials);
            session()->flash('importedCredentials', $importedCredentials);
            session()->flash('batchTimestamp', $importTime->toDateTimeString());

            if (request()->wantsJson() || request()->ajax()) {
                return response()->json([
                    'message' => $successMsg,
                    'importedCredentials' => $importedCredentials,
                    'batch_timestamp' => $importTime->toDateTimeString(),
                ]);
            }

            return back();
        } catch (\Exception $e) {

            DB::rollBack();

            return back()->with(
                'error',
                'Import failed: '.$e->getMessage()
            );
        }
    }

    /**
     * Download CSV of credentials from the last successful import.
     */
    public function exportCredentials(Request $request): BinaryFileResponse|RedirectResponse
    {
        $credentials = session('last_imported_credentials', []);

        if (empty($credentials)) {
            return back()->with('error', 'No recent import credentials found to export.');
        }

        $fileName = 'walk_in_vendor_credentials_'.now()->format('Y-m-d_H-i-s');

        return Excel::download(
            new VendorCredentialsExport($credentials),
            $fileName.'.csv',
            \Maatwebsite\Excel\Excel::CSV
        );
    }

    /**
     * Download CSV of failed rows from an import session.
     */
    public function exportFailedRows(string $token): BinaryFileResponse|RedirectResponse
    {
        $records = Cache::get("walkin_import_failed_{$token}", []);

        if (empty($records)) {
            return back()->with('error', 'No failed records found for this import session, or the session has expired.');
        }

        $fileName = 'walk_in_failed_rows_'.now()->format('Y-m-d_H-i-s');

        return Excel::download(
            new WalkInFailedRowsExport($records),
            $fileName.'.csv',
            \Maatwebsite\Excel\Excel::CSV
        );
    }

    /**
     * Rollback a bulk import batch, freeing stalls and removing accounts.
     */
    public function rollbackBatch(Request $request): RedirectResponse
    {
        $timestampInput = $request->input('imported_at') ?? session('last_imported_batch_timestamp');

        if (empty($timestampInput)) {
            return back()->with('error', 'No import batch timestamp specified to rollback.');
        }

        $batchTimestamp = Carbon::parse($timestampInput)->toDateTimeString();

        $vendors = Vendor::where('imported_by', Auth::id())
            ->where('imported_at', $batchTimestamp)
            ->get();

        if ($vendors->isEmpty()) {
            return back()->with('error', 'No vendors found for this import batch timestamp.');
        }

        $vendorIds = $vendors->pluck('vendor_id');
        $userIds = $vendors->pluck('user_id')->filter();

        $stallRentals = StallRental::whereIn('vendor_id', $vendorIds)->get();
        $rentalIds = $stallRentals->pluck('rental_id');
        $stallIds = $stallRentals->pluck('stall_id')->filter()->unique();

        // Check if any active external payments exist on these rentals (exclude bulk import generated security deposit payments)
        $externalPaymentsExist = RentalPayment::whereIn('rental_id', $rentalIds)
            ->whereNull('voided_at')
            ->where(function ($q) {
                $q->whereNull('notes')
                    ->orWhere('notes', 'NOT LIKE', '%walk-in vendor bulk import%');
            })
            ->exists();

        if ($externalPaymentsExist) {
            return back()->with('error', 'Cannot rollback import: payments have already been collected for vendors in this batch.');
        }

        DB::beginTransaction();

        try {
            // Delete allocations and payments generated during this import
            $importPaymentIds = RentalPayment::whereIn('rental_id', $rentalIds)->pluck('payment_id');
            PaymentAllocation::whereIn('payment_id', $importPaymentIds)->delete();
            RentalPayment::whereIn('payment_id', $importPaymentIds)->forceDelete();

            RentalBill::whereIn('rental_id', $rentalIds)->forceDelete();

            foreach ($stallRentals as $rental) {
                $rental->forceDelete();
            }

            foreach ($stallIds as $stallId) {
                $hasOtherActiveRental = StallRental::where('stall_id', $stallId)
                    ->whereIn('rental_status', ['active', 'pending'])
                    ->exists();

                if (! $hasOtherActiveRental) {
                    Stall::where('stall_id', $stallId)->update(['status' => 'available']);
                }
            }

            RentalApplication::whereIn('vendor_id', $vendorIds)->forceDelete();
            LetterOfIntent::whereIn('vendor_id', $vendorIds)->forceDelete();
            Vendor::whereIn('vendor_id', $vendorIds)->forceDelete();
            User::whereIn('user_id', $userIds)->forceDelete();

            ActivityLogger::log(
                action: 'bulk_import_rollback',
                subjectType: Vendor::class,
                subjectId: null,
                description: "Rolled back walk-in import batch from {$batchTimestamp} ({$vendors->count()} vendors removed).",
                user: Auth::user()
            );

            DB::commit();

            session()->forget(['last_imported_batch_timestamp', 'last_imported_credentials']);

            return back()->with('success', "Import batch from {$batchTimestamp} rolled back successfully ({$vendors->count()} vendors removed).");
        } catch (\Exception $e) {
            DB::rollBack();

            return back()->with('error', 'Rollback failed: '.$e->getMessage());
        }
    }

    /**
     * Register a single walk-in vendor.
     */
    public function registerSingle(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'first_name' => 'required|string|max:100',
            'middle_name' => 'nullable|string|max:100',
            'last_name' => 'required|string|max:100',
            'email' => 'nullable|email|max:255|unique:vendors,email',
            'contact_number' => 'required|string|max:20',
            'address' => 'required|string|max:255',
            'loi_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'paper_loi_verified' => 'nullable|boolean',
        ]);

        $sanitizedPhone = $this->sanitizePhilippinePhone($validated['contact_number']);
        if (! $sanitizedPhone) {
            return back()->withErrors([
                'contact_number' => 'Please provide a valid 11-digit Philippine contact number (e.g. 09171234567).',
            ])->withInput();
        }
        $validated['contact_number'] = $sanitizedPhone;

        try {
            DB::beginTransaction();

            $baseUsername = strtolower(preg_replace('/[^a-zA-Z0-9]/', '', $validated['first_name'].$validated['last_name']));
            if (empty($baseUsername)) {
                $baseUsername = ! empty($validated['email']) ? explode('@', $validated['email'])[0] : 'vendor';
            }

            $username = $baseUsername;
            $counter = 1;
            while (User::where('username', $username)->exists()) {
                $username = $baseUsername.$counter;
                $counter++;
            }

            $user = User::create([
                'username' => $username,
                'password' => Hash::make('password12345'),
                'role' => 'vendor',
                'email_verified_at' => now(),
                'must_change_password' => true,
            ]);

            $vendorEmail = ! empty($validated['email'])
                ? $validated['email']
                : "vendor_{$username}@balingasag-market.local";

            $paperLoiVerified = $request->boolean('paper_loi_verified');

            $vendor = Vendor::create([
                'user_id' => $user->user_id,
                'email' => $vendorEmail,
                'first_name' => $validated['first_name'],
                'middle_name' => $validated['middle_name'] ?? null,
                'last_name' => $validated['last_name'],
                'contact_number' => $validated['contact_number'],
                'address' => $validated['address'],
                'supervisor_id' => Auth::id(),
                'account_status' => 'active',
                'approval_status' => $paperLoiVerified ? 'approved' : 'pending',
                'record_source' => 'walk_in_digital',
                'loi_required_by' => $paperLoiVerified ? null : now()->addDays(7),
                'imported_at' => now(),
                'imported_by' => Auth::id(),
            ]);

            app(VendorQrCodeService::class)->ensureQrCode($vendor);

            if ($paperLoiVerified) {
                LetterOfIntent::create([
                    'vendor_id' => $vendor->vendor_id,
                    'file_path' => 'physical_loi_on_file',
                    'file_name' => 'Physical Paper LOI (Verified in Office)',
                    'file_size' => 1024,
                    'approval_status' => 'approved',
                ]);
            } elseif ($request->hasFile('loi_file')) {
                $file = $request->file('loi_file');
                $safeExtension = $file->extension() ?: 'jpg';
                $filePath = $file->storeAs(
                    'letter-of-intent',
                    Str::uuid().'.'.$safeExtension,
                    'public'
                );

                LetterOfIntent::create([
                    'vendor_id' => $vendor->vendor_id,
                    'file_path' => $filePath,
                    'file_name' => basename($file->getClientOriginalName()),
                    'file_size' => $file->getSize(),
                    'approval_status' => 'pending',
                ]);
            }

            DB::commit();

            $statusText = $paperLoiVerified ? 'Approved immediately (Paper LOI verified)' : 'Pending (7-day LOI submission)';
            Inertia::flash('success', "Walk-in vendor {$validated['first_name']} {$validated['last_name']} registered successfully ({$statusText}). Username: {$username}");

            return back();
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Single walk-in vendor registration failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return back()->with('error', 'Failed to register walk-in vendor: '.$e->getMessage());
        }
    }

    /**
     * Normalize and sanitize Philippine mobile numbers.
     * Converts formats like '09171234567', '639171234567', '9171234567',
     * '0917-123-4567', or scientific notation '9.17123E+09' to '09XXXXXXXXX'.
     */
    protected function sanitizePhilippinePhone(?string $input): ?string
    {
        if (empty($input)) {
            return null;
        }

        $raw = trim((string) $input);

        // Handle scientific notation from spreadsheet (e.g. 9.17123E+09)
        if (stripos($raw, 'E+') !== false && is_numeric($raw)) {
            $raw = sprintf('%.0f', (float) $raw);
        }

        // Remove all non-numeric characters
        $cleaned = preg_replace('/[^0-9]/', '', $raw);

        // 639XXXXXXXXX (12 digits) -> 09XXXXXXXXX
        if (str_starts_with($cleaned, '63') && strlen($cleaned) === 12) {
            $cleaned = '0'.substr($cleaned, 2);
        }

        // 9XXXXXXXXX (10 digits, missing leading zero) -> 09XXXXXXXXX
        if (strlen($cleaned) === 10 && str_starts_with($cleaned, '9')) {
            $cleaned = '0'.$cleaned;
        }

        return preg_match('/^09[0-9]{9}$/', $cleaned) ? $cleaned : null;
    }
}
