<?php

namespace App\Http\Controllers\MarketSupervisor\PaymentController;

use App\Http\Controllers\Controller;
use App\Models\RentalPayment;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PaymentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $payments = RentalPayment::with([
            'rental.vendor.user',
            'rental.stall.section',
            'recordedBy',
        ])->orderBy('payment_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->get();

        return Inertia::render('Market-Supervisor/Manage-payments/Index', [
            'payments' => $payments->map(function ($payment) {
                return [
                    'id' => $payment->payment_id,
                    'amount' => (float) $payment->amount,
                    'payment_date' => $payment->payment_date,
                    'payment_method' => $payment->payment_method,
                    'created_at' => $payment->created_at,
                    'updated_at' => $payment->updated_at,
                    'rental' => [
                        'id' => $payment->rental->rental_id,
                        'start_date' => $payment->rental->start_date,
                        'end_date' => $payment->rental->end_date,
                        'rental_status' => $payment->rental->rental_status,
                        'monthly_rent' => (float) $payment->rental->monthly_rent,
                        'total_amount' => (float) $payment->rental->total_amount,
                        'payment_status' => $payment->rental->payment_status,
                        'notes' => $payment->rental->notes,
                        'vendor' => [
                            'vendor_id' => $payment->rental->vendor->vendor_id,
                            'first_name' => $payment->rental->vendor->first_name,
                            'last_name' => $payment->rental->vendor->last_name,
                            'email' => $payment->rental->vendor->email,
                            'contact_number' => $payment->rental->vendor->contact_number,
                            'account_status' => $payment->rental->vendor->account_status,
                            'approval_status' => $payment->rental->vendor->approval_status,
                            'user' => [
                                'id' => $payment->rental->vendor->user->user_id,
                                'username' => $payment->rental->vendor->user->username,
                                'role' => $payment->rental->vendor->user->role,
                            ],
                        ],
                        'stall' => [
                            'id' => $payment->rental->stall->stall_id,
                            'stall_number' => $payment->rental->stall->stall_number,
                            'rental_rate' => (float) $payment->rental->stall->rental_rate,
                            'status' => $payment->rental->stall->status,
                            'establishment' => $payment->rental->stall->establishment,
                            'section' => $payment->rental->stall->section ? [
                                'section_id' => $payment->rental->stall->section->section_id,
                                'section_name' => $payment->rental->stall->section->section_name,
                                'description' => $payment->rental->stall->section->description,
                            ] : null,
                        ],
                    ],
                    'recorded_by' => $payment->recordedBy ? [
                        'id' => $payment->recordedBy->user_id,
                        'username' => $payment->recordedBy->username,
                        'role' => $payment->recordedBy->role,
                    ] : null,
                ];
            }),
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
