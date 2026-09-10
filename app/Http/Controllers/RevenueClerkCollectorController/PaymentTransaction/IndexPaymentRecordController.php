<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction\Concerns\FormatsPaymentRecords;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class IndexPaymentRecordController extends Controller
{
    use FormatsPaymentRecords;

    public function __invoke(): Response
    {
        // Get vendor rental records for consistent totals
        $users = User::where('role', UserRole::VENDOR)
            ->whereHas('vendor.stallRentals', function ($q) {
                $q->whereIn('rental_status', ['active', 'pending']);
            })
            ->with([
                'vendor.stallRentals' => function ($query) {
                    $query->whereIn('rental_status', ['active', 'pending'])
                        ->with([
                            'stall.section',
                            'stall.establishment',
                            'rentalBills',
                            'latestPayment.recordedBy',
                            'rentalPayments' => function ($pq) {
                                $pq->latest('payment_date')->take(5)->with('recordedBy');
                            },
                        ]);
                },
            ])->get();

        $report = [];
        $totalCompletedAmount = 0; // Track actual payments received

        foreach ($users as $user) {
            if (! $user->vendor) {
                continue;
            }

            foreach ($user->vendor->stallRentals as $rental) {
                $formatted = $this->formatRentalReportItem($rental, $user->vendor);
                $report[] = $formatted['item'];

                if ($formatted['paymentStatus'] === 'completed') {
                    $totalCompletedAmount += $formatted['monthlyAmount'];
                }
            }
        }

        return Inertia::render('Revenue-clerk-collector/payment-transaction/Index', [
            'payments' => $report,
            'totalCompleted' => $totalCompletedAmount,
        ]);
    }
}
