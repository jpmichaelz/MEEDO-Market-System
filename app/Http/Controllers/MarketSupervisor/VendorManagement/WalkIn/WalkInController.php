<?php

namespace App\Http\Controllers\MarketSupervisor\VendorManagement\WalkIn;

use App\Exports\MarketStateExport;
use App\Exports\WalkInSampleSheetExport;
use App\Exports\WalkInTemplateExport;
use App\Http\Controllers\Controller;
use App\Imports\WalkInVendorsImport;
use App\Models\LetterOfIntent;
use App\Models\RentalApplication;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Services\VendorQrCodeService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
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
                $contactNumber = trim($row['new_vendor_contact_number'] ?? $row['contact_number'] ?? '00000000000');
                $address = trim($row['new_vendor_address'] ?? $row['address'] ?? '');
                $stallRaw = trim($row['stall_id'] ?? $row['stall_number'] ?? $row['stall'] ?? '');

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

                // 1. Validate Email (Required for Vendor table)
                if (empty($email) || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
                    $failedRecords[] = [
                        'row' => $rowNum,
                        'name' => $vendorName,
                        'email' => $email ?: 'N/A',
                        'stall' => $stallRaw ?: 'None',
                        'reason' => 'A valid email address is required.',
                    ];

                    continue;
                }

                // 2. Check for duplicate email within the uploaded file
                if (in_array($email, $fileEmails)) {
                    $failedRecords[] = [
                        'row' => $rowNum,
                        'name' => $vendorName,
                        'email' => $email,
                        'stall' => $stallRaw ?: 'None',
                        'reason' => 'Email is duplicated within the uploaded file.',
                    ];

                    continue;
                }

                // 3. Check existing email in DB
                if (Vendor::where('email', $email)->exists()) {
                    $failedRecords[] = [
                        'row' => $rowNum,
                        'name' => $vendorName,
                        'email' => $email,
                        'stall' => $stallRaw ?: 'None',
                        'reason' => "Email '{$email}' already exists in the system.",
                    ];

                    continue;
                }

                $fileEmails[] = $email;

                // 4. Validate Stall if provided
                $stallObj = null;
                if (! empty($stallRaw)) {
                    $stallObj = Stall::where('stall_id', $stallRaw)->orWhere('stall_number', $stallRaw)->first();
                    if (! $stallObj) {
                        $failedRecords[] = [
                            'row' => $rowNum,
                            'name' => $vendorName,
                            'email' => $email,
                            'stall' => $stallRaw,
                            'reason' => "Stall ID/Number '{$stallRaw}' does not exist.",
                        ];

                        continue;
                    }

                    if (in_array($stallObj->status, ['occupied', 'reserved'])) {
                        $failedRecords[] = [
                            'row' => $rowNum,
                            'name' => $vendorName,
                            'email' => $email,
                            'stall' => $stallObj->stall_number ?: $stallRaw,
                            'reason' => "Stall '{$stallObj->stall_number}' is already {$stallObj->status}.",
                        ];

                        continue;
                    }

                    if (in_array($stallObj->stall_id, $fileStalls)) {
                        $failedRecords[] = [
                            'row' => $rowNum,
                            'name' => $vendorName,
                            'email' => $email,
                            'stall' => $stallObj->stall_number ?: $stallRaw,
                            'reason' => "Stall '{$stallObj->stall_number}' is already assigned to another vendor in this import file.",
                        ];

                        continue;
                    }

                    $fileStalls[] = $stallObj->stall_id;
                }

                $successfulRecords[] = [
                    'row' => $rowNum,
                    'name' => $vendorName,
                    'email' => $email,
                    'stall' => $stallObj
                        ? ($stallObj->stall_number ?: $stallObj->stall_id)
                        : 'None',
                ];

                $validatedRows[] = [
                    'email' => $email,
                    'first_name' => $firstName,
                    'middle_name' => $middleName ?: null,
                    'last_name' => $lastName,
                    'contact_number' => $contactNumber,
                    'address' => $address,
                    'stall_id' => $stallObj?->stall_id,
                    'rental_start_date' => $rentalStartDate,
                    'rental_end_date' => $rentalEndDate,
                    'application_status' => $applicationStatus,
                    'application_submitted_at' => $applicationSubmittedAt,
                    'application_reviewed_at' => $applicationReviewedAt,
                ];
            }

            session([
                'walkin_import_preview' => $validatedRows,
            ]);

            $importResult = [
                'total_processed' => count($successfulRecords) + count($failedRecords),
                'successful_count' => count($successfulRecords),
                'failed_count' => count($failedRecords),
                'successful_records' => $successfulRecords,
                'failed_records' => $failedRecords,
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

    public function confirmImport()
    {
        $rows = session('walkin_import_preview', []);

        if (empty($rows)) {
            return back()->with('error', 'No import data found.');
        }

        DB::beginTransaction();

        try {

            foreach ($rows as $row) {

                $baseUsername = strtolower(preg_replace('/[^a-zA-Z0-9]/', '', $row['first_name'].$row['last_name']));

                if (empty($baseUsername)) {
                    $baseUsername = explode('@', $row['email'])[0] ?? 'vendor';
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

                $vendor = Vendor::create([
                    'user_id' => $user->user_id,
                    'email' => $row['email'],
                    'first_name' => $row['first_name'],
                    'middle_name' => $row['middle_name'] ?? null,
                    'last_name' => $row['last_name'],
                    'contact_number' => $row['contact_number'],
                    'address' => $row['address'],
                    'supervisor_id' => Auth::id(),
                    'account_status' => 'active',
                    'approval_status' => 'pending',
                    'record_source' => 'walk_in_digital',
                    'loi_required_by' => now()->addDays(7),
                    'imported_at' => now(),
                    'imported_by' => Auth::id(),
                ]);

                // Ensure QR code is generated for the walk-in vendor
                app(VendorQrCodeService::class)->ensureQrCode($vendor);

                if ($row['stall_id']) {

                    $stall = Stall::find($row['stall_id']);

                    // Parse dates from import, use defaults if not provided
                    $submittedAt = ! empty($row['application_submitted_at']) ? Carbon::parse($row['application_submitted_at']) : now();
                    $reviewedAt = ! empty($row['application_reviewed_at']) ? Carbon::parse($row['application_reviewed_at']) : now();
                    $startDate = ! empty($row['rental_start_date']) ? Carbon::parse($row['rental_start_date']) : now();
                    $endDate = ! empty($row['rental_end_date']) ? Carbon::parse($row['rental_end_date']) : now()->addYear();

                    $rentalApplication = RentalApplication::create([
                        'vendor_id' => $vendor->vendor_id,
                        'stall_id' => $stall->stall_id,
                        'application_status' => 'pending',
                        'record_source' => 'walk_in_digital',
                        'submitted_at' => $submittedAt,
                        'reviewed_at' => $reviewedAt,
                        'reviewed_by' => Auth::id(),
                        'notes' => 'Imported via walk-in vendor CSV/XLSX file upload',
                    ]);

                    StallRental::create([
                        'vendor_id' => $vendor->vendor_id,
                        'stall_id' => $stall->stall_id,
                        'application_id' => $rentalApplication->application_id,
                        'start_date' => $startDate,
                        'end_date' => $endDate,
                        'rental_status' => 'pending',
                        'record_source' => 'walk_in_digital',
                        'monthly_rent' => $stall->rental_rate,
                        'total_amount' => $stall->rental_rate,
                    ]);

                    $stall->update([
                        'status' => 'reserved',
                    ]);
                }
            }

            DB::commit();

            session()->forget('walkin_import_preview');

            Inertia::flash('success', 'Walk-in vendors imported successfully.');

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
     * Register a single walk-in vendor.
     */
    public function registerSingle(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'first_name' => 'required|string|max:100',
            'middle_name' => 'nullable|string|max:100',
            'last_name' => 'required|string|max:100',
            'email' => 'required|email|max:255|unique:vendors,email',
            'contact_number' => 'required|string|regex:/^[0-9+() -]+$/|max:20',
            'address' => 'required|string|max:255',
            'loi_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
        ]);

        try {
            DB::beginTransaction();

            $baseUsername = strtolower(preg_replace('/[^a-zA-Z0-9]/', '', $validated['first_name'].$validated['last_name']));
            if (empty($baseUsername)) {
                $baseUsername = explode('@', $validated['email'])[0] ?? 'vendor';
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

            $vendor = Vendor::create([
                'user_id' => $user->user_id,
                'email' => $validated['email'],
                'first_name' => $validated['first_name'],
                'middle_name' => $validated['middle_name'] ?? null,
                'last_name' => $validated['last_name'],
                'contact_number' => $validated['contact_number'],
                'address' => $validated['address'],
                'supervisor_id' => Auth::id(),
                'account_status' => 'active',
                'approval_status' => 'pending',
                'record_source' => 'walk_in_digital',
                'loi_required_by' => now()->addDays(7),
                'imported_at' => now(),
                'imported_by' => Auth::id(),
            ]);

            app(VendorQrCodeService::class)->ensureQrCode($vendor);

            if ($request->hasFile('loi_file')) {
                $file = $request->file('loi_file');
                // Use a UUID filename to prevent path-traversal and client-name disclosure.
                $safeExtension = $file->extension() ?: 'jpg';
                $filePath = $file->storeAs(
                    'letter-of-intent',
                    Str::uuid().'.'.$safeExtension,
                    'public'
                );

                LetterOfIntent::create([
                    'vendor_id' => $vendor->vendor_id,
                    'file_path' => $filePath,
                    'file_name' => basename($file->getClientOriginalName()), // strip any path component
                    'file_size' => $file->getSize(),
                    'approval_status' => 'pending',
                ]);
            }

            DB::commit();

            Inertia::flash('success', "Walk-in vendor {$validated['first_name']} {$validated['last_name']} registered successfully. Username: {$username}");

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
}
