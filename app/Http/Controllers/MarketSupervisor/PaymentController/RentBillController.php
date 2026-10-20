<?php

namespace App\Http\Controllers\MarketSupervisor\PaymentController;

use App\Http\Controllers\Controller;
use App\Models\RentalBill;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class RentBillController extends Controller
{
    /**
     * Display all rental bills (filterable).
     */
    public function index(Request $request)
    {
        $query = RentalBill::with([
            'rental.vendor.user',
            'rental.stall.section',
            'rentalPayments',
        ]);

        // Apply filters
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        $search = $request->input('search');
        if (is_string($search) && trim($search) !== '') {
            $search = trim($search);
            $query->where(function ($sub) use ($search) {
                $sub->whereHas('rental.vendor', function ($q) use ($search) {
                    $q->where('first_name', 'like', "%$search%")
                        ->orWhere('last_name', 'like', "%$search%");
                })->orWhere('bill_number', 'like', "%$search%");
            });
        }

        $bills = $query->orderBy('due_date', 'desc')->paginate(20);

        // Summary stats
        $stats = [
            'total_bills' => RentalBill::count(),
            'pending_bills' => RentalBill::where('status', 'pending')->count(),
            'overdue_bills' => RentalBill::where('status', 'overdue')->count(),
            'paid_bills' => RentalBill::where('status', 'paid')->count(),
            'total_outstanding' => (float) RentalBill::whereIn('status', ['pending', 'overdue', 'partial'])
                ->sum(DB::raw('amount_due - amount_paid')),
        ];

        return Inertia::render('Market-Supervisor/BillingHistory/Index', [
            'bills' => $bills,
            'stats' => $stats,
            'filters' => $request->only(['status', 'search']),
        ]);
    }

    /**
     * Display a single rental bill.
     */
    public function show($billId)
    {
        $bill = RentalBill::with([
            'rental.vendor.user',
            'rental.stall.section',
            'rentalPayments.recordedBy',
        ])->findOrFail($billId);

        return Inertia::render('Market-Supervisor/RentBills/Show', [
            'bill' => $bill,
        ]);
    }
}
