<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction;

use App\Http\Controllers\Controller;
use App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction\Concerns\FormatsPaymentRecords;
use App\Models\Vendor;
use Illuminate\Http\JsonResponse;

class GetVendorPaymentsController extends Controller
{
    use FormatsPaymentRecords;

    /**
     * Get payment transaction records for a specific vendor (JSON endpoint for QR Scanner).
     */
    public function __invoke($vendorId): JsonResponse
    {
        $vendor = Vendor::where('vendor_id', $vendorId)
            ->with([
                'user',
                'stallRentals' => function ($query) {
                    $query->whereIn('rental_status', ['active', 'pending'])
                        ->with([
                            'stall.section',
                            'rentalBills',
                            'rentalPayments' => function ($pq) {
                                $pq->with('recordedBy');
                            },
                        ]);
                },
            ])->first();

        if (! $vendor) {
            return response()->json([
                'vendor' => null,
                'payments' => [],
                'hasPendingSecurityDeposit' => false,
            ], 404);
        }

        $report = [];
        $hasPendingSecurityDeposit = false;

        foreach ($vendor->stallRentals as $rental) {
            $formatted = $this->formatRentalReportItem($rental, $vendor);
            $report[] = $formatted['item'];

            if ($formatted['isPendingDeposit']) {
                $hasPendingSecurityDeposit = true;
            }
        }

        return response()->json([
            'vendor' => [
                'vendor_id' => $vendor->vendor_id,
                'vendor_name' => $vendor->first_name.' '.$vendor->last_name,
                'email' => $vendor->email,
                'contact_number' => $vendor->contact_number,
                'account_status' => $vendor->account_status,
                'approval_status' => $vendor->approval_status,
            ],
            'payments' => $report,
            'hasPendingSecurityDeposit' => $hasPendingSecurityDeposit,
        ]);
    }
}
