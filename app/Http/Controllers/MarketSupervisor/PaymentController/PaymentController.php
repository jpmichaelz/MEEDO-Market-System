<?php

namespace App\Http\Controllers\MarketSupervisor\PaymentController;

use App\Http\Controllers\Controller;
use App\Models\StallRental;
use App\Models\Vendor;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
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

        return Inertia::render('Market-Supervisor/Manage-payments/Index', [
            'vendors' => $vendors->map(fn (Vendor $vendor) => $this->mapVendor($vendor)),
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
     * Compute a payer rating from ALL historical bills across active stall rentals.
     *
     * - good:    No overdue bills AND ≥80% of bills are paid
     * - bad:     Any currently overdue bills OR >50% of bills were overdue
     * - neutral: Everything else
     */
    private function computePayerRating(Vendor $vendor): string
    {
        $bills = $vendor->stallRentals->flatMap->rentalBills;

        if ($bills->isEmpty()) {
            $statuses = $vendor->stallRentals->pluck('payment_status')->map(fn ($s) => strtolower((string) $s));
            if ($statuses->isNotEmpty()) {
                if ($statuses->every(fn ($s) => in_array($s, ['paid', 'completed']))) {
                    return 'good';
                }
                if ($statuses->contains(fn ($s) => in_array($s, ['overdue', 'unpaid']))) {
                    return 'bad';
                }
            }

            return 'neutral';
        }

        $total = $bills->count();
        $paidCount = $bills->where('status', 'paid')->count();
        $overdueCount = $bills->where('status', 'overdue')->count();

        $hasCurrentOverdue = $overdueCount > 0;
        $paidRatio = $paidCount / $total;
        $overdueRatio = $overdueCount / $total;

        if ($hasCurrentOverdue || $overdueRatio > 0.5) {
            return 'bad';
        }

        if ($paidRatio >= 0.8) {
            return 'good';
        }

        return 'neutral';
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
}
