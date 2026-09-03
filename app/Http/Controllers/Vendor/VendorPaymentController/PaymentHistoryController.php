<?php

namespace App\Http\Controllers\Vendor\VendorPaymentController;

use App\Http\Controllers\Controller;
use App\Models\StallRental;
use App\Services\PaymentLedgerService;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class PaymentHistoryController extends Controller
{
    public function __construct(
        protected PaymentLedgerService $ledgerService
    ) {}

    /**
     * Display the payment history for the authenticated vendor.
     */
    public function index()
    {
        $vendor = Auth::user()->vendor;

        if (! $vendor) {
            return redirect()->route('login')
                ->with('error', 'Vendor profile not found.');
        }

        $activeRentalConstraint = function ($query): void {
            $query->where('rental_status', 'active')
                ->whereDate('end_date', '>=', now()->toDateString());
        };

        $stallRentals = StallRental::query()
            ->where('vendor_id', $vendor->vendor_id)
            ->where($activeRentalConstraint)
            ->with([
                'stall.section',
                'stall.establishment',
                'rentalBills' => function ($billQuery) {
                    $billQuery->orderBy('billing_month', 'asc');
                },
                'rentalPayments' => function ($paymentQuery) {
                    $paymentQuery->with(['recordedBy', 'allocations'])
                        ->orderByDesc('payment_date')
                        ->orderByDesc('created_at');
                },
            ])
            ->orderByDesc('start_date')
            ->get();

        return Inertia::render('Vendor/PaymentHistory/PaymentHistory', [
            'active_stalls' => $stallRentals->map(fn (StallRental $rental) => $this->ledgerService->formatActiveStall($rental)),
        ]);
    }

    /**
     * Display the dedicated payment ledger for a specific rental.
     */
    public function show(int $rentalId)
    {
        $vendor = Auth::user()->vendor;

        if (! $vendor) {
            return redirect()->route('login')->with('error', 'Vendor profile not found.');
        }

        $rental = StallRental::query()
            ->where('vendor_id', $vendor->vendor_id)
            ->where('rental_id', $rentalId)
            ->with([
                'vendor',
                'stall.section',
                'stall.establishment',
                'rentalBills' => fn ($q) => $q->orderBy('billing_month', 'asc'),
                'rentalPayments' => fn ($q) => $q->with(['recordedBy', 'allocations'])->orderByDesc('payment_date')->orderByDesc('created_at'),
            ])
            ->firstOrFail();

        $formatted = $this->ledgerService->formatActiveStall($rental);

        return Inertia::render('Vendor/PaymentHistory/LedgerPage', [
            'rental' => array_merge($formatted, [
                'rental_status' => $rental->rental_status,
                'vendor' => [
                    'id' => $rental->vendor->vendor_id,
                    'first_name' => $rental->vendor->first_name,
                    'last_name' => $rental->vendor->last_name,
                    'full_name' => $rental->vendor->full_name,
                    'address' => $rental->vendor->address,
                    'contact_number' => $rental->vendor->contact_number,
                    'email' => $rental->vendor->email,
                ],
            ]),
        ]);
    }
}
