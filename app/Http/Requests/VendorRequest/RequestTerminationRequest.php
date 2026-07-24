<?php

namespace App\Http\Requests\VendorRequest;

use App\Enums\UserRole;
use Illuminate\Foundation\Http\FormRequest;

class RequestTerminationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === UserRole::VENDOR;
    }

    public function rules(): array
    {
        return [
            'termination_reason' => ['required', 'string', 'in:voluntary,non_payment,violation,business_closure,other'],
            'termination_notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'termination_reason.required' => 'Please select a reason for requesting contract termination.',
            'termination_reason.in' => 'The selected termination reason is invalid.',
        ];
    }
}
