<?php

namespace App\Http\Controllers\MarketSupervisor\PaymentController;

use App\Enums\RentalPaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\Establishment;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\Section;
use App\Models\Stall;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PaymentReportsController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // Get all rental payments (excluding voided)
        $payments = RentalPayment::where('status', '!=', RentalPaymentStatus::VOIDED)
            ->with([
                'rental.vendor.user',
                'rental.stall.section',
                'rentalBill',
                'recordedBy',
            ])->get()->map(function ($payment) {
                $rental = $payment->rental;
                $vendor = $rental?->vendor;

                return [
                    'type' => 'payment',
                    'id' => $payment->payment_id,
                    'ref' => 'PAY-'.date('Y', strtotime($payment->payment_date ?? $payment->created_at)).'-'.str_pad($payment->payment_id, 3, '0', STR_PAD_LEFT),
                    'vendor' => $vendor ? $vendor->first_name.' '.$vendor->last_name : 'N/A',
                    'stall_number' => $rental?->stall?->stall_number ?? 'N/A',
                    'amount' => (float) $payment->amount,
                    'payment_method' => $payment->payment_method ?? 'Cash',
                    'balance' => $payment->rentalBill ? (float) $payment->rentalBill->calculateRemainingBalance() : 0.0,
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
            $vendor = $rental?->vendor;

            return [
                'type' => 'bill',
                'id' => $bill->bill_id,
                'ref' => $bill->bill_number,
                'vendor' => $vendor ? $vendor->first_name.' '.$vendor->last_name : 'N/A',
                'stall_number' => $rental?->stall?->stall_number ?? 'N/A',
                'amount' => (float) $bill->amount_paid,
                'payment_method' => 'N/A',
                'balance' => (float) $bill->calculateRemainingBalance(),
                'status' => $bill->status === 'pending' ? 'Pending' : ($bill->status === 'overdue' ? 'Overdue' : 'Partial Pay'),
                'date' => $bill->due_date->format('M d, Y'),
            ];
        });

        // Combine and sort
        $paymentHistory = collect($payments)->merge($bills)
            ->sortBy(function ($item) {
                // Convert date string to timestamp for sorting
                return Carbon::createFromFormat('M d, Y', $item['date'])->timestamp;
            })
            ->reverse()
            ->values();

        // Get all stalls with section and active vendor details for occupancy print report
        $stalls = Stall::with([
            'section',
            'establishment',
            'stallRentals' => function ($q) {
                $q->where('rental_status', 'active');
            },
            'stallRentals.vendor',
        ])->get()->map(function ($stall) {
            $activeRental = $stall->stallRentals->first();
            $vendor = $activeRental?->vendor;

            return [
                'stall_id' => $stall->stall_id,
                'stall_number' => $stall->stall_number,
                'status' => $stall->status, // 'occupied', 'available', 'reserved', etc.
                'rental_rate' => (float) $stall->rental_rate,
                'svg_cell_id' => $stall->svg_cell_id,
                'section_name' => $stall->section?->section_name ?? 'N/A',
                'establishment_name' => $stall->establishment?->name ?? 'N/A',
                'vendor_name' => $vendor ? $vendor->first_name.' '.$vendor->last_name : null,
                'contact_no' => $vendor?->contact_number ?? 'N/A',
                'date_occupied' => $activeRental?->occupancy_start_date?->format('M d, Y')
                    ?? $activeRental?->start_date?->format('M d, Y')
                    ?? 'N/A',
            ];
        });

        // Reference lists for frontend local filtering
        $establishments = Establishment::all()->pluck('name');
        $sections = Section::all(['section_id', 'section_name']);

        return Inertia::render('Market-Supervisor/Payment-reports/Index', [
            'paymentHistory' => $paymentHistory,
            'stalls' => $stalls,
            'establishments' => $establishments,
            'sections' => $sections,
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
