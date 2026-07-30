<?php

namespace App\Http\Controllers\Vendor\MyStall;

use App\Http\Controllers\Controller;
use App\Models\Vendor;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class MyStallController extends Controller
{
    //
    public function index()
    {

        $user = Auth::user();

        Log::info('MyStallController called', [
            'authenticated' => $user ? true : false,
            'user_id' => $user?->user_id,
        ]);

        $vendor = Vendor::where('user_id', $user->user_id)->first();

        Log::info('Vendor lookup result', [
            'vendor_found' => $vendor ? true : false,
            'vendor_id' => $vendor?->vendor_id,
        ]);

        $stallsData = [];

        if ($vendor) {

            $allRentals = $vendor->stallRentals()
                ->with('stall.section', 'stall.establishment')
                ->get();

            Log::info('All rentals lookup', [
                'total_rentals' => $allRentals->count(),
            ]);

            foreach ($allRentals as $rental) {
                if ($rental && $rental->stall) {
                    $stall = $rental->stall;
                    $stallsData[] = [
                        'rental_id' => $rental->rental_id,
                        'stall_id' => $stall->stall_id,
                        'stall_number' => $stall->stall_number,
                        'establishment' => $stall->establishment?->name,
                        'location' => $stall->section ? $stall->section->section_name : null,
                        'rental_rate' => $stall->rental_rate,
                        'outstanding_balance' => $rental->calculateOutstandingBalance(),
                        'status' => $stall->status,
                        'rental_status' => $rental->rental_status,
                        'start_date' => $rental->start_date->format('M d, Y'),
                        'end_date' => $rental->end_date->format('M d, Y'),
                        'is_active' => $rental->rental_status === 'active' && $rental->end_date >= now(),
                        'terminated_at' => $rental->terminated_at?->format('M d, Y g:i A'),
                        'termination_reason' => $rental->termination_reason,
                        'termination_notes' => $rental->termination_notes,
                        'termination_request_status' => $rental->termination_request_status,
                        'termination_requested_at' => $rental->termination_requested_at?->format('M d, Y g:i A'),
                        'termination_request_rejection_reason' => $rental->termination_request_rejection_reason,
                    ];
                }
            }

            Log::info('Stalls data prepared', [
                'total_stalls' => count($stallsData),
            ]);
        }

        Log::info('QR Code debug', [
            'vendor_exists' => $vendor ? true : false,
            'qr_code_raw' => $vendor?->qr_code,
            'qr_code_full' => $vendor && $vendor->qr_code
                ? asset('storage/qrcodes/'.$vendor->qr_code)
                : 'NULL - no qr code',
        ]);

        return Inertia::render('Vendor/Stall/MyStall', [
            'stalls' => Inertia::defer(fn () => $stallsData),
            'qr_code' => $vendor && $vendor->qr_code
                ? asset('storage/qrcodes/'.$vendor->qr_code)
                : null,
            'vendor_name' => $vendor ? trim($vendor->first_name.' '.$vendor->last_name) : '',
        ]);
    }
}
