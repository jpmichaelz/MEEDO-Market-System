<?php

namespace App\Http\Controllers\Vendor\MyStall;

use App\Http\Controllers\Controller;
use App\Models\Vendor;
use App\Services\VendorQrCodeService;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class MyStallController extends Controller
{
    public function __construct(
        private VendorQrCodeService $qrCodeService
    ) {}

    public function index()
    {
        $user = Auth::user();
        $vendor = Vendor::where('user_id', $user->user_id)->first();

        $stallsData = [];
        $qrCodeUrl = null;

        if ($vendor) {
            $qrFileName = $this->qrCodeService->ensureQrCode($vendor);
            if ($qrFileName) {
                $qrCodeUrl = asset('storage/qrcodes/' . $qrFileName);
            }

            $allRentals = $vendor->stallRentals()
                ->with(['stall.section', 'stall.establishment', 'rentalBills'])
                ->get();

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
        }

        return Inertia::render('Vendor/Stall/MyStall', [
            'stalls' => $stallsData,
            'qr_code' => $qrCodeUrl,
            'vendor_name' => $vendor ? trim($vendor->first_name . ' ' . $vendor->last_name) : '',
        ]);
    }
}
