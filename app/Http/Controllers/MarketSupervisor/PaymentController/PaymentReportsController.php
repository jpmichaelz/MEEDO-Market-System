<?php

namespace App\Http\Controllers\MarketSupervisor\PaymentController;

use App\Http\Controllers\Controller;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PaymentReportsController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // Get all rental payments
        $payments = RentalPayment::with([
            'rental.vendor.user',
            'rental.stall.section',
            'rentalBill',
            'recordedBy',
        ])->get()->map(function ($payment) {
            $rental = $payment->rental;
            $vendor = $rental->vendor;

            return [
                'type' => 'payment',
                'id' => $payment->payment_id,
                'ref' => 'PAY-'.date('Y', strtotime($payment->payment_date ?? $payment->created_at)).'-'.str_pad($payment->payment_id, 3, '0', STR_PAD_LEFT),
                'vendor' => $vendor->first_name.' '.$vendor->last_name,
                'amount' => (float) $payment->amount,
                'status' => 'Paid',
                'date' => $payment->payment_date?->format('M d, Y') ?? $payment->created_at->format('M d, Y'),
            ];
        });

        // Get all rental bills that are not fully paid
        $bills = RentalBill::with([
            'rental.vendor.user',
            'rental.stall.section',
        ])->whereIn('status', ['pending', 'overdue', 'partial'])->get()->map(function ($bill) {
            $rental = $bill->rental;
            $vendor = $rental->vendor;

            return [
                'type' => 'bill',
                'id' => $bill->bill_id,
                'ref' => $bill->bill_number,
                'vendor' => $vendor->first_name.' '.$vendor->last_name,
                'amount' => (float) $bill->amount_due,
                'status' => $bill->status === 'pending' ? 'Pending' : ($bill->status === 'overdue' ? 'Overdue' : 'Partial Pay'),
                'date' => $bill->due_date->format('M d, Y'),
            ];
        });

        // Combine and sort
        $paymentHistory = collect($payments)->merge($bills)
            ->sortBy(function ($item) {
                // Convert date string to timestamp for sorting
                return \Carbon\Carbon::createFromFormat('M d, Y', $item['date'])->timestamp;
            })
            ->reverse()
            ->values();

        return Inertia::render('Market-Supervisor/Payment-reports/Index', [
            'paymentHistory' => $paymentHistory,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
