<?php

namespace App\Http\Requests\RevenueClerkCollectorRequest;

use App\Enums\UserRole;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class RecordSecurityDepositRequest extends FormRequest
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
            'occupancy_start_date' => 'nullable|date',
            'payment_date' => 'required|date',
            'payment_method' => 'required|string|in:cash,gcash,bank_transfer,check',
            'or_number' => 'nullable|string|max:64|unique:rental_payments,or_number',
            'notes' => 'nullable|string|max:1000',
        ];
    }
}
