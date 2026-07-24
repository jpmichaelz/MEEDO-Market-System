<?php

namespace App\Http\Requests\MarketSupervisorRequest;

use App\Enums\UserRole;
use Illuminate\Foundation\Http\FormRequest;

class TerminateStallRentalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return in_array($this->user()?->role, [UserRole::SUPERVISOR, UserRole::HEAD], true);
    }

    public function rules(): array
    {
        return [
            'termination_reason' => ['required', 'string', 'in:voluntary,non_payment,violation,business_closure,other'],
            'termination_notes' => ['nullable', 'string', 'max:1000'],
            'balance_override' => ['nullable', 'boolean'],
            'balance_override_notes' => ['required_if:balance_override,true,1', 'nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'termination_reason.required' => 'Please select a reason for terminating this contract.',
            'termination_reason.in' => 'The selected termination reason is invalid.',
            'balance_override_notes.required_if' => 'An override justification is required when overriding an unpaid balance.',
        ];
    }
}
