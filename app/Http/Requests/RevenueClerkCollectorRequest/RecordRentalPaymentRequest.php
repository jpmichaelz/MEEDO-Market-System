<?php

namespace App\Http\Requests\RevenueClerkCollectorRequest;

use App\Enums\UserRole;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class RecordRentalPaymentRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $role = $this->user()?->role;

        return $role === UserRole::REVENUE_CLERK_COLLECTOR || $role === UserRole::REVENUE_CLERK_COLLECTOR->value;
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
            'amount' => 'required|numeric|min:0.01|max:100000',
            'bill_id' => 'nullable|exists:rental_bills,bill_id',
            'notes' => 'nullable|string|max:1000',
            'payment_tracking_number' => 'nullable|string|max:255',
            'or_number' => 'nullable|string|max:64|unique:rental_payments,or_number',
            'advance_or_number' => 'nullable|string|max:64|different:or_number|unique:rental_payments,or_number',
            'idempotency_key' => 'nullable|string|max:64',
            'payment_method' => 'required|string|in:cash,gcash',
            'payment_date' => 'required|date|before_or_equal:today',
        ];
    }
}
