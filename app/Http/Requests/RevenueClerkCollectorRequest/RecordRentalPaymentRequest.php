<?php

namespace App\Http\Requests\RevenueClerkCollectorRequest;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class RecordRentalPaymentRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'rental_id' => 'required|exists:stall_rentals,rental_id',
            'amount' => 'required|numeric|min:0.01',
            'bill_id' => 'nullable|exists:rental_bills,bill_id',
            'notes' => 'nullable|string|max:1000',
            'payment_tracking_number' => 'nullable|string|max:255',
            'payment_method' => 'required|string|in:cash,gcash,bank_transfer,check',
            'payment_date' => 'required|date',
        ];
    }
}
