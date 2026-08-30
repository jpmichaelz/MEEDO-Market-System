<?php

namespace App\Http\Controllers\Vendor\VendorPaymentController;

use App\Http\Controllers\Controller;
use App\Models\StallRental;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class PaymentHistoryController extends Controller
{
    /**
     * Display the payment history for the authenticated vendor.
     */
    public function index()
    {
        $vendor = Auth::user()->vendor;

        if (! $vendor) {
            return redirect()->route('login') // Or a registration page, NOT the vendor dashboard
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
                'rentalPayments' => function ($paymentQuery) {
                    $paymentQuery->with('recordedBy')
                        ->orderByDesc('payment_date')
                        ->orderByDesc('created_at');
                },
            ])
            ->orderByDesc('start_date')
            ->get();

        return Inertia::render('Vendor/PaymentHistory/PaymentHistory', [
            'active_stalls' => $stallRentals->map(fn (StallRental $rental) => $this->mapActiveStall($rental)),
        ]);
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
                'amount' => (float) $payment->amount,
                'payment_date' => $payment->payment_date,
                'payment_method' => $payment->payment_method,
                'created_at' => $payment->created_at,
                'notes' => $payment->notes,
                'recorded_by' => $payment->recordedBy ? [
                    'id' => $payment->recordedBy->user_id,
                    'username' => $payment->recordedBy->username,
                    'role' => $payment->recordedBy->role,
                ] : null,
            ])->values(),
        ];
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
                'rentalPayments' => fn ($q) => $q->with('recordedBy')->orderByDesc('payment_date')->orderByDesc('created_at'),
            ])
            ->firstOrFail();

        $stall = $rental->stall;
        $establishmentName = $stall->establishment?->name;

        $outstanding = (float) $rental->calculateOutstandingBalance();
        $paymentStatus = $outstanding <= 0 ? 'completed' : $rental->payment_status;

        return Inertia::render('Vendor/PaymentHistory/LedgerPage', [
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
