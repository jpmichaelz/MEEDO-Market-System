<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\PaymentsHistory;

use App\Concerns\ComputesPayerRating;
use App\Http\Controllers\Controller;
use App\Models\StallRental;
use App\Models\Vendor;
use Inertia\Inertia;
use Inertia\Response;

class PaymentsHistoryController extends Controller
{
    use ComputesPayerRating;

    /**
     * Display vendors with active stalls and their nested payment history.
     */
    public function index(): Response
    {
        $activeRentalConstraint = function ($query): void {
            $query->where('rental_status', 'active')
                ->whereDate('end_date', '>=', now()->toDateString());
        };

        $vendors = Vendor::query()
            ->whereHas('stallRentals', $activeRentalConstraint)
            ->with([
                'user',
                'stallRentals' => function ($query) use ($activeRentalConstraint) {
                    $activeRentalConstraint($query);
                    $query->with([
                        'stall.section',
                        'stall.establishment',
                        'rentalBills',
                        'rentalPayments' => function ($paymentQuery) {
                            $paymentQuery->with('recordedBy')
                                ->orderByDesc('payment_date')
                                ->orderByDesc('created_at');
                        },
                    ]);
                },
            ])
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->get();

        return Inertia::render('Revenue-clerk-collector/payments-history/Index', [
            'vendors' => fn () => $vendors->map(fn (Vendor $vendor) => $this->mapVendor($vendor)),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function mapVendor(Vendor $vendor): array
    {
        return [
            'id' => $vendor->vendor_id,
            'first_name' => $vendor->first_name,
            'last_name' => $vendor->last_name,
            'email' => $vendor->email,
            'contact_number' => $vendor->contact_number,
            'account_status' => $vendor->account_status,
            'approval_status' => $vendor->approval_status,
            'payer_rating' => $this->computePayerRating($vendor),
            'user' => $vendor->user ? [
                'id' => $vendor->user->user_id,
                'username' => $vendor->user->username,
                'role' => $vendor->user->role,
            ] : null,
            'active_stalls' => $vendor->stallRentals
                ->map(fn (StallRental $rental) => $this->mapActiveStall($rental))
                ->values(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapActiveStall(StallRental $rental): array
    {
        $stall = $rental->stall;

        return [
            'rental_id' => $rental->rental_id,
            'start_date' => $rental->start_date,
            'end_date' => $rental->end_date,
            'monthly_rent' => (float) $rental->monthly_rent,
            'total_amount' => (float) $rental->total_amount,
            'payment_status' => $rental->payment_status,
            'notes' => $rental->notes,
            'stall' => [
                'id' => $stall->stall_id,
                'stall_number' => $stall->stall_number,
                'rental_rate' => (float) $stall->rental_rate,
                'status' => $stall->status,
                'establishment' => $stall->establishment ? [
                    'id' => $stall->establishment->getKey(),
                    'name' => $stall->establishment->name,
                ] : null,
                'section' => $stall->section ? [
                    'id' => $stall->section->section_id,
                    'section_name' => $stall->section->section_name,
                    'description' => $stall->section->description,
                ] : null,
            ],
            'payments' => $rental->rentalPayments->map(fn ($payment) => [
                'id' => $payment->payment_id,
                'payment_tracking_number' => $payment->payment_tracking_number,
                'payment_type' => $payment->payment_type,
                'amount' => (float) $payment->amount,
                'payment_date' => $payment->payment_date ? $payment->payment_date->format('Y-m-d') : null,
                'payment_method' => $payment->payment_method,
                'payment_status' => $payment->status instanceof \BackedEnum ? $payment->status->value : ($payment->status ?? 'completed'),
                'created_at' => $payment->created_at?->toISOString() ?? (string) $payment->created_at,
                'notes' => $payment->notes,
                'recorded_by' => $payment->recordedBy ? [
                    'id' => $payment->recordedBy->user_id,
                    'username' => $payment->recordedBy->username,
                    'role' => $payment->recordedBy->role,
                    'full_name' => $payment->recordedBy->full_name ?? $payment->recordedBy->name,
                ] : null,
            ])->values(),
        ];
    }

    /**
     * Display the active stalls for a specific vendor.
     */
    public function vendorStalls(int $vendorId): Response
    {
        $activeRentalConstraint = function ($query): void {
            $query->where('rental_status', 'active')
                ->whereDate('end_date', '>=', now()->toDateString());
        };

        $vendor = Vendor::query()
            ->where('vendor_id', $vendorId)
            ->with([
                'user',
                'stallRentals' => function ($query) use ($activeRentalConstraint) {
                    $activeRentalConstraint($query);
                    $query->with([
                        'stall.section',
                        'stall.establishment',
                        'rentalBills',
                        'rentalPayments' => function ($paymentQuery) {
                            $paymentQuery->with('recordedBy')
                                ->orderByDesc('payment_date')
                                ->orderByDesc('created_at');
                        },
                    ]);
                },
            ])
            ->firstOrFail();

        return Inertia::render('Revenue-clerk-collector/payments-history/VendorStallsPage', [
            'vendor' => $this->mapVendor($vendor),
            'active_stalls' => $vendor->stallRentals
                ->map(fn (StallRental $rental) => $this->mapActiveStall($rental))
                ->values(),
        ]);
    }

    /**
     * Display the dedicated payment ledger for a specific stall rental.
     */
    public function ledger(int $rentalId): Response
    {
        $rental = StallRental::query()
            ->where('rental_id', $rentalId)
            ->with([
                'vendor',
                'stall.section',
                'stall.establishment',
                'rentalBills' => fn ($q) => $q->orderBy('billing_month', 'asc'),
                'rentalPayments' => fn ($q) => $q->with('recordedBy')->orderByDesc('payment_date')->orderByDesc('created_at'),
            ])
            ->firstOrFail();

        $stall = $rental->stall;

        $outstanding = (float) $rental->calculateOutstandingBalance();
        $paymentStatus = $outstanding <= 0 ? 'completed' : $rental->payment_status;

        return Inertia::render('Revenue-clerk-collector/payments-history/LedgerPage', [
            'rental' => [
                'rental_id' => $rental->rental_id,
                'start_date' => $rental->start_date ? $rental->start_date->format('Y-m-d') : null,
                'end_date' => $rental->end_date ? $rental->end_date->format('Y-m-d') : null,
                'monthly_rent' => (float) $rental->monthly_rent,
                'total_amount' => (float) $rental->total_amount,
                'current_balance' => $outstanding,
                'payment_status' => $paymentStatus,
                'rental_status' => $rental->rental_status,
                'notes' => $rental->notes,
                'vendor' => [
                    'id' => $rental->vendor->vendor_id,
                    'first_name' => $rental->vendor->first_name,
                    'last_name' => $rental->vendor->last_name,
                    'full_name' => $rental->vendor->full_name,
                    'address' => $rental->vendor->address,
                    'contact_number' => $rental->vendor->contact_number,
                    'email' => $rental->vendor->email,
                    'payer_rating' => $this->computePayerRating($rental->vendor),
                ],
                'stall' => [
                    'id' => $stall->stall_id,
                    'stall_number' => $stall->stall_number,
                    'rental_rate' => (float) $stall->rental_rate,
                    'status' => $stall->status,
                    'establishment' => $stall->establishment ? [
                        'id' => $stall->establishment->getKey(),
                        'name' => $stall->establishment->name,
                    ] : null,
                    'section' => $stall->section ? [
                        'id' => $stall->section->section_id,
                        'section_name' => $stall->section->section_name,
                        'description' => $stall->section->description,
                    ] : null,
                ],
                'bills' => $rental->rentalBills->map(fn ($bill) => [
                    'id' => $bill->bill_id,
                    'bill_number' => $bill->bill_number,
                    'billing_month' => $bill->billing_month ? $bill->billing_month->format('Y-m-d') : null,
                    'due_date' => $bill->due_date ? $bill->due_date->format('Y-m-d') : null,
                    'amount_due' => (float) $bill->amount_due,
                    'amount_paid' => (float) $bill->amount_paid,
                    'status' => $bill->status,
                ])->values(),
                'payments' => $rental->rentalPayments->map(fn ($payment) => [
                    'id' => $payment->payment_id,
                    'payment_tracking_number' => $payment->payment_tracking_number,
                    'payment_type' => $payment->payment_type,
                    'amount' => (float) $payment->amount,
                    'payment_date' => $payment->payment_date ? $payment->payment_date->format('Y-m-d') : null,
                    'payment_method' => $payment->payment_method,
                    'payment_status' => $payment->status instanceof \BackedEnum ? $payment->status->value : ($payment->status ?? 'completed'),
                    'created_at' => $payment->created_at?->toISOString() ?? (string) $payment->created_at,
                    'notes' => $payment->notes,
                    'recorded_by' => $payment->recordedBy ? [
                        'id' => $payment->recordedBy->user_id,
                        'username' => $payment->recordedBy->username,
                        'role' => $payment->recordedBy->role,
                        'full_name' => $payment->recordedBy->name ?? $payment->recordedBy->username,
                    ] : null,
                ])->values(),
            ],
        ]);
    }
}
