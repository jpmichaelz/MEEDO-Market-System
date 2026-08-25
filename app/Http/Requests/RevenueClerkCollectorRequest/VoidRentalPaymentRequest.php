<?php

namespace App\Http\Requests\RevenueClerkCollectorRequest;

use App\Enums\UserRole;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class VoidRentalPaymentRequest extends FormRequest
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
            'void_reason' => 'required|string|min:5|max:500',
        ];
    }
}
