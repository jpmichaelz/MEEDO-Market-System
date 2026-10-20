<?php

namespace App\Http\Controllers\MarketSupervisor\PaymentController;

use App\Concerns\ComputesPayerRating;
use App\Http\Controllers\Controller;
use App\Models\StallRental;
use App\Models\Vendor;
use App\Services\PaymentLedgerService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    use ComputesPayerRating;

    public function __construct(
        protected PaymentLedgerService $ledgerService
    ) {}

    /**
     * Display vendors with active stalls and their nested payment history.
     */
    public function index(): Response
    {
        $activeRentalConstraint = function ($query): void {
            $query->where(function ($q) {
                $q->whereIn('rental_status', ['active', 'pending'])
                    ->orWhere('current_balance', '>', 0)
                    ->orWhereHas('rentalBills', fn ($bq) => $bq->whereIn('status', ['pending', 'overdue', 'partial']));
            });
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
                            $paymentQuery->with(['recordedBy', 'allocations'])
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
                ->map(fn (StallRental $rental) => $this->ledgerService->formatActiveStall($rental))
                ->values(),
        ];
    }

    /**
     * Display the active stalls for a specific vendor.
     */
    public function vendorStalls(int $vendorId): Response|RedirectResponse
    {
        $activeRentalConstraint = function ($query): void {
            $query->where(function ($q) {
                $q->whereIn('rental_status', ['active', 'pending'])
                    ->orWhere('current_balance', '>', 0)
                    ->orWhereHas('rentalBills', fn ($bq) => $bq->whereIn('status', ['pending', 'overdue', 'partial']));
            });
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
                            $paymentQuery->with(['recordedBy', 'allocations'])
                                ->orderByDesc('payment_date')
                                ->orderByDesc('created_at');
                        },
                    ]);
                },
            ])
            ->firstOrFail();

        if ($vendor->stallRentals->count() === 1) {
            return redirect()->route('market-supervisor.payment.ledger', [
                'rentalId' => $vendor->stallRentals->first()->rental_id,
            ]);
        }

        return Inertia::render('Market-Supervisor/Manage-payments/VendorStallsPage', [
            'vendor' => $this->mapVendor($vendor),
            'active_stalls' => $vendor->stallRentals
                ->map(fn (StallRental $rental) => $this->ledgerService->formatActiveStall($rental))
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
                'rentalPayments' => fn ($q) => $q->with(['recordedBy', 'allocations'])->orderByDesc('payment_date')->orderByDesc('created_at'),
            ])
            ->firstOrFail();

        $formatted = $this->ledgerService->formatActiveStall($rental);

        $activeStallsCount = $rental->vendor ? $rental->vendor->stallRentals()
            ->where('rental_status', 'active')
            ->whereDate('end_date', '>=', now()->toDateString())
            ->count() : 1;

        return Inertia::render('Market-Supervisor/Manage-payments/LedgerPage', [
            'rental' => array_merge($formatted, [
                'rental_status' => $rental->rental_status,
                'vendor' => [
                    'id' => $rental->vendor?->vendor_id,
                    'first_name' => $rental->vendor?->first_name,
                    'last_name' => $rental->vendor?->last_name,
                    'full_name' => $rental->vendor?->full_name,
                    'address' => $rental->vendor?->address,
                    'contact_number' => $rental->vendor?->contact_number,
                    'email' => $rental->vendor?->email,
                    'payer_rating' => $rental->vendor ? $this->computePayerRating($rental->vendor) : 0,
                    'active_stalls_count' => $activeStallsCount,
                ],
            ]),
        ]);
    }
}
