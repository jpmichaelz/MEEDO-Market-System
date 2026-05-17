<?php

namespace App\Http\Controllers\MarketSupervisor\VendorManagement\WalkIn;

use App\Http\Controllers\Controller;
use App\Exports\MarketStateExport;
use App\Imports\WalkInVendorsImport;
use App\Models\User;
use App\Models\Vendor;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\RentalApplication;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Maatwebsite\Excel\Facades\Excel;

class WalkInController extends Controller
{
    /**
     * Export the current market state to Excel or CSV.
     *
     * @param Request $request
     * @return \Symfony\Component\HttpFoundation\BinaryFileResponse
     */
    public function export(Request $request)
    {
        $format = $request->get('format', 'xlsx');
        $fileName = 'market_state_' . now()->format('Y-m-d_H-i-s');

        if ($format === 'csv') {
            return Excel::download(new MarketStateExport, $fileName . '.csv', \Maatwebsite\Excel\Excel::CSV);
        }

        return Excel::download(new MarketStateExport, $fileName . '.xlsx', \Maatwebsite\Excel\Excel::XLSX);
    }

    /**
     * Import walk-in vendors from Excel or CSV with partial import handling and validation.
     *
     * @param Request $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function import(Request $request)
    {
        $request->validate([
            'file' => 'required|mimes:xlsx,csv,txt',
        ]);

        try {
            $data = Excel::toArray(new WalkInVendorsImport, $request->file('file'));
            $rows = $data[0] ?? [];

            $successfulRecords = [];
            $failedRecords = [];

            $fileEmails = [];
            $fileStalls = [];

            foreach ($rows as $index => $row) {
                $rowNum = $index + 2; // +1 for 0-index, +1 for heading row

                $email = trim($row['new_vendor_email'] ?? $row['email'] ?? '');
                $firstName = trim($row['new_vendor_first_name'] ?? $row['first_name'] ?? '');
                $lastName = trim($row['new_vendor_last_name'] ?? $row['last_name'] ?? '');
                $contactNumber = trim($row['new_vendor_contact_number'] ?? $row['contact_number'] ?? '00000000000');
                $address = trim($row['new_vendor_address'] ?? $row['address'] ?? '');
                $stallRaw = trim($row['stall_id'] ?? $row['stall_number'] ?? $row['stall'] ?? '');

                // Skip completely unassigned template rows (where vendor info is entirely empty)
                if (empty($email) && empty($firstName) && empty($lastName)) {
                    continue;
                }

                $vendorName = trim("$firstName $lastName") ?: 'Unknown Vendor';

                // 1. Validate Email (Required for Vendor table)
                if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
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
                if (!empty($stallRaw)) {
                    $stallObj = Stall::where('stall_id', $stallRaw)->orWhere('stall_number', $stallRaw)->first();
                    if (!$stallObj) {
                        $failedRecords[] = [
                            'row' => $rowNum,
                            'name' => $vendorName,
                            'email' => $email,
                            'stall' => $stallRaw,
                            'reason' => "Stall ID/Number '{$stallRaw}' does not exist.",
                        ];
                        continue;
                    }

                    if ($stallObj->status === 'occupied') {
                        $failedRecords[] = [
                            'row' => $rowNum,
                            'name' => $vendorName,
                            'email' => $email,
                            'stall' => $stallObj->stall_number ?: $stallRaw,
                            'reason' => 'Stall already occupied.',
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

                // 5. Database transaction for storing single successful record
                DB::beginTransaction();
                try {
                    // Generate unique username
                    $baseUsername = Str::slug($firstName . $lastName);
                    if (empty($baseUsername)) {
                        $baseUsername = explode('@', $email)[0] ?? 'vendor';
                    }
                    $username = $baseUsername;
                    $counter = 1;
                    while (User::where('username', $username)->exists()) {
                        $username = $baseUsername . $counter;
                        $counter++;
                    }

                    $user = User::create([
                        'username' => $username,
                        'password' => Hash::make(Str::random(12)),
                        'role' => 'vendor',
                        'email_verified_at' => now(),
                    ]);

                    $vendor = Vendor::create([
                        'user_id' => $user->user_id,
                        'email' => $email,
                        'first_name' => $firstName ?: null,
                        'last_name' => $lastName ?: null,
                        'contact_number' => $contactNumber ?: '00000000000',
                        'address' => $address ?: null,
                        'supervisor_id' => Auth::id(),
                        'account_status' => 'active',
                        'approval_status' => 'approved',
                    ]);

                    $assignedStallStr = 'None';
                    if ($stallObj) {
                        RentalApplication::create([
                            'vendor_id' => $vendor->vendor_id,
                            'stall_id' => $stallObj->stall_id,
                            'application_status' => 'approved',
                            'submitted_at' => now(),
                            'reviewed_at' => now(),
                            'reviewed_by' => Auth::id(),
                            'notes' => 'Imported via walk-in vendor import',
                        ]);

                        StallRental::create([
                            'vendor_id' => $vendor->vendor_id,
                            'stall_id' => $stallObj->stall_id,
                            'start_date' => now(),
                            'end_date' => now()->addYear(),
                            'rental_status' => 'active',
                            'monthly_rent' => $stallObj->rental_rate,
                            'total_amount' => $stallObj->rental_rate,
                        ]);

                        $stallObj->update(['status' => 'occupied']);
                        $assignedStallStr = $stallObj->stall_number ?: $stallObj->stall_id;
                    }

                    DB::commit();

                    $successfulRecords[] = [
                        'row' => $rowNum,
                        'name' => $vendorName,
                        'email' => $email,
                        'stall' => $assignedStallStr,
                    ];
                } catch (\Exception $e) {
                    DB::rollBack();
                    $failedRecords[] = [
                        'row' => $rowNum,
                        'name' => $vendorName,
                        'email' => $email,
                        'stall' => $stallRaw ?: 'None',
                        'reason' => 'Database error: ' . $e->getMessage(),
                    ];
                }
            }

            $importResult = [
                'total_processed' => count($successfulRecords) + count($failedRecords),
                'successful_count' => count($successfulRecords),
                'failed_count' => count($failedRecords),
                'successful_records' => $successfulRecords,
                'failed_records' => $failedRecords,
            ];

            return back()->with([
                'success' => 'Import completed with ' . count($successfulRecords) . ' successful and ' . count($failedRecords) . ' failed records.',
                'importResult' => $importResult,
            ]);

        } catch (\Exception $e) {
            return back()->with('error', 'Import processing failed: ' . $e->getMessage());
        }
    }
}
