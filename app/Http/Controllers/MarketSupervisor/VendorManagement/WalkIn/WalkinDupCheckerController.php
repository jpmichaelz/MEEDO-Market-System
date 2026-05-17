<?php

namespace App\Http\Controllers\MarketSupervisor\VendorManagement\Walkin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Maatwebsite\Excel\Facades\Excel;
use App\Imports\WalkInVendorsImport;
use App\Models\Vendor;
use App\Models\Stall;
use Illuminate\Support\Facades\Validator;

class WalkinDupCheckerController extends Controller
{
    //
    public function validateImport(Request $request)
    {
        $request->validate([
            'file' => 'required|mimes:xlsx,csv,txt',
        ]);

        try {
            Excel::import(new WalkInVendorsImport, $request->file('file'));
            return back()->with('success', 'Import completed successfully!');
        } catch (\Exception $e) {
            return back()->with('error', 'Import failed: ' . $e->getMessage());
        }
    }

    public function CheckDuplicate(Request $request)
    {
        $request->validate([
            'file' => 'required|mimes:xlsx,csv,txt',
        ]);

        try {
            // Read data without importing
            $data = Excel::toArray(new WalkInVendorsImport, $request->file('file'));
            $rows = $data[0] ?? [];

            $duplicates = [];
            $errors = [];
            
            $fileEmails = [];
            $fileStalls = [];

            // Fetch existing data for quick lookup
            $existingEmails = Vendor::pluck('email')->filter()->toArray();
            $occupiedStalls = Stall::where('status', 'occupied')->pluck('stall_id')->toArray();

            $import = new WalkInVendorsImport();
            $rules = method_exists($import, 'rules') ? $import->rules() : [];

            foreach ($rows as $index => $row) {
                $rowNum = $index + 2; // +1 for 0-index, +1 for heading row
                
                // Validate format using rules from the import class
                if (!empty($rules)) {
                    $validator = Validator::make($row, $rules);
                    if ($validator->fails()) {
                        foreach ($validator->errors()->all() as $errorMsg) {
                            $errors[] = "Row {$rowNum}: {$errorMsg}";
                        }
                    }
                }

                $email = $row['new_vendor_email'] ?? null;
                $stallId = $row['stall_id'] ?? null;

                // 1. Check duplicate emails in file
                if ($email) {
                    if (in_array($email, $fileEmails)) {
                        $duplicates[] = "Row {$rowNum}: Email '{$email}' is duplicated within the uploaded file.";
                    } else {
                        $fileEmails[] = $email;
                    }
                    
                    // 2. Check existing email in DB
                    if (in_array($email, $existingEmails)) {
                        $duplicates[] = "Row {$rowNum}: Email '{$email}' already exists in the system.";
                    }
                }

                // 3. Check duplicate stall in file
                if ($stallId) {
                    if (in_array($stallId, $fileStalls)) {
                        $duplicates[] = "Row {$rowNum}: Stall ID '{$stallId}' is duplicated within the uploaded file.";
                    } else {
                        $fileStalls[] = $stallId;
                    }

                    // 4. Check if stall is already occupied in DB
                    if (in_array($stallId, $occupiedStalls)) {
                        $errors[] = "Row {$rowNum}: Stall ID '{$stallId}' is already occupied.";
                    }
                }
            }

            if (count($duplicates) > 0 || count($errors) > 0) {
                return response()->json([
                    'status' => 'warning',
                    'message' => 'Validation found issues with the uploaded data.',
                    'duplicates' => $duplicates,
                    'errors' => $errors,
                ], 422);
            }

            return response()->json([
                'status' => 'success',
                'message' => 'No duplicates or errors found. The data is ready for import.',
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to process file: ' . $e->getMessage()
            ], 500);
        }
    }
}
